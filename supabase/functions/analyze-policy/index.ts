import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const AI_SCREENING_DISCLAIMER =
  "These are AI-generated screening observations intended to assist internal review—not legal advice or formal compliance determinations.";

const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"] as const;

const SYSTEM_PROMPT = `You are ConsentIQ, an AI-powered consent intelligence assistant.
Analyze the provided privacy policy and return ONLY valid JSON matching this exact schema:
{
  "summary": "string (concise executive plain-language summary)",
  "clauses": [
    {
      "id": "cl-1",
      "originalClause": "string",
      "simplifiedExplanation": "string",
      "dataCategory": "string",
      "processingPurpose": "string",
      "thirdPartySharing": "string (or 'Not specified in supplied policy')",
      "retentionDeletion": "string (or 'Not specified in supplied policy')"
    }
  ],
  "risks": [
    {
      "id": "rk-1",
      "title": "string",
      "severity": "High" | "Medium" | "Low" | "Informational",
      "explanation": "string",
      "sourceClause": "string (optional)",
      "suggestedImprovement": "string"
    }
  ],
  "missingInformation": [
    {
      "id": "mi-1",
      "item": "string",
      "description": "string",
      "recommendedAction": "string"
    }
  ]
}
Be objective and frame findings as informational screening observations, never legal advice.`;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x4000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function stripMarkdownJsonFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

type GeminiPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

async function callGeminiWithFallback(
  apiKey: string,
  parts: GeminiPart[]
): Promise<{ ok: true; text: string } | { ok: false; status: number; error: string }> {
  let lastStatus = 502;
  let lastError = "AI analysis request failed.";

  for (const model of GEMINI_MODELS) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseMimeType: "application/json",
        },
      }),
    });

    if (response.ok) {
      const payload = await response.json();
      const candidateText =
        payload?.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text ?? "")
          .join("")
          .trim() ?? "";

      if (!candidateText) {
        return {
          ok: false,
          status: 502,
          error: "AI model returned an empty response.",
        };
      }
      return { ok: true, text: candidateText };
    }

    let providerMessage = `AI provider error (${response.status}).`;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) {
        providerMessage = String(errJson.error.message);
      }
    } catch {
      // ignore non-JSON error body
    }

    if (response.status === 404) {
      lastStatus = 502;
      lastError = `AI model unavailable (${model}): ${providerMessage}`;
      continue;
    }

    if (response.status === 429) {
      return {
        ok: false,
        status: 429,
        error: "AI analysis quota or rate limit exceeded. Please try again shortly.",
      };
    }

    if (response.status === 400) {
      return {
        ok: false,
        status: 400,
        error: `Unable to process the submitted document: ${providerMessage}`,
      };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        status: 502,
        error: "Server AI provider authentication failed. Verify GEMINI_API_KEY in Supabase Edge Function secrets.",
      };
    }

    lastStatus = 502;
    lastError = providerMessage;
    break;
  }

  return { ok: false, status: lastStatus, error: lastError };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY") ?? "";

    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonResponse(
        { error: "Supabase environment variables are not configured." },
        500
      );
    }

    if (!geminiApiKey) {
      return jsonResponse(
        { error: "GEMINI_API_KEY is not configured on the server." },
        500
      );
    }

    const authHeader = req.headers.get("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) {
      return jsonResponse({ error: "Missing authorization token." }, 401);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return jsonResponse({ error: "Invalid or expired user session." }, 401);
    }

    let policyText = "";
    let documentName = "Submitted Privacy Policy";
    let pdfInlineData: { mime_type: string; data: string } | null = null;

    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      let formData: FormData;
      try {
        formData = await req.formData();
      } catch {
        return jsonResponse({ error: "Malformed multipart/form-data upload." }, 400);
      }

      const textField = formData.get("policyText");
      if (typeof textField === "string") {
        policyText = textField.trim();
      }

      const fileField = formData.get("file");
      if (fileField instanceof File) {
        if (fileField.size === 0) {
          return jsonResponse({ error: "Uploaded file is empty." }, 400);
        }
        if (fileField.size > 10 * 1024 * 1024) {
          return jsonResponse(
            { error: "File exceeds the 10 MB limit." },
            400
          );
        }
        documentName = fileField.name || documentName;
        const lowerName = fileField.name.toLowerCase();
        if (
          fileField.type === "application/pdf" ||
          lowerName.endsWith(".pdf")
        ) {
          const buffer = await fileField.arrayBuffer();
          pdfInlineData = {
            mime_type: "application/pdf",
            data: uint8ToBase64(new Uint8Array(buffer)),
          };
        } else if (
          fileField.type === "text/plain" ||
          lowerName.endsWith(".txt")
        ) {
          const fileText = (await fileField.text()).trim();
          policyText = policyText ? `${policyText}\n\n${fileText}` : fileText;
        } else {
          return jsonResponse(
            {
              error:
                "Unsupported file type. Only PDF (.pdf) and plain text (.txt) files are allowed.",
            },
            400
          );
        }
      }
    } else {
      let body: Record<string, unknown>;
      try {
        body = (await req.json()) as Record<string, unknown>;
      } catch {
        return jsonResponse({ error: "Invalid JSON request body." }, 400);
      }
      if (typeof body?.policyText === "string") {
        policyText = body.policyText.trim();
      }
      if (typeof body?.documentName === "string" && body.documentName.trim()) {
        documentName = body.documentName.trim();
      }
    }

    if (!policyText && !pdfInlineData) {
      return jsonResponse(
        { error: "Provide policyText or a PDF/TXT file to analyze." },
        400
      );
    }

    if (policyText.length > 250_000) {
      return jsonResponse(
        { error: "Policy text exceeds the 250,000 character limit." },
        400
      );
    }

    const parts: GeminiPart[] = [{ text: SYSTEM_PROMPT }];
    if (pdfInlineData) {
      parts.push({ inline_data: pdfInlineData });
    }
    if (policyText) {
      parts.push({ text: `Privacy Policy Text:\n\n${policyText}` });
    }

    const geminiResult = await callGeminiWithFallback(geminiApiKey, parts);
    if (geminiResult.ok === false) {
      return jsonResponse({ error: geminiResult.error }, geminiResult.status);
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(
        stripMarkdownJsonFences(geminiResult.text)
      ) as Record<string, unknown>;
    } catch {
      return jsonResponse(
        { error: "AI model returned malformed JSON." },
        502
      );
    }

    const now = new Date().toISOString();
    const wordCount = policyText
      ? policyText.split(/\s+/).filter(Boolean).length
      : 0;

    const result = {
      id: `POL-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`,
      documentName,
      analyzedAt: now,
      wordCount,
      summary: String(parsed.summary || "Analysis completed."),
      clauses: Array.isArray(parsed.clauses) ? parsed.clauses : [],
      risks: Array.isArray(parsed.risks) ? parsed.risks : [],
      missingInformation: Array.isArray(parsed.missingInformation)
        ? parsed.missingInformation
        : [],
      dataMode: "live",
      disclaimer: AI_SCREENING_DISCLAIMER,
    };

    return jsonResponse(result, 200);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to analyze policy.";
    return jsonResponse({ error: message }, 500);
  }
});

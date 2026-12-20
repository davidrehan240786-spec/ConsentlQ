# 🚀 ConsentIQ
### Understand Privacy Policies. Identify Risks. Take Control of Your Data.

<p align="center">
  <strong>🤖 AI-Powered Privacy Policy Intelligence & Consent Management Platform</strong>
</p>

<p align="center">
  🌐 <a href="https://consentiq-lovat.vercel.app/">Live Application</a> •
  💻 <a href="https://github.com/davidrehan240786-spec/ConsentlQ">GitHub Repository</a>
</p>

---

## 📌 1. Project Overview

**ConsentIQ** is an AI-powered privacy intelligence and consent operations platform designed to make complex privacy policies easier to understand and act upon.

Organizations and individuals regularly interact with privacy policies, terms of service, data collection notices and consent agreements. However, these documents often contain lengthy legal terminology, complicated clauses and unclear explanations of how personal information is collected, processed, shared and retained.

Understanding these policies manually can be time-consuming, and identifying potential privacy risks requires considerable attention.

ConsentIQ addresses this challenge by combining **Artificial Intelligence, structured policy analysis and a centralized withdrawal management workflow.**

Users can upload a privacy policy in PDF or TXT format, or paste its contents directly into the application. The platform uses Google's Gemini AI to analyze the document and organize the findings into understandable sections:

- 📝 Executive policy summary.
- 📑 Important policy clauses.
- ⚠️ Potential privacy risks.
- 🔍 Missing or unclear information.

When a high-severity risk is identified, users can initiate a corresponding withdrawal request through the Risk-to-Action workflow.

ConsentIQ also provides a Withdrawal Tracker for managing requests, generating formal withdrawal letters, tracking response periods and maintaining an append-only audit history.

**🎯 Product Vision:** Understand what a privacy policy says, recognize potential risks, take informed action and maintain a transparent record of privacy-related activities.

---

## 🏆 2. Hackathon Information

| Detail | Information |
|---|---|
| 🚀 Project Name | ConsentIQ |
| 🏅 Event | Hackathon |
| 📅 Hackathon Dates | 19–20 December 2026 |
| 🧩 Project Category | AI / Privacy Technology / SaaS |
| 🌐 Application Type | Web Application |
| ⚙️ Development Approach | Full-stack application development |
| 🤖 AI Integration | Google Gemini |
| 🗄️ Backend Platform | Supabase |
| ☁️ Deployment Platform | Vercel |
| 📌 Project Status | Implemented and deployed |

### 👥 Team Members

The ConsentIQ project was developed by:

1. **Rehan M Ansari**
2. **Afifa Naaz Susiwale**
3. **Faizan**
4. **Afifa Shaikh**

---

## ❗ 3. Problem Statement

Privacy policies are essential for explaining how organizations handle user information. However, their complexity creates several practical problems.

### 📄 3.1 Difficult-to-understand policies

Privacy policies frequently contain lengthy paragraphs, technical expressions and legal terminology that are difficult for ordinary users to understand.

### ⚠️ 3.2 Lack of visibility into privacy risks

Users may not easily recognize:

- Excessive or unclear data collection.
- Broad third-party data-sharing permissions.
- Unclear data-retention practices.
- Ambiguous consent and withdrawal procedures.
- Missing explanations about data processing.

### ⏳ 3.3 Manual policy review

Reviewing lengthy documents manually takes time and requires careful examination of individual clauses.

### 📬 3.4 Fragmented withdrawal management

Even after identifying a privacy concern, users may struggle to prepare a formal request, communicate it to the relevant organization and keep track of its progress.

### 🔐 3.5 Lack of traceability

Without a structured record, it can be difficult to understand what actions were performed, when a request changed status and what information was recorded.

---

## 💡 4. Proposed Solution

ConsentIQ brings policy intelligence and withdrawal management together in one application.

It provides an integrated workflow:

1. 📤 Upload or paste a privacy policy.
2. 🤖 Analyze the document using Gemini AI.
3. 📑 Review the summary, clauses, risks and missing information.
4. ⚠️ Identify potentially concerning findings.
5. 🔗 Convert a high-severity finding into a prefilled withdrawal request.
6. ✉️ Generate a formal withdrawal letter.
7. 📊 Track request progress and response periods.
8. 🧾 Maintain an append-only audit history.

Instead of treating policy analysis and privacy-related actions as separate activities, ConsentIQ connects them through a unified workflow.

---

## ✨ 5. Key Features

### 🤖 5.1 AI-Powered Privacy Policy Analysis

ConsentIQ uses Google Gemini to analyze privacy policy documents.

**Supported input methods:**

- 📕 PDF document upload.
- 📃 TXT document upload.
- ✍️ Direct text input through the application.

The analysis is organized into four sections.

**📝 Summary**

Provides an understandable overview of the privacy policy and its major provisions.

**📑 Clauses**

Identifies and organizes important clauses from the document.

**⚠️ Risks**

Highlights potential privacy concerns and classifies findings by severity:

- 🔴 High
- 🟡 Medium
- 🟢 Low

**🔍 Missing Information**

Identifies areas where the document may lack sufficient clarity or relevant information.

The analysis is intended to support privacy understanding and decision-making. It does not replace professional legal review or establish that an organization is compliant or non-compliant with a particular law.

### 🔗 5.2 Risk-to-Action Workflow

One of ConsentIQ's central features is its connection between policy analysis and withdrawal management.

When a high-severity risk is identified, the user can initiate a withdrawal request directly from the relevant finding.

The application can prepopulate:

- Request type.
- Request description.
- Recipient email, when available.
- Source risk information.

The user can review and modify the generated information before submitting the request.

The application does not automatically submit a withdrawal request merely because a risk was identified.

### 📊 5.3 Withdrawal Tracker

The Withdrawal Tracker provides a centralized interface for managing privacy-related requests.

Users can:

- ➕ Create withdrawal requests.
- 📋 Review existing requests.
- 🔎 Search and filter requests.
- 📄 View request details.
- 🔄 Update request statuses through the authorized workflow.
- ⏰ Monitor response periods.
- ✉️ Generate formal withdrawal letters.
- 🧾 Review recorded audit events.

**Supported request statuses:**

- Submitted
- Under Review
- Processing
- Completed

### ⏰ 5.4 Response Deadline Tracking

ConsentIQ includes configurable response-period tracking.

**Predefined periods:**

- 15 days
- 30 days
- 45 days
- 60 days
- 90 days

A custom response period can also be configured between 1 and 365 days.

The interface displays useful countdown information:

- Due in X days.
- Due today.
- Overdue by X days.
- Completed.

These are configurable operational tracking targets. They should not be interpreted as legally prescribed deadlines.

### ✉️ 5.5 Formal Withdrawal Letter Generation

The application provides a formal withdrawal letter generation workflow.

Generated letters help users communicate their requests in a structured format.

The letter can be reviewed and copied before being sent externally.

### 📧 5.6 Gmail Compose Handoff

ConsentIQ supports a Gmail compose handoff.

The application prepares a message with relevant recipient, subject and body information.

The user is redirected to Gmail to review and send the message.

**Important:** ConsentIQ does not automatically send emails or independently verify that an external organization has received or processed a request.

### 🧾 5.7 Append-Only Audit History

ConsentIQ maintains an audit history for withdrawal-related status changes.

The database architecture uses controlled status updates and audit-event creation to preserve a traceable record.

The client application is not permitted to directly insert, update or delete audit events.

This helps maintain accountability and reduces the possibility of silently rewriting previously recorded events.

### 📚 5.8 Recent Policy Screenings

The dashboard provides access to recent policy analyses.

Users can review their latest five saved screenings, including:

- Document name.
- Analysis date.
- Number of findings.
- Highest identified severity.

Selecting a screening opens its associated analysis.

### 🔐 5.9 Authentication and User Isolation

ConsentIQ uses Supabase Authentication for account management.

The application includes:

- User registration.
- Login.
- Logout.
- Password recovery.
- Password reset.
- Session persistence.
- Protected application routes.

Row Level Security (RLS) policies are used to restrict access to user-owned records.

### 🎨 5.10 Responsive User Interface

The application uses a dark, glassmorphic visual design with a pure black background and restrained blue accents.

The interface focuses on:

- Clear information hierarchy.
- Compact dashboard layouts.
- Consistent typography.
- Responsive navigation.
- Accessible form controls.
- Keyboard-friendly interactions.

---

## 🔄 6. Complete Application Workflow

The following describes the primary ConsentIQ user journey.

### 🔑 Step 1 — User Authentication

The user registers or logs into ConsentIQ.

Supabase Authentication manages the authentication session.

After successful authentication, the user can access the protected dashboard.

### 🏠 Step 2 — Dashboard Access

The dashboard provides access to:

- Policy Analysis.
- Recent Policy Screenings.
- Withdrawal Tracker.
- Account-related functionality.

The dashboard acts as the central workspace for privacy operations.

### 📤 Step 3 — Upload a Privacy Policy

The user selects a policy document in PDF or TXT format, or pastes policy text into the application.

The application validates the input before submitting it for analysis.

### 🤖 Step 4 — AI Analysis

The frontend sends the authenticated request to the Supabase Edge Function.

The Edge Function communicates with the Gemini API and processes the model response.

The resulting analysis is returned to the application in a structured format.

### 📑 Step 5 — Review the Findings

The user reviews the four analysis sections:

1. Summary.
2. Clauses.
3. Risks.
4. Missing Information.

The user can examine the identified risks and understand the relevant policy concerns.

### 🔗 Step 6 — Convert a Risk into an Action

For an eligible high-severity finding, the user can select the Create Withdrawal Request action.

ConsentIQ prepares a request using relevant information from the policy analysis.

The user reviews and edits the prefilled details.

### 📊 Step 7 — Manage the Withdrawal Request

The request is managed through the Withdrawal Tracker.

The user can inspect the request, review its status, configure the response period and access the available communication tools.

### ✉️ Step 8 — Generate and Send a Letter

The user can generate a formal withdrawal letter.

The letter can be copied or opened through the Gmail compose handoff for review and sending.

### 🧾 Step 9 — Maintain an Audit Record

Authorized status changes are processed through the database workflow.

Corresponding audit events are recorded, providing a history of the request.

### 📈 Step 10 — Monitor Progress

The user can revisit the Withdrawal Tracker to review current request information, response-period status and recorded events.

---

## 🏗️ 7. System Architecture

ConsentIQ follows a frontend-plus-managed-backend architecture.

The React application communicates with Supabase services, while a Supabase Edge Function provides a controlled integration layer between authenticated users and Google's Gemini API.

### 🧩 High-Level Architecture

```mermaid
flowchart TB
    U["👤 User"]
    UI["React + TypeScript + Vite Frontend"]

    AUTH["Supabase Authentication"]
    DB[("Supabase PostgreSQL Database")]
    RLS["Row Level Security"]
    RPC["Controlled Database RPC"]
    AUDIT["Append-Only Audit Events"]

    EDGE["Supabase Edge Function<br/>analyze-policy"]
    GEMINI["Google Gemini API"]
    OUTPUT["Structured Policy Analysis"]

    GMAIL["Gmail Compose Handoff"]
    VERCEL["Vercel Deployment"]

    U --> UI
    UI --> AUTH
    UI --> DB
    DB --> RLS
    RLS --> DB
    UI --> EDGE
    EDGE --> GEMINI
    GEMINI --> EDGE
    EDGE --> OUTPUT
    OUTPUT --> UI

    UI --> RPC
    RPC --> DB
    DB --> AUDIT

    UI --> GMAIL
    VERCEL --> UI
```

### 🖥️ 7.1 Frontend Layer

**Technologies:** React, TypeScript, Vite and Tailwind CSS.

Responsibilities:

- Render the user interface.
- Manage application navigation.
- Handle authentication states.
- Accept policy documents and pasted text.
- Display AI analysis results.
- Manage withdrawal request interactions.
- Display audit history.
- Communicate with Supabase services.

### 🔑 7.2 Authentication Layer

**Technology:** Supabase Authentication.

Responsibilities:

- User registration and login.
- Session management.
- Password recovery.
- Password reset.
- Authenticated access to protected application areas.

### 🗄️ 7.3 Database Layer

**Technology:** Supabase PostgreSQL.

The database stores user profiles, policy analyses, withdrawal requests and audit events.

Row Level Security policies enforce access boundaries at the database level.

### 🤖 7.4 AI Processing Layer

**Technology:** Supabase Edge Functions and Google Gemini REST API.

The `analyze-policy` Edge Function provides the server-side processing layer.

Its responsibilities include:

1. Receiving an analysis request.
2. Processing the supplied document or text.
3. Communicating with Gemini.
4. Handling the model response.
5. Returning analysis information to the frontend.
6. Handling errors and fallback model behavior.

### 📧 7.5 External Communication Layer

**Technology:** Gmail Compose.

ConsentIQ prepares an email using the withdrawal information and opens a Gmail compose workflow.

The user retains control over reviewing and sending the message.

### ☁️ 7.6 Deployment Layer

**Technology:** Vercel.

The frontend is deployed through Vercel.

Supabase provides the managed authentication, database and Edge Function services.

---

## 🛠️ 8. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| 🖥️ Frontend | React | Component-based UI |
| 💻 Language | TypeScript | Type safety |
| ⚡ Build Tool | Vite | Development and production builds |
| 🎨 Styling | Tailwind CSS | Responsive interface styling |
| 🗄️ Database | PostgreSQL | Persistent application data |
| 🔌 Backend Platform | Supabase | Managed backend services |
| 🔐 Authentication | Supabase Auth | User authentication |
| 🛡️ Access Control | Supabase RLS | User-level data isolation |
| ⚙️ Serverless Backend | Supabase Edge Functions | Server-side request processing |
| 🤖 Artificial Intelligence | Google Gemini | Privacy policy analysis |
| 🔗 AI Communication | Gemini REST API | Model integration |
| 📧 Email Workflow | Gmail Compose | User-controlled email handoff |
| ☁️ Deployment | Vercel | Frontend hosting |
| 🌿 Version Control | Git | Source code management |
| 🐙 Repository Hosting | GitHub | Project collaboration |

---

## 🗄️ 9. Database Architecture

ConsentIQ uses PostgreSQL through Supabase.

The initial database schema includes four primary tables.

### 👤 9.1 Profiles

Stores application user profile information associated with authenticated accounts.

Purpose:

- Maintain user profile records.
- Associate application data with its owner.
- Support authenticated application workflows.

### 📑 9.2 Policy Analyses

Stores policy analysis records.

Purpose:

- Persist completed analyses.
- Associate analyses with their owners.
- Retrieve recent screenings.
- Reopen previously saved analysis results.

### 📋 9.3 Withdrawal Requests

Stores withdrawal request information.

Purpose:

- Maintain request details.
- Track request status.
- Store response-period information.
- Support user-specific request management.

### 🧾 9.4 Withdrawal Audit Events

Stores the audit history associated with withdrawal requests.

Purpose:

- Record relevant request events.
- Preserve status-change history.
- Provide a traceable record.
- Prevent direct client-side modification of historical audit events.

### 🛡️ 9.5 Database-Level Security

The database uses:

- Foreign-key relationships.
- Indexes for relevant query operations.
- Row Level Security policies.
- Database triggers.
- Controlled status-update operations.

The `update_withdrawal_status` database function provides a controlled workflow for status changes and audit-event creation.

The function validates request ownership and permitted status transitions.

The audit table is designed to be read-only from the client application.

---

## 🧠 10. AI Integration

ConsentIQ uses Google's Gemini models for privacy policy analysis.

### 🔄 Analysis Pipeline

```mermaid
flowchart TD
    A["📄 Policy PDF / TXT / Pasted Text"]
    B["Frontend Input Validation"]
    C["Authenticated Edge Function Request"]
    D["Supabase Edge Function"]
    E["Google Gemini REST API"]
    F["AI-Generated Analysis"]
    G["Structured Results"]
    H["Frontend Analysis Interface"]
    I["Persisted Policy Analysis"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
```

### 🤖 Model Selection

**Primary model:** Gemini 2.5 Flash.

**Fallback model:** Gemini 2.0 Flash for the configured fallback condition.

### 📊 Analysis Output

The application organizes model output into:

- Summary.
- Clauses.
- Risks.
- Missing Information.

Risk findings use High, Medium and Low severity classifications.

### ⚠️ AI Limitations

AI-generated findings may be incomplete, inaccurate or dependent on the quality of the supplied document.

ConsentIQ is intended to assist with understanding privacy policies. It does not provide binding legal advice, certify regulatory compliance or guarantee that every privacy risk will be identified.

---

## 🔐 11. Security and Privacy Considerations

Security is an important part of ConsentIQ's architecture.

### 🔑 Authentication

Supabase Authentication manages user identity and sessions.

### 🛡️ Row Level Security

RLS policies restrict access to records according to ownership and authorization rules.

### ⚙️ Controlled Database Operations

Sensitive withdrawal status changes are handled through a controlled database function rather than unrestricted client-side updates.

### 🧾 Audit Protection

Audit events are designed to be append-only, with client-side direct modification restricted.

### 🔒 API Key Protection

The Gemini API key is configured as a Supabase Edge Function secret rather than a frontend environment variable.

### 🚧 Protected Application Routes

Authenticated application areas are protected through the application's route-guard mechanism.

### 📌 Important Security Scope

The above describes the intended and implemented security architecture. It should not be interpreted as an independent security certification or penetration-test result.

---

## 📁 12. Project Directory Structure

The following is a simplified overview of the project organization.

```text
ConsentIQ/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   │   └── WithdrawalTrackerView.tsx
│   │   │
│   │   ├── ui/
│   │   │
│   │   ├── Dashboard.tsx
│   │   ├── PolicyAnalysis.tsx
│   │   └── ...
│   │
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── consent-types.ts
│   │   ├── withdrawal-utils.ts
│   │   └── ...
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── supabase/
│   ├── functions/
│   │   └── analyze-policy/
│   │       └── index.ts
│   │
│   └── migrations/
│
├── docs/
│   ├── README.md
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── FEATURES.md
│   ├── DATABASE.md
│   ├── API.md
│   ├── AUTH.md
│   ├── DESIGN.md
│   ├── TESTING.md
│   ├

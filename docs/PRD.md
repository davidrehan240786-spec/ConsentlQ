# ConsentIQ
## Product Requirements Document (PRD)

**Version:** 2.0  
**Document Date:** 20 December 2026  
**Product Category:** AI-Assisted Privacy Operations & Consent Management SaaS  
**Development Event:** Hackathon — 19–20 December 2026  
**Product Status:** MVP Implemented and Deployed  
**Deployment:** https://consentiq-lovat.vercel.app/  
**Repository:** https://github.com/davidrehan240786-spec/ConsentlQ

---

# 1. Executive Summary

## 1.1 Product Overview

ConsentIQ is an AI-assisted privacy operations platform designed to help organizations understand privacy policies, identify potential privacy risks, and manage consent-withdrawal requests through a structured and auditable workflow.

Organizations frequently publish lengthy privacy policies containing complex legal and technical language. Understanding what personal information is collected, why it is collected, how it is processed, and how users can withdraw consent can be difficult for both businesses and individuals.

ConsentIQ addresses this challenge through two connected workflows:

1. **Privacy Policy Intelligence:** Uses artificial intelligence to analyze privacy policy documents and identify important clauses, potential risks, missing information, and relevant contact details.
2. **Consent Withdrawal Management:** Provides a structured process for recording, tracking, updating, and auditing consent-withdrawal requests.

The platform combines an intuitive dashboard, AI-assisted policy analysis, persistent data storage, secure authentication, and an append-only audit history.

ConsentIQ is designed as a privacy operations and decision-support tool. It does not replace legal professionals, guarantee regulatory compliance, or independently determine whether an organization has violated a law.

## 1.2 Vision

To make privacy information easier to understand and consent-related operations easier to manage, track, and audit.

## 1.3 Mission

To bridge the gap between complex privacy documentation and practical privacy operations through accessible AI-assisted analysis and structured request management.

## 1.4 Product Value Proposition

ConsentIQ provides:

- Faster understanding of lengthy privacy policies.
- Identification of potentially concerning policy language.
- Structured visibility into privacy-related risks.
- A direct workflow from policy findings to withdrawal requests.
- Centralized tracking of withdrawal requests.
- A chronological record of important request activities.
- Clear operational deadlines and response-period tracking.
- A unified dashboard for privacy operations.

---

# 2. Problem Statement

## 2.1 Existing Problems

### A. Complex Privacy Policies

Privacy policies are frequently lengthy and written in legal or technical language.

Users may struggle to identify:
- What personal data is collected.
- Why personal information is collected.
- Whether information is shared with third parties.
- How long personal data is retained.
- What rights users have over their information.
- How consent can be withdrawn.

### B. Limited Visibility Into Privacy Risks

Organizations may not have an efficient way to review privacy-policy content and identify areas requiring further attention.

Potentially concerning clauses can remain difficult to discover during manual reviews.

### C. Fragmented Consent-Withdrawal Processes

Withdrawal requests may arrive through email, contact forms, or other communication channels.

Without a centralized process, organizations may face:
- Difficulty tracking incoming requests.
- Unclear request ownership.
- Inconsistent status updates.
- Missed operational response targets.
- Limited historical visibility.

### D. Lack of Structured Audit History

When request information and status changes are scattered across communication channels, reconstructing the history of a request becomes difficult.

A chronological audit record helps organizations understand what happened and when.

## 2.2 Proposed Solution

ConsentIQ combines AI-assisted policy analysis with a centralized withdrawal-management workflow.

The system allows a user to:

1. Register or log in.
2. Upload a privacy policy or paste its content.
3. Generate an AI-assisted analysis.
4. Review summarized clauses, potential risks, and missing information.
5. Convert a high-severity finding into a prefilled withdrawal request.
6. Track the request through its lifecycle.
7. Generate a formal withdrawal communication.
8. Use an email handoff to communicate with the relevant organization.
9. Review the request's audit history.

---

# 3. Product Goals and Objectives

## 3.1 Primary Goals

| ID | Goal | Expected Outcome |
|---|---|---|
| G-01 | Simplify privacy-policy understanding | Make complex policy content easier to review |
| G-02 | Identify potential privacy risks | Highlight clauses that deserve further attention |
| G-03 | Streamline withdrawal management | Provide a structured request lifecycle |
| G-04 | Improve operational visibility | Present real request and analysis information |
| G-05 | Maintain accountability | Preserve a chronological audit history |
| G-06 | Provide an accessible interface | Make privacy operations easy to navigate |
| G-07 | Protect user information | Enforce authentication and database access controls |

## 3.2 Success Criteria

The MVP is considered successful when:

- Users can access the application through its authentication workflow.
- Users can submit supported privacy-policy documents for analysis.
- AI-generated findings are presented in structured sections.
- Users can initiate a withdrawal request from a relevant policy finding.
- Withdrawal requests persist in the configured database.
- Request status changes follow controlled transitions.
- Audit events are preserved.
- The dashboard reflects persisted application data rather than fabricated metrics.
- The application builds successfully and its automated tests pass.

---

# 4. Target Users and Personas

## 4.1 Primary Personas

### Persona 1: Privacy Operations Manager

**Description:** A person responsible for coordinating privacy-related requests and reviewing organizational privacy processes.

**Needs:**
- Review privacy-policy findings.
- Identify potential issues requiring attention.
- Manage withdrawal requests.
- Monitor request status and deadlines.
- Maintain an audit trail.

**Primary ConsentIQ modules:**
- Dashboard
- Policy Analysis
- Withdrawal Tracker

### Persona 2: Compliance or Legal Reviewer

**Description:** A professional who reviews privacy-related documentation and evaluates potential compliance concerns.

**Needs:**
- Understand policy clauses quickly.
- Identify potentially concerning language.
- Review missing information.
- Examine findings before making decisions.

**Primary ConsentIQ modules:**
- Policy Analysis
- Risk Review
- Withdrawal Request Context

### Persona 3: Privacy-Conscious User

**Description:** A user who wants to understand an organization's privacy policy and identify how to communicate a consent-withdrawal request.

**Needs:**
- Understand data-processing practices.
- Identify relevant contact information.
- Prepare a withdrawal communication.
- Keep track of request progress.

**Primary ConsentIQ modules:**
- Policy Analysis
- Risk-to-Action
- Withdrawal Letter Generator

## 4.2 User Roles in the MVP

The current MVP uses authenticated user accounts and user-owned records.

It does not claim to implement a complete enterprise organization hierarchy, multi-tenant administration console, or role-based departmental approval system.

---

# 5. Product Scope

## 5.1 In Scope — Implemented MVP

1. User registration and login.
2. Persistent authentication sessions.
3. Password-reset workflow.
4. Privacy-policy text input.
5. PDF and TXT policy uploads.
6. AI-assisted privacy-policy analysis.
7. Structured analysis results.
8. Privacy-risk identification.
9. Missing-information identification.
10. Dashboard with persisted records.
11. Withdrawal request creation and management.
12. Request status tracking.
13. Configurable operational response periods.
14. Withdrawal letter generation.
15. Gmail compose handoff.
16. Copy-letter fallback.
17. Append-only audit history.
18. Risk-to-Action workflow.
19. Supabase database persistence.
20. Row Level Security for user-owned records.
21. Responsive dark-themed user interface.

## 5.2 Out of Scope — Current MVP

The following are not represented as completed capabilities:

- Automatic email delivery.
- Automatic consent withdrawal from third-party websites.
- Direct integration with external privacy-regulatory authorities.
- Guaranteed legal compliance verification.
- Automated legal interpretation or legal advice.
- Enterprise departmental approval workflows.
- Full multi-tenant organization administration.
- Automated regulatory filing.
- Real-time synchronization with external data controllers.
- Guaranteed accuracy of AI-generated risk classifications.
- Automatic verification that an organization has completed a withdrawal request.

These capabilities may be evaluated for future releases.

---

# 6. Functional Requirements

Functional requirements describe what the application must do.

**Implementation labels:**
- **Implemented:** Available in the current application.
- **Implemented — External verification limited:** Functionality exists, but independent end-to-end verification has not been documented.
- **Planned:** Future enhancement, not part of the completed MVP.

## FR-01: User Authentication

**Status:** Implemented

### Description

The system must provide an authentication workflow that allows users to register, log in, maintain sessions, and log out.

### Requirements

- Users must be able to access registration and login interfaces.
- Registration must collect the information required by the configured authentication mode.
- Users must be able to log in with their credentials.
- Authenticated sessions must persist across page refreshes.
- Users must be able to log out.
- Password recovery must be accessible through the password-reset workflow.
- Protected application areas must respect authentication state.

### Authentication Modes

**Configured Supabase mode:**
- Uses Supabase Authentication.
- Maintains persistent authentication sessions.
- Supports automatic token refresh.
- Uses authenticated sessions for protected operations.

**Unconfigured MVP mode:**
- Provides a local demonstration authentication fallback.
- Stores the demo session using the `consentiq_demo_user` localStorage key.
- Restores the local session after refresh.
- Clears the local session on logout.

The local fallback is not equivalent to production authentication and must not be treated as a security boundary.

### Acceptance Criteria

- A user can register and log in through the supported authentication mode.
- A valid session survives a page refresh.
- Logout clears the relevant session.
- Users are redirected appropriately after authentication changes.
- Supabase-backed operations use authenticated credentials.

---

## FR-02: Application Dashboard

**Status:** Implemented

### Description

The dashboard must provide a centralized overview of policy analyses and withdrawal-management activity.

### Requirements

The dashboard must display relevant information from persisted application records, including:

- Policy analysis activity.
- Recent policy screenings.
- Withdrawal request information.
- Request status.
- Relevant risk information.
- Available operational metrics.

### Dashboard Design Requirements

- Use real Supabase results in configured mode.
- Do not fabricate business metrics.
- Do not present placeholder statistics as actual organizational performance.
- Provide clear empty states when no records exist.
- Provide a relevant call-to-action when a section has no data.
- Use realistic request reference identifiers.
- Make recent analysis records accessible.
- Support responsive layouts.

### Acceptance Criteria

- Dashboard information is derived from available application data.
- Recent analyses appear after successful persistence.
- Clicking a recent analysis opens the corresponding analysis.
- Empty states are understandable and do not imply fabricated activity.
- Dashboard sections remain usable on supported screen sizes.

---

## FR-03: Privacy Policy Input

**Status:** Implemented

### Description

Users must be able to submit privacy-policy content for analysis.

### Supported Input Methods

1. Pasted text.
2. PDF upload.
3. TXT upload.

### Requirements

- Users can paste policy text into the analysis interface.
- Users can upload supported PDF documents.
- Users can upload supported TXT documents.
- The interface must display an appropriate file or input state.
- Users must be able to clear and replace the submitted content.
- The application must enforce the supported input limits.

### Current Input Limits

| Input | Limit |
|---|---:|
| PDF/TXT upload | 10 MB |
| Text content | 250,000 characters |

### Acceptance Criteria

- Supported input can be submitted.
- Unsupported or oversized input is rejected with a clear error.
- Users can replace previously entered content.
- The analysis workflow receives the intended input.

---

## FR-04: AI-Assisted Policy Analysis

**Status:** Implemented

### Description

The system must analyze submitted privacy-policy content using a generative AI service.

### Technology

- Google Gemini.
- Gemini 2.5 Flash as the primary model.
- Gemini 2.0 Flash as the fallback model.
- Gemini REST API called from a Supabase Edge Function.

### Analysis Objectives

The AI should assist with identifying:

- Main policy information.
- Important privacy clauses.
- Data collection and processing practices.
- Potential privacy risks.
- Missing or unclear policy information.
- Relevant contact information when present.

### Processing Workflow

1. User submits policy text or a supported file.
2. The frontend sends the analysis request to the Edge Function.
3. The Edge Function validates and processes the input.
4. The Edge Function communicates with Gemini.
5. The AI response is returned to the application.
6. The application presents the analysis in a structured format.
7. The analysis can be persisted for later access.

### Requirements

- AI credentials must remain server-side.
- The frontend must not expose the Gemini API key.
- The system must handle AI service failures.
- The interface must display understandable processing errors.
- Analysis results must not be presented as guaranteed legal conclusions.

### Acceptance Criteria

- Supported policy content can be submitted.
- A successful response produces structured analysis.
- The interface displays the available findings.
- Service failures do not silently appear as successful analyses.
- AI credentials are not embedded in client-side application code.

---

## FR-05: Structured Analysis Results

**Status:** Implemented

### Description

AI-generated results must be organized into readable sections.

### Analysis Sections

| Section | Purpose |
|---|---|
| Summary | Provides an overview of the privacy policy |
| Clauses | Presents important policy provisions |
| Risks | Identifies potentially concerning practices |
| Missing Information | Highlights unclear or absent information |

### Risk Review

The application must allow users to examine risk findings and use available severity filters.

Risk findings can include:
- A descriptive title.
- An explanation of the concern.
- A severity classification.
- Supporting policy context where returned by the analysis.

### Requirements

- Results must be separated into meaningful sections.
- Risk severity must be visible.
- Users must be able to review individual findings.
- The interface must distinguish AI-generated observations from verified legal conclusions.

### Acceptance Criteria

- Analysis sections are displayed separately.
- Available risk filters work.
- The user can inspect individual findings.
- Missing information is displayed independently from identified risks.

---

## FR-06: Policy Analysis Persistence and History

**Status:** Implemented

### Description

The application must persist policy analysis records for authenticated users.

### Requirements

- Successfully completed analyses can be stored.
- Records must be associated with the relevant authenticated user.
- Users must be able to access their recent analysis history.
- The dashboard must display the latest five relevant analyses.
- Recent analysis entries must show available document names, dates, and finding information.
- Selecting an entry must open the corresponding analysis.

### Acceptance Criteria

- A saved analysis remains available after navigation or refresh.
- The record belongs to the appropriate user.
- Recent analysis entries reflect persisted records.
- A user cannot access another user's private analysis records through the normal application data path.

---

## FR-07: Risk-to-Action Workflow

**Status:** Implemented

### Description

The system must connect relevant high-severity policy findings to the withdrawal-management workflow.

### Requirements

- High-severity findings can display a Create Withdrawal Request action.
- Selecting the action must open the withdrawal-request interface.
- Relevant information from the finding must be transferred into the request form.
- The request type must be inferred where possible.
- The description must be prefilled with relevant context.
- A relevant recipient email may be extracted from the analysis.
- The user must be able to edit the prefilled values.
- The user must be able to dismiss the contextual information.
- The application must never submit the request automatically.

### Contact Extraction

The current implementation prioritizes email addresses associated with privacy, data protection, or legal contacts when available.

If a prioritized contact cannot be identified, the extraction logic can fall back to another valid email address.

For PDF uploads, contact extraction uses the returned structured analysis rather than claiming that the browser independently extracts all raw PDF text.

### Acceptance Criteria

- A qualifying risk displays the action.
- Selecting the action opens a prefilled request form.
- The user can edit the generated values.
- The request is not submitted without explicit user action.
- The originating risk context is retained where supported.

---

## FR-08: Withdrawal Request Creation

**Status:** Implemented

### Description

Users must be able to create structured consent-withdrawal requests.

### Request Information

The request form supports relevant fields such as:

- Reference ID.
- Request type.
- Description.
- Recipient email, when available.
- Response period.
- Optional contextual information from policy analysis.

### Requirements

- Users can create a withdrawal request.
- The request must be associated with its owner.
- Required fields must be validated.
- Request information must persist in the database.
- The system must provide clear success or failure feedback.
- Request identifiers must be suitable for human reference.

### Acceptance Criteria

- A valid request can be created.
- Required fields cannot be submitted empty.
- Persisted information is available after refresh.
- Each request is associated with the correct user.
- Invalid requests produce understandable validation feedback.

---

## FR-09: Withdrawal Request Lifecycle

**Status:** Implemented

### Description

The system must provide a controlled lifecycle for withdrawal requests.

### Requirements

- Users can inspect existing requests.
- Users can select a request to view its details.
- Request status must be visible.
- Status updates must follow the supported forward-only transition rules.
- Invalid transitions must be rejected.
- Status changes must use the controlled database operation.

### Database Enforcement

The `update_withdrawal_status(p_id, p_status, p_note)` PostgreSQL function is responsible for validating ownership, checking supported transitions, updating status, and recording the corresponding audit event.

Direct client-side status mutation is restricted by database-level controls.

### Acceptance Criteria

- Valid status transitions are accepted.
- Invalid status transitions are rejected.
- Users cannot update requests belonging to other users.
- Successful transitions produce corresponding audit events.
- The displayed status reflects persisted data.

---

## FR-10: Response Deadline Tracking

**Status:** Implemented

### Description

The system must help users monitor operational response periods for withdrawal requests.

### Requirements

- Users can configure a response period between 1 and 365 days.
- The default response period is 30 days.
- The interface provides common presets.
- Supported presets include 15, 30, 45, 60, and 90 days.
- Users can select a custom period.
- The interface must display a calculated response deadline and countdown state.

### Countdown States

| Condition | Display |
|---|---|
| More than one day remains | Due in X days |
| Deadline is today | Due today |
| Deadline has passed | Overdue by X days |
| Request is completed | Completed |

### Important Clarification

The response period is an operational tracking target configured within ConsentIQ.

It must not be represented as a legally mandated deadline or a guarantee of regulatory compliance.

### Acceptance Criteria

- Supported response periods can be selected.
- Custom periods are validated.
- The displayed countdown reflects the configured period.
- Completed requests display an appropriate completed state.

---

## FR-11: Withdrawal Communication and Letter Generation

**Status:** Implemented

### Description

The application must help users prepare a formal communication requesting withdrawal of consent.

### Requirements

- The user can generate a withdrawal letter from request information.
- The generated letter must use the relevant request context.
- The user can review the generated content.
- The user can copy the letter.
- The user can use a Gmail compose handoff.
- Available recipient, subject, and message content can be prefilled into the compose link.
- The user remains responsible for reviewing and sending the email.

### Communication Limitation

ConsentIQ does not automatically send emails through Gmail.

The Gmail integration opens a compose workflow. The user must review and send the communication.

### Acceptance Criteria

- A letter can be generated from the selected request.
- The user can copy the letter.
- The Gmail handoff opens with supported prefilled information.
- No email is sent without the user's explicit action.

---

## FR-12: Append-Only Audit History

**Status:** Implemented

### Description

The system must maintain a chronological record of important withdrawal-request events.

### Requirements

- Initial request creation must generate an audit event.
- Valid status updates must generate audit events.
- Audit events must include relevant event information.
- Users must be able to review the audit history.
- Client-side users must not be able to directly insert, modify, or delete audit records.

### Database Enforcement

The database uses:
- An initial audit-event trigger.
- A controlled status-update RPC.
- Read-only client access to audit history.
- Database-level restrictions on direct audit-event modification.

### Acceptance Criteria

- New requests produce an initial event.
- Valid status changes produce corresponding events.
- Audit records remain available for review.
- Direct client modifications to audit records are blocked.
- Events appear in chronological order.

---

## FR-13: User Data Isolation and Access Control

**Status:** Implemented at the database-policy level

### Description

The system must restrict access to user-owned application records.

### Requirements

- Protected records must be associated with authenticated users.
- Row Level Security must be enabled for protected tables.
- Database policies must enforce ownership.
- Users must not be able to access another user's private records through ordinary client queries.
- Sensitive server-side credentials must not be exposed to the browser.
- Database operations requiring privileged transitions must use controlled server-side database functions.

### Protected Data Areas

- User profiles.
- Policy analyses.
- Withdrawal requests.
- Withdrawal audit events.

### Acceptance Criteria

- Ownership-based policies are present.
- Protected operations require the appropriate authenticated context.
- Direct unauthorized operations are rejected.
- Audit-event modification is restricted.
- Privileged status transitions are controlled.

**Verification qualification:** The implementation includes RLS and database controls. An independently documented two-user live isolation test remains a separate security-validation item.

---

## FR-14: Responsive Interface and Accessibility

**Status:** Implemented

### Description

The application must provide a consistent and usable experience across supported desktop and mobile screen sizes.

### Design Requirements

- Use a dark, black glassmorphic visual identity.
- Maintain a professional B2B SaaS appearance.
- Use restrained blue accents.
- Maintain readable typography and visual hierarchy.
- Avoid unnecessary decorative elements.
- Use compact, information-dense layouts.
- Ensure forms have clear labels.
- Provide visible keyboard focus states.
- Support keyboard interaction for accessible interactive elements.
- Avoid redundant actions and confusing empty states.

### Acceptance Criteria

- Core application workflows remain usable on desktop and mobile.
- Navigation and forms remain understandable.
- Interactive controls have accessible names or labels.
- Keyboard users can operate supported interactive elements.
- Content does not become unusable because of avoidable layout overflow.

---

# 7. Detailed User Workflows

## 7.1 Authentication Workflow

1. User opens ConsentIQ.
2. User selects Login or Register.
3. User enters the required credentials.
4. The authentication layer validates the request.
5. A successful session is established.
6. The user is redirected to the dashboard.
7. The session is restored on subsequent page refreshes.
8. The user can log out when finished.

## 7.2 Privacy Policy Analysis Workflow

1. User opens Policy Analysis.
2. User pastes policy content or uploads a PDF/TXT file.
3. The application validates the input.
4. User initiates analysis.
5. The frontend sends the request to the Supabase Edge Function.
6. The Edge Function communicates with Gemini.
7. The AI returns structured analysis information.
8. ConsentIQ presents the result in Summary, Clauses, Risks, and Missing Information sections.
9. The analysis can be saved.
10. The persisted analysis becomes accessible through the dashboard's recent-analysis area.

## 7.3 Risk-to-Action Workflow

1. User reviews the analysis results.
2. User opens the Risks section.
3. User identifies a relevant high-severity finding.
4. User selects Create Withdrawal Request.
5. ConsentIQ transfers available finding information into the request form.
6. The system attempts to identify a relevant contact email.
7. The user reviews and edits the request.
8. The user explicitly submits the request.
9. The request is persisted.
10. The request becomes available in the Withdrawal Tracker.

## 7.4 Withdrawal Management Workflow

1. User opens Withdrawal Tracker.
2. User reviews the request list.
3. User selects a request.
4. User examines its details and status.
5. User generates a withdrawal letter.
6. User copies the letter or opens the Gmail compose handoff.
7. User independently reviews and sends the communication.
8. User updates the request status through the supported workflow.
9. ConsentIQ records valid status changes in the audit history.
10. The user monitors the configured operational response period.

## 7.5 Audit Review Workflow

1. User opens a withdrawal request.
2. User navigates to Audit History.
3. ConsentIQ retrieves the associated audit events.
4. The application displays the event timeline.
5. The user reviews the recorded request history.

---

# 8. User Interface and Design Requirements

## 8.1 Visual Identity

ConsentIQ follows a dark, professional B2B SaaS design language.

### Design Principles

- Primary background: Pure black (`#000000`).
- Visual treatment: Restrained glassmorphism.
- Accent color: Blue.
- Borders: Subtle and low-contrast.
- Typography: Clear and readable.
- Cards: Compact and functional.
- Corners: Controlled rather than excessively rounded.
- Motion: Subtle and purposeful.

## 8.2 Core Application Areas

| Area | Responsibility |
|---|---|
| Authentication | Login, registration, and password recovery |
| Dashboard | Overview of persisted activity |
| Policy Analysis | Document input and AI-assisted analysis |
| Analysis Results | Summary, clauses, risks, missing information |
| Risk-to-Action | Convert relevant findings into withdrawal requests |
| Withdrawal Tracker | Manage request records and statuses |
| Request Details | Inspect individual withdrawal information |
| Request Letter | Generate and review formal communication |
| Audit History | Review chronological request events |

## 8.3 Withdrawal Tracker Layout

The current tracker provides three main views:

1. **Details & Status**
2. **Request Letter**
3. **Audit History**

The request list uses a sticky desktop layout where supported, and status filters remain horizontally accessible without unnecessary wrapping.

The response-period control supports predefined periods and a custom value.

---

# 9. System Architecture

## 9.1 High-Level Architecture

ConsentIQ uses a frontend application connected to Supabase services, with an Edge Function acting as the secure boundary for AI analysis.

```mermaid
flowchart TD
    U[User] --> FE[React + TypeScript Frontend]
    FE --> AUTH[Supabase Authentication]
    FE --> DB[Supabase PostgreSQL]
    FE --> EF[Supabase Edge Function]
    EF --> GEM[Google Gemini API]
    GEM --> EF
    EF --> FE
    DB --> RLS[Row Level Security]
    DB --> AUDIT[Audit Triggers and RPC]
    FE --> EMAIL[Gmail Compose Handoff]
```

## 9.2 Frontend Layer

**Technologies:**
- React
- TypeScript
- Vite
- Tailwind CSS and existing application styling

**Responsibilities:**
- User interface rendering.
- Authentication state management.
- Form validation.
- Policy input handling.
- Displaying AI analysis.
- Dashboard rendering.
- Withdrawal request management.
- User interaction and navigation.

## 9.3 Backend and Data Layer

**Technology:** Supabase

Responsibilities:
- Authentication.
- PostgreSQL database.
- Row Level Security.
- Database triggers.
- Controlled database functions.
- Persistent application records.

## 9.4 AI Processing Layer

**Technology:** Google Gemini through a Supabase Edge Function.

Responsibilities:
- Accept policy-analysis requests.
- Validate supported input.
- Communicate with the AI model.
- Return structured analysis information.
- Handle model failures and fallback behavior.

The Gemini API key is stored as an Edge Function secret, not as a public frontend environment variable.

## 9.5 Deployment Layer

**Platform:** Vercel

The frontend is deployed as a web application.

The Supabase project provides the authentication, database, and Edge Function services.

---

# 10. Database Architecture

The implemented database design includes four primary application tables.

## 10.1 Profiles

**Purpose:** Store user profile information associated with authentication accounts.

Responsibilities:
- Associate profile information with authenticated users.
- Support profile-related application functionality.
- Enforce ownership-based access.

## 10.2 Policy Analyses

**Purpose:** Persist policy-analysis records.

Responsibilities:
- Associate analysis records with the relevant user.
- Store available analysis information.
- Support retrieval of recent analyses.
- Enable users to revisit saved results.

## 10.3 Withdrawal Requests

**Purpose:** Store consent-withdrawal requests and their current state.

Responsibilities:
- Store request information.
- Associate requests with their owner.
- Maintain supported request statuses.
- Support controlled status transitions.
- Provide information for deadline tracking and communication generation.

## 10.4 Withdrawal Audit Events

**Purpose:** Maintain a historical record of withdrawal-request events.

Responsibilities:
- Record initial request creation.
- Record valid status transitions.
- Preserve event history.
- Restrict client-side modifications.

## 10.5 Database Relationship Overview

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : has
    AUTH_USERS ||--o{ POLICY_ANALYSES : owns
    AUTH_USERS ||--o{ WITHDRAWAL_REQUESTS : owns
    WITHDRAWAL_REQUESTS ||--o{ WITHDRAWAL_AUDIT_EVENTS : records

    AUTH_USERS {
        uuid id PK
    }

    PROFILES {
        uuid id PK
    }

    POLICY_ANALYSES {
        uuid id PK
        uuid user_id FK
    }

    WITHDRAWAL_REQUESTS {
        uuid id PK
        uuid user_id FK
    }

    WITHDRAWAL_AUDIT_EVENTS {
        uuid id PK
        uuid withdrawal_request_id FK
    }
```

## 10.6 Database Security

The database uses:

- Row Level Security.
- Ownership-based policies.
- Database triggers.
- Controlled status-update RPC.
- Restricted audit-event writes.

The status-update operation uses:

`update_withdrawal_status(p_id, p_status, p_note)`

This function validates request ownership and supported status transitions before recording the update and its audit event.

---

# 11. External Integrations

## 11.1 Google Gemini

**Purpose:** AI-assisted privacy-policy analysis.

**Integration location:** Supabase Edge Function.

**Models:**
- Gemini 2.5 Flash.
- Gemini 2.0 Flash fallback.

**Data flow:**
1. Policy input is submitted.
2. The Edge Function receives the request.
3. The Edge Function invokes Gemini.
4. Gemini returns analysis information.
5. The Edge Function returns the result to the frontend.

## 11.2 Supabase

**Purpose:** Authentication, persistent storage, and database security.

Services used:
- Supabase Auth.
- Supabase PostgreSQL.
- Row Level Security.
- Database triggers and functions.
- Supabase Edge Functions.

## 11.3 Gmail Compose

**Purpose:** Simplify the preparation of withdrawal communication.

The application can open a Gmail compose URL with supported prefilled content.

It does not automatically transmit email messages.

## 11.4 Vercel

**Purpose:** Frontend hosting and production deployment.

Production URL:

https://consentiq-lovat.vercel.app/

---

# 12. Non-Functional Requirements

## NFR-01: Security

- Gemini credentials must remain server-side.
- Supabase user-owned records must use RLS.
- Database operations must enforce ownership.
- Audit events must not be directly editable by ordinary clients.
- Authenticated operations must use the correct session.
- Sensitive credentials must not be committed to the repository.

## NFR-02: Performance

- The interface should remain responsive during navigation.
- Loading states should communicate ongoing operations.
- Long-running AI requests should provide appropriate loading feedback.
- Dashboard queries should retrieve relevant records rather than unnecessary data.
- The application should avoid unnecessary blocking interactions.

## NFR-03: Reliability

- Errors from authentication, storage, and AI services must be handled.
- Failed operations must not be reported as successful.
- Database operations must preserve request integrity.
- Status changes must follow database-enforced transition rules.

## NFR-04: Usability

- Navigation must be understandable.
- Forms must provide validation feedback.
- Empty states must explain what the user can do next.
- AI findings must be separated into readable sections.
- Withdrawal status must be visible.
- Important actions must be clearly identifiable.

## NFR-05: Maintainability

- Use TypeScript for application code.
- Maintain reusable UI components.
- Separate application logic from presentation.
- Keep database migrations and documentation synchronized.
- Maintain automated tests for important functionality.

## NFR-06: Compatibility

- Support modern desktop browsers.
- Provide responsive layouts for mobile browsers.
- Maintain keyboard accessibility for supported controls.

## NFR-07: Data Integrity

- Associate records with the correct user.
- Validate required request information.
- Preserve audit history.
- Reject invalid status transitions.
- Avoid presenting unsaved information as persisted data.

---

# 13. Error Handling Requirements

The application must provide clear feedback for common failure conditions.

| Scenario | Expected Behavior |
|---|---|
| Invalid login | Display authentication error |
| Invalid registration | Display validation or authentication feedback |
| Unsupported file | Reject with a clear message |
| File exceeds size limit | Reject the file |
| Empty policy input | Prevent invalid submission |
| AI service failure | Display analysis error |
| Database save failure | Inform the user that persistence failed |
| Invalid status transition | Reject the operation |
| Unauthorized database operation | Deny access |
| Missing analysis data | Display an appropriate empty state |
| Missing recipient email | Allow manual recipient entry where supported |

---

# 14. Acceptance Criteria Summary

The MVP must satisfy the following high-level criteria.

| ID | Acceptance Criterion | Status |
|---|---|---|
| AC-01 | User can register and log in | Implemented |
| AC-02 | Session survives refresh | Implemented |
| AC-03 | User can submit PDF/TXT or pasted policy text | Implemented |
| AC-04 | AI generates structured analysis | Implemented |
| AC-05 | Summary, Clauses, Risks, and Missing Information are displayed | Implemented |
| AC-06 | Users can review risk findings | Implemented |
| AC-07 | High-severity findings can initiate withdrawal requests | Implemented |
| AC-08 | Prefilled withdrawal information remains editable | Implemented |
| AC-09 | Withdrawal requests persist | Implemented |
| AC-10 | Request status transitions are controlled | Implemented |
| AC-11 | Operational response periods can be configured | Implemented |
| AC-12 | Withdrawal letters can be generated | Implemented |
| AC-13 | Gmail compose handoff is available | Implemented |
| AC-14 | Audit events are preserved | Implemented |
| AC-15 | Dashboard displays persisted information | Implemented |
| AC-16 | RLS and database access restrictions are configured | Implemented |
| AC-17 | Responsive layouts and accessibility improvements are present | Implemented |
| AC-18 | Independent two-user live RLS isolation test is documented | Pending |
| AC-19 | Independent live-browser end-to-end QA evidence is documented | Pending |

---

# 15. Testing and Quality Assurance

## 15.1 Automated Testing

The latest recorded automated verification:

| Check | Result |
|---|---|
| TypeScript / lint check | Passed |
| Automated test suite | Passed |
| Test files | 8 |
| Tests passed | 37/37 |
| Production build | Passed |

## 15.2 Manual Testing

The project owner reported manually testing the application features and confirming that they work.

This is user-reported verification and should be distinguished from independently recorded QA evidence.

## 15.3 Security Testing

The implementation includes:
- RLS policies.
- Ownership checks.
- Restricted audit writes.
- Controlled status transitions.
- Server-side Gemini credential handling.

A separate two-user live isolation test should be recorded before making stronger claims about independently verified tenant isolation.

## 15.4 Known Build Notes

Previous validation reported a non-fatal CSS minification warning involving a utility containing `[file:line]`.

This did not prevent the production build from completing.

---

# 16. Limitations and Assumptions

## 16.1 AI Accuracy

AI-generated findings may be incomplete, inaccurate, or context-dependent.

Users must review important findings before taking action.

## 16.2 Legal Interpretation

ConsentIQ is not a legal-advice platform.

It does not independently certify legal compliance or determine legal liability.

## 16.3 Email Communication

Gmail compose is a user-controlled handoff.

ConsentIQ does not guarantee that a message has been sent or received.

## 16.4 Withdrawal Completion

The platform tracks request information and recorded status changes.

It does not independently verify that an external organization has actually deleted data or completed a withdrawal.

## 16.5 Operational Deadlines

Configured response periods are operational tracking targets.

They are not automatic legal determinations.

## 16.6 Local Authentication Fallback

The local demonstration authentication mode is intended for an unconfigured MVP environment.

Production deployments should use the configured authentication service.

## 16.7 External Service Dependency

AI analysis depends on the availability and behavior of the configured Gemini service.

A service outage or model response failure can interrupt analysis.

---

# 17. Future Roadmap

The following items are proposed future enhancements and are not represented as implemented MVP functionality.

## Phase 2: Security and Reliability

- Document two-user RLS isolation tests.
- Expand live browser end-to-end testing.
- Strengthen server-side input validation.
- Add appropriate AI request rate limiting.
- Improve resilience against malicious instructions embedded in uploaded policy documents.
- Expand monitoring and structured operational logging.
- Improve automated integration testing.

## Phase 3: Advanced Privacy Intelligence

- Compare multiple privacy-policy versions.
- Highlight changes between policy versions.
- Provide richer clause categorization.
- Support configurable risk-review workflows.
- Improve evidence and source-context presentation.
- Introduce customizable analysis templates.

## Phase 4: Advanced Withdrawal Operations

- Email delivery integrations with explicit authorization.
- Communication delivery tracking.
- Reminder notifications.
- Request assignment and ownership workflows.
- More advanced request reporting.
- Exportable audit reports.

## Phase 5: Enterprise Capabilities

- Organization-level workspaces.
- Multi-tenant administration.
- Departmental roles and permissions.
- Team collaboration.
- Approval workflows.
- Organization-level reporting.
- Configurable retention policies.
- Additional external integrations.

---

# 18. Hackathon Development Overview

**Event:** 19–20 December 2026

ConsentIQ was developed as a practical solution to challenges involving complex privacy policies and consent-withdrawal operations.

## Development Priorities

1. Establish the core frontend and application structure.
2. Implement authentication and persistent storage.
3. Develop AI-assisted privacy-policy analysis.
4. Build the withdrawal-management workflow.
5. Connect policy findings to withdrawal actions.
6. Add controlled status transitions and audit history.
7. Improve dashboard usability and visual consistency.
8. Validate the application through automated and manual testing.
9. Deploy the application.

## Development Outcome

The hackathon MVP delivers an integrated privacy operations workflow rather than a standalone AI chatbot.

Its central product concept is the connection between understanding a privacy policy and taking a structured follow-up action.

---

# 19. Project Deliverables

The project delivers:

- A deployed web application.
- User authentication workflows.
- AI-assisted privacy-policy analysis.
- Structured policy findings.
- A dashboard for persisted activity.
- A risk-to-withdrawal workflow.
- A withdrawal request tracker.
- A formal letter-generation workflow.
- Gmail compose handoff.
- An append-only audit history.
- Supabase-backed persistence and access controls.
- Automated tests.
- Project documentation.

## Team

1. Rehan M Ansari
2. Afifa Naaz Susiwale
3. Faizan
4. Afifa Shaikh

Individual technical contributions are not assigned in this document because they have not been formally specified.

---

# 20. Conclusion

ConsentIQ demonstrates how artificial intelligence and structured application workflows can improve the accessibility and management of privacy-related operations.

By combining AI-assisted policy analysis, risk identification, consent-withdrawal tracking, communication preparation, and audit history, the platform creates a connected workflow from understanding privacy information to managing a follow-up request.

The MVP establishes the foundation for a broader privacy operations platform while maintaining clear boundaries around AI accuracy, legal interpretation, email delivery, and external withdrawal verification.

**ConsentIQ — Understand Privacy. Identify Risks. Manage Consent.**

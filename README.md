# ArcDesign AI

A futuristic AI-assisted design platform frontend prototype built with React 19, Vite, Framer Motion, and Lucide icons.

## Project structure

```
ArcDesign-AI-/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
├── README.md
└── src/
    ├── App.jsx
    ├── main.jsx
    └── styles.css
```

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

The production output is generated in the `dist/` folder.

## Deploy on Vercel

- Framework preset: **Vite**
- Root directory: **./**
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

## Current status

ArcDesign AI now includes a working React canvas editor, Supabase authentication integration, an authenticated Gemini Edge Function integration, editable templates, AI refinement, multi-page documents, project management, and local/cloud project persistence. The editor also includes responsive overrides, version restore, prototype navigation with per-button transition duration, delay and easing, design comments, reusable cloud assets, component masters and variants, developer inspect, public preview links, and an AI design critic.


## Supabase Authentication setup

The login and signup UI is wired to Supabase Auth. To enable real accounts:

1. Create a project at https://supabase.com/dashboard.
2. In **Project Settings → API**, copy the Project URL and anon/public key.
3. In **Vercel → ArcDesign AI → Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon/public key
4. Add your deployed site URL to **Supabase → Authentication → URL Configuration → Site URL** and add it to Redirect URLs (for example, `https://arc-design-ai-gamma.vercel.app/**`).
5. In **Supabase → Authentication → Sign In / Providers**, enable Google, GitHub and Apple and add each provider's OAuth credentials and callback URL shown by Supabase.
6. Redeploy the Vercel project after adding environment variables.

Email/password signup, login and password-reset flows are implemented. Social sign-in buttons call Supabase OAuth when the corresponding provider is enabled. Provider credentials must be configured in Supabase before those options can complete sign-in.

Only use the anon/public key in frontend environment variables. Never put a Supabase service-role key in Vite or Vercel frontend variables.


## Gemini AI design generation (first release)

ArcDesign AI now includes a real prompt-to-design generation flow. The AI Studio sends a user's prompt to an authenticated Supabase Edge Function, which calls Gemini and returns a validated design specification. The app turns that specification into editable canvas layers.

### Required setup

1. In Google AI Studio, create a Gemini API key: https://aistudio.google.com/app/apikey
2. In Supabase, open the ArcDesign AI project and set the Edge Function secret:
   ```bash
   supabase secrets set GEMINI_API_KEY=your_gemini_api_key
   ```
3. From the repository root, deploy the function:
   ```bash
   supabase functions deploy generate-design --project-ref jpxiacvsbajjxsqczwnk
   ```
4. Ensure the Vercel production environment has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` configured, then redeploy the frontend.
5. Sign in to ArcDesign AI, open **AI Studio**, enter a detailed prompt and generate.

The function verifies the user's Supabase JWT. Keep `GEMINI_API_KEY` in Supabase Edge Function secrets only; never add it to Vercel's `VITE_*` variables or frontend source.

### Current first-release scope

- Gemini-powered first-screen UI generation from a text prompt.
- Structured JSON design output with safe color/position bounds.
- Editable text, shape, circle and image layers on the existing canvas.
- Curated image assets selected by the AI's image description.
- Project cloud persistence is available after applying the included Supabase migration.
- AI refinement receives current canvas context and merges returned layers while retaining unrelated existing layers.


## Backend collaboration and workspace setup

Apply all Supabase migrations in numeric order, including:
- `202612210005_workspace_collaboration.sql` — project membership, owner/editor/viewer roles, email-bound invitation tokens, acceptance RPCs, and private project broadcast authorization.
- `202612210006_realtime_presence_policies.sql` — restricts Realtime presence to authenticated project members.
- `202612220001_fix_project_broadcast_topic_role.sql` — corrects the project ID offset used by the private editor-broadcast authorization policy.

Project owners can invite an existing ArcDesign account by email from the editor's **Invite** control. The recipient opens the invitation link and signs in using that same email address. Invitations expire after seven days and are single-use. Editors can update project content; viewers can read but cannot broadcast edits; only owners can invite or delete projects. Realtime uses private channels and is best-effort last-update-wins synchronization, not a CRDT.

The migration does not configure Supabase Auth email delivery, SMTP, Realtime service availability, or OAuth providers. Invitation URLs are copied for the owner to deliver through their chosen channel; the app does not send invitation email automatically.

## Project cloud storage

Apply the SQL migrations in order: `202612210001_create_arcdesign_projects.sql`, `202612210002_create_arcdesign_asset_storage.sql`, `202612210003_create_arcdesign_public_shares.sql`, and `202612210004_manage_arcdesign_public_shares.sql`. They create per-user project storage, asset storage and owner-scoped public preview management. Once applied, signed-in projects sync to Supabase and remain available in local storage as a fallback.

## Editor capabilities

- Editable layer canvas with text, buttons, shapes, circles and image assets.
- Insertable navbar, hero, feature, testimonial, pricing and footer component presets.
- Layer duplicate, hide, lock, multi-select, copy/paste, keyboard nudging and alignment.
- Undo/redo, snap-to-grid dragging, desktop/tablet/mobile artboard preview.
- Multi-page documents with add, switch, duplicate, rename (double-click a page tab) and delete controls.
- Export SVG, PNG, standalone HTML and React JSX.
- Export/import portable `.arcdesign.json` project backups.
- Independent per-layer desktop, tablet and mobile overrides.
- Responsive anchoring constraints: left, right, center and stretch horizontally; top, bottom, center and stretch vertically.
- Reusable component insertion remaps internal group IDs and prototype links so inserted copies remain independent.
- Project design tokens for colors and typography, with apply-to-selection and version-history support.
- AI refinement context includes the selected layers, active viewport and project design tokens; omitted layer properties are preserved during normalization.
- Save and restore named design versions, including page state and design comments.
- Layer-linked design comments with resolve/reopen actions.
- Reusable local image asset library with search, apply-to-layer and remove controls.
- Distribute selected layers horizontally or vertically.
- AI canvas refinement with current design context.
- Project duplicate/delete and local/cloud persistence.
- Prototype preview with page navigation, responsive layer visibility, per-interaction transition type, duration, start delay and easing.
- AI design critic: Gemini-powered review of hierarchy, layout, spacing, typography, accessibility, responsive behavior and conversion clarity, with prioritized actionable findings.
- Developer handoff: inspect selected layers as CSS or JSX and copy snippets.
- Token-based public preview links backed by a Supabase RPC that returns only the requested snapshot; owners can list, copy and revoke their own links.

Cloud persistence requires the SQL migration above. The frontend falls back to local browser storage if the table or Supabase connection is unavailable.

## Current roadmap status

### Delivered in the editor
- Multi-page editable canvas, responsive layout overrides, reusable component masters and variants.
- Design tokens, assets, version history, project autosave and portable project backups.
- Prototype page navigation with transition type, duration, delay and easing controls.
- Public preview links and developer inspect snippets.
- AI generation, contextual refinement and AI Critic reviews.

### Platform readiness and remaining work
- Real-time project presence and broadcast layer synchronization for collaborators opening the same project is implemented as best-effort last-update-wins synchronization. It is not a CRDT/OT engine and simultaneous edits to the same layer can overwrite each other.
- Workspace membership, invitations and enforceable role-based permissions are not yet implemented.
- Hosted publishing workflow, custom domains and deployment settings.
- Full prototype interaction timeline with triggers, overlays and scroll actions (current release supports page navigation and button-linked transitions).
- Dedicated image generation and stronger screenshot-to-editable-layout reconstruction.
- Marketplace/plugin ecosystem and shared team libraries.
- Design-to-code synchronization and framework-aware handoff improvements.

Some cloud features require the matching Supabase migrations and Edge Function version to be deployed; source changes in this repository alone do not deploy Supabase functions. The current GitHub frontend build does not verify Supabase SQL execution, Realtime configuration, Gemini credentials, OAuth provider setup or the deployed Edge Function.

### Live collaboration behavior
The editor opens a Supabase Realtime channel scoped to the project ID, tracks online collaborators through presence, and broadcasts canvas layer/page updates to other connected editors. This is best-effort last-update-wins synchronization, not a conflict-free operational-transform/CRDT engine. Supabase Realtime must be enabled and configured for the project, and collaborators must already have access to the same project ID. Workspace invitations and enforceable team roles remain future work.

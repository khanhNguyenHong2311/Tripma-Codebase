# GENERAL

## 1. General Rules

### Coding Convention
- **camelCase** → variables, functions.
- **PascalCase** → React components (function name), Prisma models.
- **lowercase, single-word filenames** → components and route files (e.g.
  `header.js`, `authenticate.js`, `route.js`), matching this codebase's
  existing style. Do not introduce kebab-case or PascalCase filenames.
- Every route/page/API folder under `app/` is routed by Next.js file-based
  routing — folder name = URL segment.
- API routes always live under `app/api/<resource>/route.js` and are
  reachable at `/api/<resource>`.
- JSON responses are **not** wrapped in an envelope. Return the data shape
  directly on success (e.g. `{ fromCities, toCities }` or an array), and
  `{ error: "..." }` or `{ message: "..." }` on failure — match whichever key
  the sibling routes in the same folder already use, for consistency.

### Git & Environment

* Do not commit `.env`, `node_modules/`, `.next/`.
* Use `.env` for local secrets (`DATABASE_URL`, `DIRECT_URL`,
  `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GOOGLE_CLIENT_ID`,
  `GOOGLE_CLIENT_SECRET`).
* Each feature is created in a separate branch, committed in the following
  format:

```
feat(flights): add round-trip search filter
fix(booking): correct baggage fee calculation
```

### Error & Logging

* Every route handler (`GET`/`POST`/etc. in `route.js`) wraps its logic in
  `try/catch`.
* On error: `console.error(...)` then
  `return NextResponse.json({ message: "..." }, { status: <4xx|5xx> })`.
* Do not log sensitive information (passwords, card numbers, tokens).
* Common status codes actually used in this codebase: `200`, `201` (created,
  e.g. booking), `400` (validation), `401`/`403` (auth), `404`, `500`.

## 2. Codex AI Generation Rules

> Rules specific to Cursor IDE for generating code consistent with this
> Next.js codebase.

### General Behavior

* When creating a new API route: add `app/api/<resource>/route.js`
  exporting `GET`/`POST`/etc. Import the shared Prisma client from
  `@/lib/prisma` (or relative path `../../../lib/prisma` depending on
  depth) — do not instantiate a new `PrismaClient()` per route.
* When creating a new page: add `app/<route>/page.js` (+ a matching
  `page.module.css` if the page needs styling). Mark it `"use client"` only
  if it uses hooks/state/browser APIs.
* When creating a new component: add a folder under `components/<Group>/`
  with `<name>.js` (+ `<name>.module.css` if styled), exported as a default
  function component.
* Do not introduce TypeScript, Tailwind, React Router, NestJS, or a separate
  backend — this project is plain JavaScript, CSS Modules, and Next.js
  App Router end to end.
* Auth: use `useSession`/`signIn` from `next-auth/react` on the client, and
  the shared `authOptions` in
  `app/api/auth/[...nextauth]/route.js` for server-side session checks.
* If unsure of the requirements, **ask the user instead of guessing**.
* Add a short comment only where the business rule is non-obvious (this
  codebase marks some of these with `BR-<AREA>-<NUMBER>` or `UC-<NUMBER>`
  tags referencing the spec — keep that convention when it applies).
* Before generating or editing any Prisma model, always read both
  `prisma/schema.prisma` (current state) and `rules/Database_summary.md`
  (real schema) together — never rely on one alone.
### Example Prompts

* "Add a new Next.js API route under app/api/hotels that lists hotel deals."
* "Create a page at app/deals/page.js that fetches from /api/deals."
* "Add a reusable component components/Deals/dealcard.js with its own
  dealcard.module.css."
* "Extend prisma/schema.prisma with a Hotel model and wire up a CRUD route."

---

## 3. API Convention

* All API routes live under `app/api/...` and are called as `/api/...`.
* No fixed success envelope — return the resource directly:

```js
// success
return NextResponse.json({ fromCities, toCities });

// or, for a list
return NextResponse.json(flights);
```
* Errors:

```js
return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
```
* Use appropriate HTTP statuses:

* `200 OK`
* `201 Created`
* `400 Bad Request`
* `401 Unauthorized`
* `404 Not Found`
* `500 Internal Server Error`

---
## 4. Extension Ideas

As the project expands, you can add:

* **Zod or class-validator-style schemas** for request body validation
  (currently done with manual `if` checks in each route).
* **Prisma seed scripts** under `prisma/` for new models (see
  `prisma/seed.sample.js` pattern).
* **ESLint + Prettier** — ESLint is already configured (`eslint-config-next`);
  add Prettier if stricter formatting is desired.

---

## 5. Summary

| Layer | Stack | Folder | Style Guide |
| --- | --- | --- | --- |
| Full-stack app | Next.js 14 (App Router), React 18 | `/app`, `/components`, `/lib` | File-based routing, component-per-folder |
| Data | Prisma ORM + PostgreSQL | `/prisma` | Schema-first, one client instance (`lib/prisma.js`) |
| Auth | NextAuth (Credentials + Google) + Prisma Adapter | `app/api/auth/[...nextauth]/route.js` | JWT session strategy |
| Styling | CSS Modules (+ MUI where used) | co-located `*.module.css` per component/page | No Tailwind, no global utility classes |


# Frontend Development Rules

## 1. Frontend Rules (Next.js 14 App Router + React + CSS Modules)

### Folder Structure

```
app/
├── api/                    # Route Handlers (server), one route.js per resource
│   └── <resource>/route.js
├── <route>/                # One folder per page/route
│   ├── page.js
│   └── page.module.css
├── layout.js                # Root layout (Header, SessionProvider — add Footer if the page needs one)
├── page.js                  # Home page ("/")
└── globals.css
components/
└── <Group>/                 # Feature/domain folder, PascalCase-ish grouping
    ├── <name>.js             # Default-exported function component
    └── <name>.module.css     # Co-located styles, imported as `styles`
lib/
└── prisma.js                 # Shared PrismaClient instance
prisma/
├── schema.prisma
└── migrations/
public/                       # Static assets served at "/"
```

There is **no** `src/`, `App.jsx`, `main.jsx`, or router config file — routing
is file-based via the `app/` directory, and there is no separate frontend
package (this repo is the whole app).

### Detailed Rules

* Use functional components + React Hooks (`useState`, `useEffect`, etc.).
* Add `"use client"` at the top of a file only if it needs hooks, state,
  event handlers, or browser-only APIs. Server components (no directive)
  are the default and preferred where possible.
* Session/auth state comes from `useSession()` (`next-auth/react`), not a
  custom Context — `SessionProvider` is already wired in `app/layout.js`.
* Fetch data with the built-in `fetch()` against this app's own
  `/api/...` routes. Do not add Axios or a separate API client layer.
* Style with CSS Modules: `import styles from "./name.module.css"` and
  `className={styles.foo}`. Do not introduce TailwindCSS, styled-components,
  or global utility classes — `@mui/material` is available for cases that
  need pre-built UI primitives.
* Each component has a clear role:
  * UI component → display only, receives data/handlers via props.
  * Page (`page.js`) → fetches data (client-side `fetch` or server
    component) and composes components.
* Use plain JS prop destructuring with sensible defaults; this codebase does
  not use PropTypes or TypeScript.
* Routing is Next.js `<Link href="...">` from `next/link` — there is no
  React Router.
* Always handle loading and error state for any client-side fetch.
* Keep components small; split a component into a container (data/logic)
  and presentational pieces only if it grows complex.


## 2. Figma UI Implementation Rules

These rules apply whenever an active task requires creating or updating
frontend UI from a supplied Figma design, file, page, frame, node, URL, or
selection ID.

### 2.1. Scope

* The target Figma frame or frames identified for the active task and their
  relevant nested nodes are the authoritative design scope.
* Implement only the identified target frames. Do not implement, modify, or
  infer other screens, flows, frames, or use cases.
* Shared design-system components may be inspected and reused only when they
  are directly used by an identified target frame.
* Render every visual element shown in each identified target frame, even if
  it belongs to another use case. Reproduce its appearance and shown state
  only; do not implement its missing functionality.
* Implement only the frontend behavior, data integration, and business logic
  required for the active use case supplied by the task.
* Do not create or modify backend functionality unless explicitly required by
  the active use case.

### 2.2. Design Inspection — Required Before Coding

Before making code changes:

1. Inspect every identified target Figma frame and its relevant nested nodes
   through Figma MCP.

2. Inspect the design properties required for accurate implementation,
   including:

   * Layout, hierarchy, dimensions, spacing, padding, and alignment
   * Auto Layout, sizing, constraints, and responsive behavior
   * Typography, colors, borders, radii, shadows, and effects
   * Components, variants, icons, imagery, and relevant design tokens
   * Interaction or visual states explicitly shown in the design

3. Treat the inspected Figma nodes as the source of truth for the UI.

4. Do not begin implementation until the target design is sufficiently
   understood.

### 2.3. Existing Implementation Review

If the target UI already exists:

1. Inspect the current implementation before editing.

2. Compare it with the relevant nodes of every identified target Figma frame.

3. Identify discrepancies in structure, layout, styling, components, states,
   and responsive behavior.

4. Change only what is necessary to match the identified target Figma frames.

5. Preserve existing correct functionality and UI behavior.

### 2.4. Implementation Requirements

* Follow the identified target Figma frames as faithfully as technically
  possible.
* Preserve the exact visual hierarchy and element order shown in the
  identified target frames.
* Do not approximate, simplify, reinterpret, or redesign details explicitly
  specified by the identified target frames.
* Do not replace provided icons, logos, illustrations, or imagery with
  arbitrary alternatives.
* Reuse existing project components, styling systems, utilities, design
  tokens, and implementation patterns whenever applicable.
* Follow the existing project architecture, routing, and coding conventions.
* Project conventions must not override visual details explicitly specified by
  the identified target frames.
* For behavior not specified by Figma, follow existing project conventions.
* Preserve unrelated functionality and do not modify unrelated files.
* Make only the changes necessary for the active use case.
* Do not add functionality that is not required by the active use case.
* Do not add UI that is not shown in the identified target frames unless it is
  explicitly required by the active use case or its business rules.
* Use existing project data, props, types, services, and API integrations when
  available instead of hardcoded mock values.

### 2.5. Validation — Required After Implementation

After coding:

1. Re-inspect every identified target Figma frame and its relevant nested nodes
   through Figma MCP.

2. Compare the implementation against the same identified Figma targets used
   before coding.

3. Verify visible elements, layout, dimensions, spacing, typography, colors,
   components, states, and responsive behavior.

4. Fix all known discrepancies within the identified target scope.

5. Verify that existing correct functionality remains unchanged.

6. Run the relevant build or validation checks permitted by the active task.

7. Do not claim the implementation matches Figma exactly if a known
   discrepancy remains. Document any unavoidable discrepancy and its
   technical reason.


# Backend Development Rules

## 1. Backend Rules (Next.js API Route Handlers + Prisma)

There is no standalone backend service (no NestJS, no Express server). The
"backend" is the set of Route Handlers under `app/api/`, running in the same
Next.js process as the frontend, talking to PostgreSQL through Prisma.

### Folder Structure

```
app/
└── api/
    ├── auth/
    │   ├── [...nextauth]/route.js   # NextAuth config: providers, adapter, callbacks
    │   └── signup/route.js          # Custom credentials signup endpoint
    └── <resource>/
        ├── route.js                 # GET/POST for the collection
        └── [<param>]/route.js       # GET/POST/PATCH/DELETE for a single item
lib/
└── prisma.js                        # `export default new PrismaClient()`
prisma/
├── schema.prisma                    # Models (source of truth for the DB shape)
└── migrations/                      # Generated by `prisma migrate dev`
```

### Detailed Rules

* One `route.js` per resource folder, exporting named async functions per
  HTTP verb: `export async function GET(request) {}`,
  `export async function POST(request) {}`, etc. There is no separate
  controller/service/entity split — validation, business logic, and the
  Prisma call all live in the same handler function.
* Always import the shared client — `import prisma from "@/lib/prisma"`
  (or the equivalent relative path) — never `new PrismaClient()` inside a
  route file.
* Read the request body with `await request.json()`; read query params via
  `new URL(request.url).searchParams`.
* Validate required fields manually with `if (!field) return
  NextResponse.json({ message: "..." }, { status: 400 })` before touching
  the database. This codebase does not use a schema-validation library or
  DTO classes.
* Wrap the handler body in `try/catch`; on error, `console.error(...)` then
  `return NextResponse.json({ message: "..." }, { status: 500 })`.
* Business-rule-specific checks should reference the spec's rule ID in a
  comment when one exists, e.g. `// BR-SEARCH-001: Total passengers =
  adults + minors` or `// UC-01 PRE-2`, tagged with whatever ID the
  use case / business rule doc assigns — keep this comment convention on
  every non-obvious validation or calculation.
* For authenticated routes, read the session server-side with NextAuth
  (`getServerSession(authOptions)`) rather than trusting a client-supplied
  user id in the request body. Only accept an optional `userId` in the body
  as a fallback for guest/unauthenticated flows explicitly allowed by the
  spec (e.g. guest checkout).
* Dynamic segments use Next.js's bracket syntax, e.g.
  `app/api/<resource>/[id]/route.js`, with the value read from the
  handler's second argument: `export async function GET(request, { params
  })`.
* Keep Prisma queries in the route file; only extract a helper function
  into the same file when it's reused within that file (e.g. a
  `getAvailableX()` helper above the `GET` handler) — there is no shared
  `services/` or `repositories/` layer.

### Auth-specific notes

* `app/api/auth/[...nextauth]/route.js` configures `CredentialsProvider`
  (email/password, checked against `prisma.user` with `bcrypt.compare`) and
  `GoogleProvider`, using `PrismaAdapter(prisma)` and JWT sessions.
* `app/api/auth/signup/route.js` hashes passwords with `bcrypt` (10 salt
  rounds) before creating the `User` row. Keep new user-creation endpoints
  consistent with this hashing approach.

  
---

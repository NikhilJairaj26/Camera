---
name: new-collection
description: Use when adding a new content type or extending an existing one end to end — DB table, validation, admin list/edit screens, API, public rendering and seed data (for example team members, press, FAQs, careers).
---

# Add or extend a CMS collection

Follow the same shape every time so the admin stays consistent. The Projects collection is the reference
implementation: copy its shape (`db/schema/projects.ts`, `src/lib/repos/projects.ts`,
`src/lib/validators/project.ts`, `src/app/admin/(protected)/projects/`).

1. **Model** — add the table to the matching file in `db/schema/` (or a new
   `db/schema/<name>.ts` re-exported from `db/schema/index.ts`; columns per `docs/CONTENT-MODEL.md` conventions: `id` text ULID,
   `created_at`/`updated_at` integer ms, `sort_order`, `is_placeholder`, `status` if publishable). Update
   CONTENT-MODEL.md. `npm run db:generate && npm run db:migrate`.
2. **Validation** — Zod schema in `src/lib/validators/<name>.ts`, shared by API and admin form. Unit-test edge cases.
3. **Data access** — `src/lib/repos/<name>.ts`: `list`, `get`, `create`, `update`, `remove`, `reorder`. Writes log to
   `activity_log`; publishable types snapshot into `versions`.
4. **Writes** — Server Actions in `src/app/admin/(protected)/<name>/actions.ts` (list actions) and `editorActions.ts`
   (editor save), as Projects does: `requireUser()` (plus a role check where needed) first, Zod-parse the input, then
   the repo. Add an API route under `src/app/api/admin/<name>/` only for non-form clients (uploads, fetch from a worker).
   Public reads happen in Server Components through the repo, never via API.
5. **Admin UI** — `src/app/admin/(protected)/<name>/page.tsx` (list: search, up/down reorder buttons (drag optional), visibility toggle, placeholder badge)
   and `[id]/page.tsx` (form built from the shared admin field components, live preview pane if it renders publicly).
   Add it to `ADMIN_NAV` in `src/components/admin/nav.ts` (`role` for owner-only, `ready: true` once built).
6. **Public rendering** — Server Component reading via the repo; cache tag `<name>`; publish/save calls `revalidateTag`.
7. **Seed** — add realistic placeholder rows to `db/seed/data/<group>.ts` (keep each file under ~300
   lines) and wire them into `db/seed/build.ts` with `is_placeholder = 1`, and list what the client must
   supply in `docs/CLIENT-CONTENT-CHECKLIST.md`.
8. **Verify** — Vitest for validators/repo, Playwright happy path (create → publish → visible on site), `verify-ui`.

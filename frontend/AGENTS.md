# AGENTS.md

## Project

Satispadel is a React 19 + TypeScript single-page app built with Vite 8. The UI is Spanish; the backend is a separate project.

## Build, test, and lint

Use pnpm (the repository is locked with `pnpm-lock.yaml`).

- `pnpm dev` — start the Vite development server.
- `pnpm build` — type-check application code, then create the production build.
- `pnpm lint` — run ESLint across the repository.
- `pnpm test` — run Vitest in watch mode.
- `pnpm test:run` — run the full test suite once.
- `pnpm vitest run src/features/auth/components/login/AuthLoginForm.test.tsx` — run one test file; replace the path to target another test.
- `pnpm test:coverage` — run tests with V8 coverage.

Vitest uses jsdom and `src/test/setup.ts`. `tsconfig.app.json` excludes test files, so `pnpm build` does not type-check tests.

## Architecture

- `src/main.tsx` mounts `App` inside `AuthProvider`. The provider restores a session on startup via the refresh-cookie endpoint and exposes initialization/authentication state and login through `useAuth`.
- `src/App.tsx` is the current view container: it waits for session initialization, then switches between login, registration, and the dashboard. The dashboard content is currently presentation/demo data; registration currently switches views rather than calling an API.
- Auth forms live under `src/features/auth`. Cross-cutting API and auth code lives under `src/infraestructure/` (keep this existing spelling): `auth-service.ts` calls the shared Axios client, and `auth-token.ts` keeps the access token in memory.
- `src/infraestructure/api/http-client.ts` configures the API base URL and credentials, adds the in-memory bearer token to protected requests, and excludes login/refresh requests from that header.
- The API contract at `satispadel.openapi.yaml` is a symlink to `../master-tfg/satispadel.openapi.yaml`; make contract changes in the sibling backend repository, not through the symlink.

## Repository-specific conventions

- Keep code used by one feature in that feature; use `src/shared/` only when code is shared by multiple features. The `admin` and `matches` feature directories are placeholders.
- Use relative imports; there are no TypeScript or Vite path aliases.
- `verbatimModuleSyntax` is enabled: use `import type` for type-only imports. `noUnusedLocals`, `noUnusedParameters`, and `erasableSyntaxOnly` are also enabled; avoid enums and constructor parameter properties.
- Put styling in `src/index.css`, which contains the app's hand-written CSS and Tailwind v4 imports. There is no shadcn CLI/components configuration.
- Vitest tests are colocated as `*.test.tsx`/`*.test.ts`. For auth requests, mock Axios (`vi.mock('axios')`); use accessible queries, `userEvent`, and `waitFor` for asynchronous UI behavior.
- Keep caught errors observable with `console.error` and narrow caught `unknown` values rather than using `any`.
- `API_BASE_URL` is loaded from `.env` by `vite.config.ts` and explicitly injected into the client bundle; `src/infraestructure/env.ts` falls back to `/api`. Keep server-only environment values out of the client configuration.

## Skills del proyecto

Antes de implementar una funcionalidad, refactorizar o cambiar código, consulta y aplica las skills definidas en `.agents/skills/`. Si las herramientas de la sesión permiten cargar skills, cárgalas antes de empezar; si no, lee su `SKILL.md`. Combina varias cuando el cambio abarque más de un área:

- [open-api](.agents/skills/open-api/SKILL.md) — Generación de código de cliente y servidor a partir de un archivo de especificación OpenAPI.

- [strict-tdd](.agents/skills/strict-tdd/SKILL.md) — Implementación de funcionalidades siguiendo la metodología TDD estricta, generando primero los tests que deben fallar y luego el código para hacerlos pasar.

- [html-css-layout](.agents/skills/html-css-layout/SKILL.md) — Creación de componentes de interfaz de usuario utilizando HTML y CSS, siguiendo las mejores prácticas de accesibilidad y diseño.
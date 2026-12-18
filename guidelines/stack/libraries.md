# Libraries

Use the library that the project already has. Do not add a second library for a
job that one library does.

## Runtime dependencies

| Library                       | Job                                    | Runs in         |
| ----------------------------- | -------------------------------------- | --------------- |
| `@sentry/node`                | Server error report                    | Server          |
| `@sentry/profiling-node`      | Server CPU profile                     | Server          |
| `@sentry/vite-plugin`         | Source map upload for a release        | Build only      |
| `@tdanks2000/anilist-wrapper` | AniList API client                     | Server          |
| `anilist-node`                | Second AniList client for one read     | Server          |
| `axios`                       | HTTP request to a receiver             | Server          |
| `axios-cache-interceptor`     | Response cache in front of axios       | Server          |
| `cors`                        | Cross-origin headers for the addon     | Server          |
| `express`                     | HTTP server                            | Server          |
| `lz-string`                   | Compact string for the config path     | Server, Browser |
| `node-fpe`                    | Format-preserving encryption of config | Server          |
| `pako`                        | Compression of the config string       | Server, Browser |
| `undici`                      | HTTP client for a direct fetch         | Server          |

## Tools

| Library                                 | Job                                 |
| --------------------------------------- | ----------------------------------- |
| `@builder.io/qwik`                      | Component model and resumability    |
| `@builder.io/qwik-city`                 | Routes, loaders, and `server$`      |
| `@modular-forms/qwik`                   | Typed form state                    |
| `@tailwindcss/vite`                     | Tailwind's Vite plugin              |
| `@trivago/prettier-plugin-sort-imports` | Import order                        |
| `@types/compression`                    | Types for `compression`             |
| `@types/cors`                           | Types for `cors`                    |
| `@types/eslint`                         | Types for the ESLint config         |
| `@types/express`                        | Types for `express`                 |
| `@types/node`                           | Node types for scripts and config   |
| `@types/pako`                           | Types for `pako`                    |
| `@typescript-eslint/eslint-plugin`      | Type-aware lint rules               |
| `@typescript-eslint/parser`             | TypeScript parser for ESLint        |
| `autoprefixer`                          | Vendor prefix step                  |
| `beamup-cli`                            | Deployment to beamup                |
| `compression`                           | Gzip response body                  |
| `dotenv`                                | Local environment file              |
| `eslint`                                | Lint                                |
| `eslint-config-prettier`                | Turns off a rule that Prettier owns |
| `eslint-plugin-qwik`                    | Qwik rules                          |
| `postcss`                               | Style pipeline                      |
| `prettier`                              | Format                              |
| `prettier-plugin-tailwindcss`           | Tailwind class order                |
| `rimraf`                                | Remove the build output             |
| `tailwindcss`                           | Utility styles                      |
| `typescript`                            | Type check                          |
| `vite`                                  | Build and development server        |
| `vite-tsconfig-paths`                   | `~/*` alias from `tsconfig.json`    |
| `vitest`                                | Test runner for `tests/`            |

Update both tables in the same change as the `package.json` dependency.

## Rules

- Add a library only for a job that no current library does.
- Record the reason in the change description.
- Remove an unused library in the same change.
- Do not add a second validation library.
- Do not add a second state library.
- Do not add a second UI kit.
- Do not add a second HTTP client. Use `axios` or `undici`.
- Do not add a second compression library. Use `pako`.
- Do not add a second encryption library. Use `node-fpe`.
- Keep a server-only library out of the client bundle. See
  `[[guidelines/stack/boundaries]]`.

## Where a library is used

| Concern            | Module                            |
| ------------------ | --------------------------------- |
| Addon request      | `src/utils/axios/`                |
| Config string      | `src/utils/string/encryption.ts`  |
| Config compression | `src/utils/string/compression.ts` |
| Receiver reads     | `src/utils/receivers/<name>/api/` |
| Manifest build     | `src/utils/manifest.ts`           |
| Form state         | `src/components/forms/`           |
| Route              | `src/routes/`                     |
| Test               | `tests/`                          |

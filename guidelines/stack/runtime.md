# Runtime

`syncribullet` is one Qwik City application. It renders on the server and
resumes in the browser. The server runs in Node.js behind Express.

## Pieces

| Piece           | Choice                                       |
| --------------- | -------------------------------------------- |
| Framework       | Qwik `1.13` with Qwik City                   |
| Server runtime  | Node.js `20`, through `adapters/express`     |
| Local server    | Vite `5` development server                  |
| Styling         | Tailwind CSS `4` through `@tailwindcss/vite` |
| Language        | TypeScript `5.4`, strict mode                |
| Package manager | npm                                          |

`package.json` declares `"engines": { "node": "20.x" }`. Keep the deployment
runtime in step with that value. The hosted target is beamup.

## Process model

The server is one long-lived Node process. It serves every addon request.

- Module scope lives for the life of the process.
- A module cache can hold a client and a small cache with a cap.
- A cache must not be the only copy of a value that a request needs.
- A restart must not change an answer. Read the value from the request first.

`src/utils/axios/cache.ts` owns the HTTP cache. It has a cap. See
`[[guidelines/structure/utils]]`.

## Build route

| Command                | Job                                |
| ---------------------- | ---------------------------------- |
| `npm run dev`          | Run Vite with SSR                  |
| `npm run build`        | Run the Qwik build                 |
| `npm run build.client` | Build the browser bundle           |
| `npm run build.server` | Build the Express adapter          |
| `npm run preview`      | Build and serve the client preview |
| `npm run serve`        | Run the built Express server       |
| `npm run deploy`       | Send the build to beamup           |

## Server rules

- Do not use a browser API in a module that the server imports.
- `src/utils/` can use a Node built-in only when the build supports it.
  `src/utils/manifest.ts` reads `package.json` for this reason.
- A server-only module keeps the `server$` marker or stays behind a route
  loader. Do not import it from a component.
- Read an environment value through `this.env.get()` or `process.env` in an
  entry file. Do not read it inside a component body.

## Environment values

| Name                     | Job                                              | Default            |
| ------------------------ | ------------------------------------------------ | ------------------ |
| `PRIVATE_ENCRYPTION_KEY` | Key for the config string in a `[config]` path   | A development key  |
| `ORIGIN`                 | Canonical origin that the server builds links on | `http://localhost` |
| `PORT`                   | Port that the Express server listens on          | `3000`             |
| `SENTRY_ORG`             | Sentry organisation for the release build        | Off                |
| `SENTRY_PROJECT`         | Sentry project for the release build             | Off                |
| `SENTRY_AUTH_TOKEN`      | Sentry upload token for the release build        | Off                |

Rules:

- Set `PRIVATE_ENCRYPTION_KEY` in every deployment. A config string built with
  the development key is readable by anyone.
- Do not put a secret in a prop, a store, or a URL fragment.
- Do not log a secret or a full config string.
- Do not add an environment value without a row in this table.

## Paths

- `~/*` maps to `src/*`. The alias is declared in `tsconfig.json` and read by
  `vite-tsconfig-paths` in `vite.config.ts`.
- Do not add a second alias. Add a folder under `src/` instead.

## Adapter

`adapters/express/vite.config.ts` builds the server entry. `src/entry.express.tsx`
starts it. A change to the adapter builds with `npm run build.server` before the
change lands.

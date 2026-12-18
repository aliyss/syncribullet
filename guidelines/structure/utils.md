# Utils

`src/utils/` holds every rule that reads a sender or a receiver. A module here
holds no JSX and imports no component.

## Groups

| Path                 | Job                                                   |
| -------------------- | ----------------------------------------------------- |
| `utils/receiver/`    | The shared receiver contract and its identifier table |
| `utils/receivers/`   | One folder per receiver service                       |
| `utils/sender/`      | The shared sender contract and its table              |
| `utils/senders/`     | One folder per sender service                         |
| `utils/config/`      | Build and parse the config string                     |
| `utils/importers/`   | One folder per import source                          |
| `utils/importer/`    | The import dispatch and its contract                  |
| `utils/sync/`        | Library merge, comparison, and target writes          |
| `utils/mappings/`    | A mapping between two services                        |
| `utils/axios/`       | The HTTP client and its cache                         |
| `utils/string/`      | Bitfield, compression, and encryption                 |
| `utils/helpers/`     | A general helper with one job                         |
| `utils/auth/`        | A pre-authentication token exchange                   |
| `utils/catchall/`    | The fallback parameter and type rules                 |
| `utils/connections/` | The sender to receiver connection list                |
| `utils/events/`      | Stremio player and library event parse, queue, push   |
| `utils/settings/`    | The general settings shape                            |
| `utils/manifest.ts`  | The manifest constant and type source                 |

## A receiver folder

A receiver folder has these parts.

| File                 | Job                                        |
| -------------------- | ------------------------------------------ |
| `constants.ts`       | The service name, URL, and catalog table   |
| `recevier-server.ts` | The reads that need a token                |
| `recevier-client.ts` | The reads that the browser can repeat      |
| `api/`               | One file per endpoint that the service has |
| `meta/`              | The description and the labels             |
| `types/`             | The wire types of that service             |

The folder spelling `recevier` follows the current code. A new folder uses
`receiver`. A rename of the current folders is one change of its own.

## Rules

- A module has one job. The file name says the job. See
  `[[guidelines/structure/names-by-folder]]`.
- A module does not import `~/components/` or `~/routes/`. See
  `[[guidelines/stack/boundaries]]`.
- A module does not hold JSX and does not use `component$`.
- A module does not read a secret. Take the token as an input.
- A module does not read `process.env`. Take the value as an input.
- A module takes its clock or its locale as a parameter when a test must fix it.
- A module that a component imports must run in the browser.
- Keep a module within the limit in `[[guidelines/rules/one-file-one-job]]`.

## Naming a read

| Intent        | Start   | Example                    |
| ------------- | ------- | -------------------------- |
| Read one item | `get`   | `getAnilistUser`           |
| Read a list   | `list`  | `listTvTimeLibrary`        |
| Map one shape | `map`   | `mapKitsuEntry`            |
| Build a value | `build` | `build-receivers-from-url` |
| Parse a value | `parse` | `parseCatalogParams`       |
| Check a value | `is`    | `isReceiver`               |
| Sync one item | `sync`  | `syncAnilistEntry`         |

- Do not use `fetch` in a name. Use `get` or `list`.
- Do not use `handle` for a module function.
- Do not put two verbs in a name.

## A new module

Before you add a module, answer these questions.

- Which group owns this job?
- Does a current module already do it?
- Is the module pure, browser-safe, or server-only?
- Does a component import it?

If the answer names two jobs, make two modules.

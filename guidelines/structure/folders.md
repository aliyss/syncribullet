# Folders

The application has one source tree and one test tree. Both sit at the project
root.

## Top level

```
syncribullet/
├── guidelines/     # these documents
├── src/            # application source
├── tests/          # meta tests
├── adapters/       # Express build
├── public/         # static files
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── .eslintrc.cjs
└── .prettierrc.json
```

- Do not put a generated file in `src/`.
- Do not put a test in `src/`.

## Source tree

```
src/
├── routes/      # route modules and endpoints
├── components/  # visual components
├── utils/       # sender, receiver, and helper modules
└── types/       # ambient module declarations
```

Root files sit with their owner.

| File                    | Owner                                                         |
| ----------------------- | ------------------------------------------------------------- |
| `src/root.tsx`          | The document shell. See `[[guidelines/structure/components]]` |
| `src/global.css`        | Tailwind entry and global rules                               |
| `src/entry.ssr.tsx`     | The SSR entry                                                 |
| `src/entry.express.tsx` | The Express server. See `[[guidelines/stack/runtime]]`        |
| `src/entry.dev.tsx`     | The development entry                                         |
| `src/entry.preview.tsx` | The preview entry                                             |
| `src/instrument.mjs`    | The Sentry preload                                            |

## Folder owners

| Folder                        | Owner                                                                    |
| ----------------------------- | ------------------------------------------------------------------------ |
| `src/routes/`                 | URL surface. See `[[guidelines/structure/routes]]`                       |
| `src/components/`             | Visual layer. See `[[guidelines/structure/components]]`                  |
| `src/utils/`                  | Sender, receiver, and helper rules. See `[[guidelines/structure/utils]]` |
| `src/utils/receivers/<name>/` | One receiver service                                                     |
| `src/utils/senders/<name>/`   | One sender service                                                       |
| `src/utils/events/`           | Stremio event parse, queue, and dispatch                                 |
| `src/utils/config/`           | The config string build and parse                                        |
| `src/types/`                  | Module declarations. See `[[guidelines/structure/types]]`                |

## When to add a folder

A new folder needs all three conditions.

1. Three or more files share the concern.
2. The concern has one owner and one name.
3. No current folder owns that name.

A size split is a second reason. A split follows the rule in
`[[guidelines/rules/one-file-one-job]]`. The folder name and the file names
inside it follow `[[guidelines/structure/names-by-folder]]`.

Do not add a folder for one file. Do not mix two services in one folder. Do not
add a second folder for a concern that already has an owner.

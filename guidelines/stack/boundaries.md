# Boundaries

One source tree serves the browser and the server. One file writes the import
rule. That file is this one.

## Layers

| Layer       | Folder            | May import                                           |
| ----------- | ----------------- | ---------------------------------------------------- |
| Route       | `src/routes/`     | `src/routes/layout`, `src/components/`, `src/utils/` |
| Component   | `src/components/` | `src/components/`, `src/utils/`, `src/types/`        |
| Util        | `src/utils/`      | `src/utils/`, `src/types/`                           |
| Declaration | `src/types/`      | Nothing                                              |

`tests/meta/boundaries.spec.ts` reads this table. An import outside the row
fails that spec.

## The call path

A route reads the request and writes the config. A component draws a section.
A util module runs one step of a sender or a receiver.

Do not skip a step. A util module does not import a component, and a component
does not import a route.

## Rules

- A route imports a component. It does not put a reusable block in the route
  file.
- A component imports a util module. It does not hold a receiver rule.
- A util module holds no JSX and imports no Qwik component.
- A util module does not import `~/components/` or `~/routes/`.
- A component does not import `~/routes/`.
- A route does not import another route file. Share the block instead.
- `src/types/` holds module declarations only. It imports nothing from `src/`.
- Do not put a value in `src/types/`. Use a module under `src/utils/`.
- A secret does not cross into a prop, a store, or a URL.
- A value that crosses to the browser is serializable.

## The alias

- Use `~/` for a module outside the current folder. See
  `[[guidelines/rules/code-style]]`.
- A parent relative import stays inside the same top-level folder. Use `~/` to
  leave it.
- `tests/meta/boundaries.spec.ts` resolves every relative import and fails one
  that leaves its top-level folder.
- An import of `../../package.json` is outside `src/`. It does not follow the
  alias rule, because the alias maps to `src/` only.

## Browser reach

- The browser never holds a receiver token. The config string carries a token
  in encrypted form.
- The browser reads a sender or a receiver through a route loader or a
  `server$` call.
- Do not send a token to the browser in a loader result.

## Server reach

- Only a route loader and a `server$` call read `this.env`.
- Only a route and a util module read a receiver token.
- A component reads no environment value. See
  `[[guidelines/stack/runtime]]`.

## Shared code

Put shared code in `src/utils/` or `src/types/`. Shared code must run in the
browser and on the server.

- Do not put a server-only client in a shared file.
- Do not put a secret in a shared file.
- Do not put a component in `src/utils/`.

## A browser-only module

A module that reads `window`, `document`, or `navigator` is browser-only. It
lives under `src/components/` or in a `.tsx` file that only a component imports.
The server bundle must not import it.

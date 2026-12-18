# Names by Folder

The folder supplies the layer. The file names the part. A module and a component
do not follow the same rule.

`[[guidelines/structure/naming]]` owns the name of a folder and the test that
decides between a file and a folder.

## Modules

A module file names its part only.

| Folder                                    | File name               | Example                                    |
| ----------------------------------------- | ----------------------- | ------------------------------------------ |
| `utils/receivers/<name>/`                 | the connection half     | `recevier-server.ts`, `recevier-client.ts` |
| `utils/receivers/<name>/api/`             | the endpoint            | `current-user.ts`, `meta-object.ts`        |
| `utils/receivers/<name>/meta/`            | the described part      | `description.ts`                           |
| `utils/receivers/<name>/types/`           | the resource            | `auth.ts`, `library-entry.ts`              |
| `utils/receivers/<name>/types/<service>/` | the service resource    | `library.ts`, `user.ts`                    |
| `utils/receivers/<name>/types/catalog/`   | the catalog part        | `catalog-type.ts`                          |
| `utils/senders/<name>/`                   | the connection half     | `constants.ts`                             |
| `utils/importers/<name>/`                 | the import half         | `importer-client.ts`                       |
| `utils/config/`                           | the build or parse step | `build-server-receivers.ts`                |
| `utils/axios/`                            | the step                | `cache.ts`                                 |
| `utils/string/`                           | the encoded form        | `bitfield.ts`, `encryption.ts`             |
| `utils/mappings/`                         | the target service      | `kitsu.ts`, `tvtime.ts`                    |
| `utils/helpers/`                          | the value it handles    | `array.ts`, `date.ts`                      |
| `utils/auth/`                             | the mechanism           | `preauth.ts`, `stremio.ts`                 |
| `utils/catchall/`                         | the parameter group     | `params.ts`                                |
| `utils/receiver/types/`                   | the contract group      | `receivers.ts`, `id.ts`                    |

Rules:

- Use the singular for one thing and the plural for a set: `receiver.ts` is one
  contract, `receivers/` is every service.
- Use the subject of the read or the write, not the verb: `catalog.ts`, not
  `get-catalog.ts`.
- Do not put the layer in the name. `utils/receivers/` never gets `-receiver`.
- Do not repeat the folder word in a module file name. `api/` holds
  `current-user.ts`, not `tvtime-current-user.ts`.
- Give a shared word its own folder: `types/catalog/catalog-type.ts`, not
  `catalog-type.ts` at the root of `types/`.

## Components

- Name the file after its export: `ReceiversSection` in
  `receivers-section.tsx`.
- Keep the feature word in a named export: `Button` stays `Button`.
- Name an icon `<noun>.tsx`, with the export `<Noun>`. A new icon uses
  `<noun>-icon.tsx`. See `[[guidelines/structure/naming]]`.
- Name a form after the service: `logins/simkl.tsx`, with `SimklLogin` when a
  name is needed.
- Name a helper for the step it takes: `params.ts`. Do not use `-utils`,
  `-helpers`, or `-common`.

## Routes

- Name a folder after the URL segment: `routes/configure/index.tsx` serves
  `/configure/`.
- Use `index.tsx` for a page and `index.ts` for a JSON endpoint.
- Use a bracket and a noun for a parameter: `[config]`, `[id]`.
- Use `[...catchall]` for the remaining path.
- Do not put the method in a route name. One path has one handler file.
- Do not add a folder for a path that already has a handler.

## Tests

- Name a spec after the rule it reads: `size.spec.ts`, `boundaries.spec.ts`.
- Keep `.spec.ts` as the only marker. Do not add `-test`.
- Placement is in `[[guidelines/structure/tests]]`.

## The check

A folder passes when all three statements are true.

- Every file name is one concept, in kebab case.
- No module file repeats its folder word.
- Every component export name says what its file name says.

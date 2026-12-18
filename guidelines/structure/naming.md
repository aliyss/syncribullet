# Naming

Use one term for one concept. The name shows the domain idea, not the
implementation.

## A file or a folder

Count the first word of the file names in one folder.

- Three files share the word: make a folder with that word, and drop the word
  from the files. `receiver-types.ts`, `receiver-id.ts`, and
  `receiver-module.ts` become `receiver/types.ts`, `receiver/id.ts`, and
  `receiver/module.ts`.
- Two files share the word: keep two files. Do not add a folder.
- One file carries the word: the word is a prefix, not a folder.
- Name the folder after the shared word, not after the layer or the role.
- Do not add a folder for one file. See `[[guidelines/structure/folders]]`.

The name inside that folder follows
`[[guidelines/structure/names-by-folder]]`.

## Files

- Use kebab case: `sync-settings.tsx`.
- Use `.tsx` for JSX and `.ts` for no JSX.
- Use one concept in one name. A third word means a folder is missing.
- Do not use an uppercase letter, a space, or an underscore.
- Do not use `utils.ts`, `common.ts`, or `helpers.ts`.
- Do not put a layer word in a file name.
- Do not use `types.ts` for a folder. Put a type in `types/<group>.ts`.
- `tests/meta/structure.spec.ts` reads the kebab rule and the banned stem rule.

## Components

- Export in Pascal case: `ReceiversSection`.
- Use the same words as the file.
- Use a noun for a visual part.
- Use `Page` for a screen, `Dialog` for a modal, `Section` for a block of a
  screen, `Skeleton` for a placeholder, `Menu` for a list of actions.
- No feature word in `buttons/`. The primitive is `Button`.

## Types

| Suffix     | Use                     |
| ---------- | ----------------------- |
| `Props`    | Component props         |
| `State`    | Store shape             |
| `Input`    | Function input          |
| `Result`   | Function result         |
| `Kind`     | Discriminator           |
| `Id`       | Identifier string       |
| `Settings` | A saved settings object |

Do not use an `I` or a `T` prefix. Do not use `DTO`.

## Functions

Start with a verb.

| Intent                | Start                 |
| --------------------- | --------------------- |
| Read one              | `get`                 |
| Read a list           | `list`                |
| Read a value in a map | `find`                |
| Create                | `create`              |
| Change                | `update`              |
| Remove                | `delete`              |
| Parse                 | `parse`               |
| Map                   | `map`, `to`           |
| Build                 | `build`               |
| Check                 | `is`, `has`, `can`    |
| Encrypt or compress   | `encrypt`, `compress` |

- Use `get` in a server read. Use `find` only inside a lookup helper.
- Do not use `fetch` in a name. Use `get` or `list`.
- Do not use `handle` for a module function.

## Signals and handlers

- Use a noun for a signal: `tab`, `config`, `visible`.
- Use `is` or `has` for a boolean.
- Use a plural noun for a list.
- Use `handle` for a local function: `handleSave`.
- Use `on` plus a `$` suffix for a prop: `onSave$`.
- Use `set` for a setter: `setTab$`.

## URLs and routes

- Use a lower-case segment.
- Use a bracket for a parameter: `[config]`, `[id]`.
- Use `[...catchall]` for the rest of a path.
- Do not put the method in a route name. One path has one handler file.

## Test cases

- Use a behaviour sentence: `keeps a loaded config when a tab changes`.
- Name the case after the input when a table covers the pairs.
- Do not use a number to make a case name unique.

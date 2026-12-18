# Components

`src/components/` holds the visual layer. A component shows data. It does not
run a sender or a receiver rule.

## Folders

| Folder                              | Job                                          |
| ----------------------------------- | -------------------------------------------- |
| `components/buttons/`               | Button and the receiver button row           |
| `components/forms/`                 | One form per receiver and the settings forms |
| `components/icons/`                 | One SVG icon per file                        |
| `components/router-head/`           | The document head                            |
| `components/sections/`              | The configure screen and its sections        |
| `components/sections/importers/`    | The import source and library screens        |
| `components/sections/receivers/`    | The receiver settings and sync screens       |
| `components/sections/senders/`      | The sender list and its applications         |
| `components/sections/syncribullet/` | The app settings screen                      |
| `components/tabs/`                  | The tab strip                                |
| `components/titles/`                | The title and the subtitle                   |

`src/root.tsx` writes the document shell. `components/router-head/router-head.tsx`
writes the head. Only `root.tsx` uses it.

## Shared parts

A part used by two sections moves up one folder.

- A part used by every receiver form lives in `components/forms/`.
- A part used by one screen stays in that screen's folder.
- A button lives in `components/buttons/`. See
  `[[guidelines/structure/names-by-folder]]`.

## Export shape

- A screen component uses `export default component$`.
- A shared primitive uses a named export: `export const Button = component$`.
- Declare the props type above the component, with a `Props` suffix:
  `ButtonProps`, `TabProps`.
- Put `$` on a callback prop: `onClick$`, `onTabChange$`.
- `tests/meta/file-shape.spec.ts` reads the props suffix rule.

## Rules

- Follow the block order in `[[guidelines/structure/file-shape]]`.
- Use `component$` for a component.
- A component receives its data and its handlers as props.
- A component does not call a receiver API. It calls a `server$` function.
- A component does not hold a token or a config string.
- A component follows the import rule in
  `[[guidelines/stack/boundaries]]`.
- Keep a component within the size limit. See
  `[[guidelines/rules/one-file-one-job]]`.
- Split a component by visual section, not by line count.
- Do not nest a component inside a component. Give it its own file.
- A component that needs a derived value uses `useComputed$`. It does not add an
  effect.

## Large components

A component that reaches its split limit becomes these files.

| Component                                       | Target files                                       |
| ----------------------------------------------- | -------------------------------------------------- |
| `sections/importers/importers-load-library.tsx` | One file per source, with the parent as dispatcher |
| `forms/import-settings.tsx`                     | One file per form step                             |
| `sections/configure.tsx`                        | One file per section, with the parent as shell     |

## Icons

- One icon lives in one file under `components/icons/`.
- Use the shared size and stroke in the icon file.
- Name the file after the icon in kebab case, with an `-icon` suffix for a new
  icon: `chevron-icon.tsx`.
- Do not inline a new SVG in a feature component.

## The configure screen

`components/sections/configure.tsx` owns the tab state and the URL build.

- One section file per tab.
- A section takes the config value and one handler set.
- A section does not read the URL. The route reads it once.
- The screen keeps its layout while a section saves.

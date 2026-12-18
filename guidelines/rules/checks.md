# Checks and Done

Run the checks from the project root. The project is done when every check
passes.

## Commands

| Command                | Job                                  |
| ---------------------- | ------------------------------------ |
| `npm run dev`          | Start the development server         |
| `npm run build`        | Build the client and the server      |
| `npm run build.client` | Build the client only                |
| `npm run build.server` | Build the Express adapter            |
| `npm run build.types`  | Run `tsc` with no emit               |
| `npm run fmt`          | Write the Prettier format            |
| `npm run fmt.check`    | Check the Prettier format            |
| `npm run lint`         | Run ESLint on `src`                  |
| `npm run test`         | Run every `tests/` spec              |
| `npm run test:meta`    | Run the tree checks in `tests/meta/` |
| `npm run test.watch`   | Run Vitest in watch mode             |
| `npm run preview`      | Build and serve the client preview   |
| `npm run serve`        | Run the built Express server         |
| `npm run deploy`       | Send the build to beamup             |

## The meta checks

`tests/meta/` reads the rules that ESLint cannot see.

| Spec                   | Source file              | Failure                                          |
| ---------------------- | ------------------------ | ------------------------------------------------ |
| `size.spec.ts`         | `rules/one-file-one-job` | A file above its split limit                     |
| `structure.spec.ts`    | `structure/naming`       | A file name, a folder count, or a component name |
| `boundaries.spec.ts`   | `stack/boundaries`       | An import that crosses a layer                   |
| `file-shape.spec.ts`   | `structure/file-shape`   | A block in the wrong order, or a missing type    |
| `dependencies.spec.ts` | `stack/libraries`        | A library with no row, or a doc with no map row  |

## Enforcement

- Prettier owns the format and the import order.
- ESLint owns the types and the rules in `.eslintrc.cjs`.
- Vitest owns the tree checks in `tests/meta/`.

## Definition of done

A change is done when all statements are true.

- `npm run fmt.check` passes.
- `npm run lint` passes with no warning.
- `npm run build.types` passes.
- `npm run test` passes.
- A file that the change touches is within its size limit.
- A route change updates `[[guidelines/structure/routes]]`.
- A library change updates `[[guidelines/stack/libraries]]`.
- A new folder updates `[[guidelines/structure/folders]]`.
- The documentation uses the house STE style.
- The change does not relax a rule to pass.

## Before a release

- `npm run build` passes.
- The production build serves `/manifest.json/` and one `/[config]/` path.
- The deployment secret set is current. See
  `[[guidelines/stack/runtime]]`.

## Review checklist

- The change has one purpose.
- The file has one job.
- The blocks follow `[[guidelines/structure/file-shape]]`.
- The function follows `[[guidelines/structure/functions]]`.
- The type has no escape hatch.
- The server validates the input again.
- The client does not hold a secret.
- The screen works at `320`, `375`, `768`, and `1440` width.
- The change has no commented-out code.
- The change adds no rule that this file does not list.

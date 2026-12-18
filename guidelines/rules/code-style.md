# Code Style

This file rules the shape of TypeScript code. The name of a file or a symbol is
in `[[guidelines/structure/naming]]`.

## TypeScript

The project uses `strict: true`. Keep it on. `.eslintrc.cjs` is the only lint
source.

- Do not use `@ts-ignore`. A library defect needs `@ts-expect-error` and a
  reason on the same line.
- Use a union of string literals for a closed set that no other module reads.
- Use a discriminated union for a result with more than one shape.
- Use `readonly` for a value that does not change.
- Do not use a class for a data record.
- Do not use a default export except for a Qwik component or a route.
- Infer a route parameter type from `RequestEvent` instead of casting it.
- The lint config allows `any`. Use `unknown` in new code and validate it.
- An `enum` is allowed for a manifest constant that a string literal cannot
  express. See `src/utils/manifest.ts`.

## Imports

`.prettierrc.json` sets the order in `importOrder`. Use four groups.

1. `@builder.io/*`.
2. External packages.
3. `~/` absolute imports.
4. Relative imports.

Rules:

- Prettier sorts the groups. Do not move an import by hand.
- Use `~/` for a module outside the current folder. `src/components/sections/`
  imports `~/utils/manifest`, not `../../../utils/manifest`.
- Use a relative path for a module inside the same folder.
- Do not use a wildcard import.
- Do not add a barrel file. Import the module that owns the value.
- Do not import a component or a route from `src/utils/`. See
  `[[guidelines/stack/boundaries]]`.

## Formatting

Prettier writes the format. `.prettierrc.json` is the only format source. The
settings are single quotes and 80 columns.

- Do not add a local format rule.
- Do not align code by hand.
- Do not disable an ESLint rule for a file.
- Disable a rule on one line only, with a reason on the same line.
- Do not reformat a file that the change does not touch.

## Comments

Write a comment only when it explains a reason. The code must show what it does.

Write a comment for:

- a browser or runtime limit;
- a data invariant that the type cannot hold;
- a workaround, with the cause;
- a threshold that a reader cannot derive.

Do not write:

- a comment that repeats the code;
- commented-out code;
- a comment that becomes false. Put the rule in a type or a test.

## Functions

- Keep a function below 40 lines when it branches.
- Use an early return to keep the main path flat.
- Do not nest more than three levels.
- Do not use a boolean parameter when a named option is clearer.
- Do not export a private helper for a test. Test the public function.
- Prefer a pure function. Pass a clock or a locale instead of reading one.

## Output

- A module under `src/utils/` does not print to the console. Return a value.
- A route may print when the message is the only record of a server failure.
- Do not print a token, a config string, a password, or a secret.
- Do not ship a `debugger` statement.
- Do not leave a `TODO` without an owner and a date.

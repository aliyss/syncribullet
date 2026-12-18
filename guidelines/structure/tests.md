# Tests

The tree has one test group today: `tests/meta/`. It runs with Vitest.

`vitest.config.ts` includes `tests/**/*.spec.ts` and maps `~` to `src`.

## Placement

- A unit test lives in `tests/unit/`, named after its source module.
- A meta test lives in `tests/meta/`, named after the rule it reads.
- A fixture lives beside the test that uses it, under `tests/fixtures/`.
- Do not put a test in `src/`.
- Do not commit a diagnostic spec. A test that exists to print or to trace is
  deleted before the change lands.

## Meta tests

A meta test reads the tree, not the behaviour of one module. It catches a rule
that ESLint cannot see.

| Spec                   | Reads                                             |
| ---------------------- | ------------------------------------------------- |
| `tree.ts`              | The file walk. It is a helper, not a spec.        |
| `parse.ts`             | The TypeScript parse. It is a helper, not a spec. |
| `size.spec.ts`         | The size table                                    |
| `structure.spec.ts`    | File names, folder count, and component names     |
| `boundaries.spec.ts`   | The import layers and the alias                   |
| `file-shape.spec.ts`   | The block order and the return type               |
| `dependencies.spec.ts` | The library table and the document map            |

- A meta test names the rule file in a comment.
- A meta test fails with the path of the file that breaks the rule.
- A meta test reads the guideline it enforces. It does not keep a second copy
  of a limit.

## Unit tests

- Vitest only. No live network, no live service.
- Test the public function.
- Test one behaviour per case.
- Use a table for a set of input and output pairs.
- Fix the clock, the locale, and the random source.
- Do not mock a pure function.
- Do not snapshot a full DOM.

Use a unit test for:

- an encryption or compression round trip;
- a config build and parse;
- a bitfield read;
- a catalog parameter parse;
- a mapping between two services;
- a function that maps a response to a manifest entry.

## When a test is required

A change needs a test when it does one of these.

- Changes a rule that a reader can see.
- Changes the config format.
- Changes a manifest shape.
- Fixes a defect. The test must fail before the fix.

A change does not need a test for copy or a style tweak. The order of the whole
change is in `[[guidelines/rules/workflow]]`.

## Running

See `[[guidelines/rules/checks]]`. Do not run the whole suite for a local
change. Run the file that covers it.

```bash
npx vitest run tests/meta/size.spec.ts
```

## Coverage

A release candidate covers these paths.

| Flow                       | Kind |
| -------------------------- | ---- |
| Config encrypt and decrypt | Unit |
| Config compress and expand | Unit |
| Manifest build             | Unit |
| Watched bitfield encode    | Unit |
| File name and size rules   | Meta |
| Import boundary            | Meta |
| Dependency and doc map     | Meta |

A new flow adds a row to this table in the same change.

# Workflow

Every change follows one order. The order makes the failure the first thing you
see.

## Before the first edit

- Find the owner file in `[[guidelines/README]]`. Read it, and read each file it
  links.
- Name the job: a feature, a fix, a split, or a document change.
- Read the size limit for each kind of file you will touch. See
  `[[guidelines/rules/one-file-one-job]]`.
- Do not open a second concern in the same change.

## A new feature

Write the rule first. The guideline is the target, and the code follows it.

1. Name the area and the file that owns its rule.
2. Write the rule in that file. Write a number, a name, or a check.
3. Add a new document to the map in `README.md`.
4. Write the test that fails. See `[[guidelines/structure/tests]]`.
5. Add the type in `src/types/` or beside its module. See
   `[[guidelines/structure/types]]`.
6. Add the util module. See `[[guidelines/structure/utils]]`.
7. Add the component, then the route.
8. Record the route in `[[guidelines/structure/routes]]`.
9. Run the checks.

The order is not a style. A type comes before a module, a module before a
component, and a component before a route. A util module never imports a
component or a route. See `[[guidelines/stack/boundaries]]`.

## A new receiver

A receiver is the common change in this project. The order is fixed.

1. Add the identifier to the receiver and sender tables.
2. Add `src/utils/receivers/<name>/types/`.
3. Add `src/utils/receivers/<name>/constants.ts`.
4. Add `src/utils/receivers/<name>/api/`.
5. Add `recevier-server.ts` and `recevier-client.ts`.
6. Add the config build and parse step in `src/utils/config/`.
7. Add the section and the form in `src/components/`.
8. Add the rule to `[[guidelines/structure/utils]]`.

## A fix

1. Write the test that shows the defect.
2. Run it, and read the failure. It must fail before the fix.
3. Find the cause in the layer that owns the rule.
4. Fix the cause.
5. Run the test again.
6. Run the checks for the files you touched.

- Do not weaken an assertion, catch an error, or suppress a rule to make a
  change pass.
- Do not fix a second defect in the same change.
- Do not add a rule that no guideline file lists.
- A defect in a library needs `@ts-expect-error` with a reason on the same line.
- A defect that a check cannot see gets a meta test in `tests/meta/`.

## What to run

Run the small command before the full one. The full list is in
`[[guidelines/rules/checks]]`.

1. Format the files you touched: `npx prettier --write <files>`.
2. Lint them: `npx eslint <files>`.
3. Type check the project: `npm run build.types`.
4. Run the spec that covers the change: `npx vitest run <spec>`.
5. Check the tree: `npm run test:meta`.
6. Run the gate: `npm run fmt.check; npm run lint; npm run test`.

- Run every command from the project root.
- Do not pipe a check into `head` or `tail`. The pipe hides the exit status.
- Keep the status when you need it: `npm run lint; echo $?`.
- Run one spec, not the full suite, while you work.
- Do not re-run a check on a file that the last edit did not touch.

## In the same change

| You change      | You update                            |
| --------------- | ------------------------------------- |
| A guideline doc | The map and the owners in `README.md` |
| A dependency    | `[[guidelines/stack/libraries]]`      |
| A route         | `[[guidelines/structure/routes]]`     |
| A folder        | `[[guidelines/structure/folders]]`    |
| A receiver      | `[[guidelines/structure/utils]]`      |
| A split         | The guideline that owns the limit     |

- A rule and its document change in one review. See `[[guidelines/README]]`.
- Do not raise a limit. A file at its limit is split before it grows.
- Do not add a document without a row in the map.

## Before you ask for review

A change is ready when all statements are true.

- The change has one purpose.
- `npm run fmt.check`, `npm run lint`, and `npm run test` pass.
- No file that the change touches is above its size limit.
- The change adds no `debugger` and no commented-out code.
- The description says why the change exists, not what it contains.

## When a check fails

- Fix the cause. Do not lower the rule to make the change pass.
- A false positive is a defect in the check. Fix the meta test in the same
  change.
- A rule that no code can meet yet needs a fix. It is not a reason to remove
  the rule.

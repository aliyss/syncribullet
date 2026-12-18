# Guidelines

These documents rule the `syncribullet` application. They describe the system as
it must be, not as it is today. The code follows these documents. When the code
and a document disagree, the code is wrong. When a document cannot be met,
change the document in the same review.

## Read order

Read in this order: `rules/`, `stack/`, `structure/`.

## Document rules

- One file has one topic.
- A file has 60 lines as the target and 120 lines as the split trigger.
- A file starts with one title and one purpose sentence.
- A folder holds one topic group.
- A file name uses kebab case. See `[[guidelines/structure/naming]]`.
- A link names the path and the file, with no extension.
- Write in the house STE style. See `[[guidelines/rules/ste100]]`.
- Put a rule in one file only. Link to it from the other files.
- Add a new file to the map in the same change.

## Rule owners

One file writes each rule. A change updates the owner in the same review.

| Area                    | Owner file                  | Change that must update it            |
| ----------------------- | --------------------------- | ------------------------------------- |
| File size and split     | `rules/one-file-one-job`    | A new kind of file, or a split        |
| Document language       | `rules/ste100`              | A new term, or a new sentence kind    |
| TypeScript and imports  | `rules/code-style`          | A new language rule                   |
| Checks and budget       | `rules/checks`              | A new command or metric               |
| The order of a change   | `rules/workflow`            | A new step or a new required command  |
| Runtime and environment | `stack/runtime`             | A new environment value or build step |
| Dependencies            | `stack/libraries`           | A new library                         |
| Import boundaries       | `stack/boundaries`          | A new layer or allowed import         |
| Folder tree             | `structure/folders`         | A new folder                          |
| URL surface             | `structure/routes`          | A new route or endpoint               |
| Utility modules         | `structure/utils`           | A new module group                    |
| File shape              | `structure/file-shape`      | A new block, or a new order in a file |
| Functions               | `structure/functions`       | A new function kind or body rule      |
| Types                   | `structure/types`           | A new domain group or type rule       |
| Components              | `structure/components`      | A new feature folder or primitive     |
| Names                   | `structure/naming`          | A new kind of name                    |
| Names by folder         | `structure/names-by-folder` | A new folder or a new file kind       |
| Tests                   | `structure/tests`           | A new test group or fixture rule      |

## Map

| File                        | Topic                                           |
| --------------------------- | ----------------------------------------------- |
| `rules/one-file-one-job`    | One responsibility per file and the size limits |
| `rules/ste100`              | How to write documentation                      |
| `rules/code-style`          | TypeScript, imports, and comments               |
| `rules/checks`              | Commands and the definition of done             |
| `rules/workflow`            | The order of a feature and a fix                |
| `stack/runtime`             | Qwik, Express, Node, and the build              |
| `stack/libraries`           | Each dependency and its job                     |
| `stack/boundaries`          | Route, component, and utility boundary          |
| `structure/folders`         | Source tree and folder owners                   |
| `structure/routes`          | Route files and endpoints                       |
| `structure/utils`           | Sender, receiver, and helper modules            |
| `structure/file-shape`      | The block order inside a file                   |
| `structure/functions`       | Function signatures, bodies, and handlers       |
| `structure/types`           | Domain types and where they live                |
| `structure/components`      | Sections, forms, and shared parts               |
| `structure/naming`          | File, symbol, and route names                   |
| `structure/names-by-folder` | The file name inside each folder                |
| `structure/tests`           | The meta tests and their fixtures               |

## A new rule

1. Name the one area that owns the rule.
2. Write the rule in that file. Write a number, a name, or a check.
3. Link the file from `README.md` and from each file that needs the rule.
4. Add the check to `tests/meta/` when a machine can read it.
5. Remove the sentence from any other file that restates it.

A rule with no number, no name, and no check is advice. Do not add advice.

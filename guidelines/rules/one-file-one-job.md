# One File, One Job

One file has one responsibility. One function has one reason to change. This
rule is strict. A file that does two jobs must be split.

## How to test a file

Ask these questions. If one answer is "yes", the file has two jobs.

- Does the file name need "and"?
- Does the file have two groups of imports that do not meet?
- Does one change touch two unrelated parts of the file?
- Does the file need two paragraphs to describe its purpose?
- Does the file have one export for the screen and one for the data?

A family of one-kind parts can share one file. Every part must have the same
shape and the same reason to change. An icon file and a catalog-type file are
families. A settings file is not.

## Size limits

| Kind             | Target | Split at |
| ---------------- | ------ | -------- |
| Component `.tsx` | 180    | 280      |
| Route module     | 120    | 220      |
| Util module      | 120    | 200      |
| Type declaration | 120    | 200      |
| Test file        | 300    | 400      |
| Guideline file   | 60     | 120      |

A file above the target needs a reason in review. A file at the split limit must
not grow. A change that adds a new job to a file at the split limit splits the
file first. Do not split a file only to reach a number. Split it along a
responsibility.

A line counts when it carries code. A blank line and a line that is only a
comment are free, so a file may explain itself as much as the next reader needs
without spending its limit on prose.

`tests/meta/size.spec.ts` enforces these limits.

## Folders

Eight files is a folder's limit. A folder that reaches a ninth groups its files
into subfolders first, by the job they do, not by the order they were written.
`tests/meta/structure.spec.ts` counts every folder under `src`.

A folder's own index file counts. A subfolder is free, so the answer to a ninth
file is a named group inside the folder, not a longer folder.

## How to split

Split by reason to change, not by size.

1. Name the two jobs in one sentence each.
2. Move the smaller job to a new file with a name from the domain.
3. Keep the public export in the first file only when the caller wants one
   entry.
4. Move the types that only the new file uses.
5. Run the checks.

Do not create a `utils` file. Do not create a barrel file. Do not create a
`types.ts` that holds every type of a folder.

## Split targets

A split of these areas produces these files.

| Area           | Target files                                                                |
| -------------- | --------------------------------------------------------------------------- |
| A receiver     | `recevier-server.ts`, `recevier-client.ts`, `constants.ts`, `api/`, `meta/` |
| Receiver reads | One file per read: `current-user.ts`, `sync.ts`, `meta-object.ts`           |
| Receiver types | `types/auth.ts`, `types/manifest.ts`, `types/user-settings.ts`              |
| An importer    | `importer-client.ts`, `constants.ts`, and a shared `importer.ts`            |
| A form section | One file per step, with the parent as the dispatcher                        |
| String helpers | `bitfield.ts`, `compression.ts`, `encryption.ts`                            |

## A good split

A file that passes the rule has these traits.

- One exported concept, or one small family of the same concept.
- A name that says the job without a second noun.
- Imports that belong to one layer.
- A reader can hold it in one screen.

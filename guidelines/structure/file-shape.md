# File Shape

Every module has the same block order. A reader finds a block in the same place
in every file. The order applies to a module, a component, a route, and a test.

## Block order

| Step | Block              | Contents                                           |
| ---- | ------------------ | -------------------------------------------------- |
| 1    | File comment       | One sentence, only when the file needs a reason    |
| 2    | Imports            | Four groups. See `[[guidelines/rules/code-style]]` |
| 3    | Shared types       | A type that two or more values use                 |
| 4    | Constants          | `const` values: limits, patterns, class strings    |
| 5    | Module state       | `let` or a cache. One block, one owner             |
| 6    | Local functions    | A helper that no other module uses                 |
| 7    | Exported values    | A function, then a component, in call order        |
| 8    | Type of one export | Directly above the value that uses it              |

- Do not put a `let` inside a component body when a signal holds the value.
- A type that one export uses sits above that export. A type that two exports
  use sits in step 3.
- `tests/meta/file-shape.spec.ts` reads steps 2, 4, 6, and 8.

## Constants

- Use `UPPER_SNAKE` for a limit, a pattern, or a table: `SLUG_LIMIT`,
  `DEFAULT_RECEIVER`.
- Use `UPPER_SNAKE` for a class string: `const CARD = '...'`.
- Build a class string from Tailwind utilities only.
- Give a number a name before the first use. Do not repeat a literal.
- Put the unit in the name of a value that measures: `timeoutMs`, `pageSize`.
- Do not export a constant that only this module reads.

## Module state

A module can hold one cache with a cap. `src/utils/axios/cache.ts` owns the HTTP
cache. Do not hold a request, a token, or a config string at module scope.

## Local functions

- Declare a helper before the export that calls it.
- Keep a helper pure when you can.
- Move a helper to `src/utils/` when a second module needs it.

## A module example

```ts
/** Longest identifier that a receiver accepts. */
export const ID_LIMIT = 40;

const ID_PATTERN = /^[a-z0-9-]+$/;

/** Whether a value is a receiver identifier. */
export function isReceiver(value: string): boolean {
  return ID_PATTERN.test(value) && value.length <= ID_LIMIT;
}
```

## A component example

```tsx
import { component$ } from '@builder.io/qwik';

import { Subtitle } from '~/components/titles/subtitle';

type CardProps = {
  title: string;
};

export default component$<CardProps>(({ title }) => {
  return (
    <article class="rounded-lg border p-3">
      <Subtitle>{title}</Subtitle>
    </article>
  );
});
```

## Order inside a component

1. The props destructure in the signature.
2. Signals, in the order the screen reads them: data, then selection, then a
   transient flag.
3. Computed values.
4. Handlers, in the order the markup uses them.
5. A browser task. Place it last. See
   `[[guidelines/structure/functions]]`.
6. One return with the markup.

Rules:

- Do not nest a component inside a component. Give it its own file.
- Do not put a data read in the component. Take the data as a prop. See
  `[[guidelines/structure/components]]`.
- A component file exports one component. Use a default export, or a named
  export when a second file imports it by name.
- The file name matches the export in kebab case. See
  `[[guidelines/structure/naming]]`.

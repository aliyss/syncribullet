# Functions

One function does one job. The body reads top to bottom, guards first, result
last.

## Signature

- Use one line when it fits in 80 columns and the function takes three
  parameters or fewer.
- Take one object input above three parameters.
- Name the input type with an `Input` suffix. See
  `[[guidelines/structure/naming]]`.
- Declare the return type when the function is exported. The meta test reads
  this rule.
- Use `export function` for a named function. Use an arrow function for a
  callback only.
- Do not use a default parameter for a value that the caller must choose.
- Do not use a boolean parameter when a named option is clearer.

```ts
export function buildConfigPath(input: ConfigPathInput): string {
  // ...
}
```

## Body order

1. Guard: return early on a missing or invalid value.
2. Read: take the values the work needs.
3. Work: one loop, one branch tree, or one call.
4. Return: one shape.

Rules:

- Do not mix a guard, a read, and a write in one step.
- Do not nest more than three levels. Return early instead.
- Keep a function below 40 lines when it branches.
- Use one `return` shape. Do not return `undefined` on one path and a value on
  another.
- Do not use a nested ternary. Use an `if` block or a lookup table.
- Do not mutate an input. Return a new value.
- Do not put a `try` block around code that cannot throw a known error.

## Async

- Use `async` and `await`. Do not chain `.then`.
- Await one call at a time, unless the calls have no order. Then use
  `Promise.all`.
- Do not start a promise that nobody awaits.
- Put a timeout on a network call. `src/utils/axios/` owns the client.
- Do not catch an expected failure. Return a result value.

## Pure and impure

A pure function reads only its parameters. A mapper is always pure.

- Pass the clock as a parameter when the result depends on time.
- Pass the locale as a parameter when the result depends on language.
- Pass the random source as a parameter when the result uses one.
- Do not read `process.env` in a function. Take the value as an input.
- Do not read a global in a rule. Take the value as an input.

## Named shapes

| Kind     | Job                              | Example                  |
| -------- | -------------------------------- | ------------------------ |
| `is*`    | Narrow a value to a type         | `isReceiver(value)`      |
| `to*`    | Map one shape to another, pure   | `toManifestItem(row)`    |
| `build*` | Compose a value from parts       | `buildConfig(input)`     |
| `parse*` | Read text and reject a bad value | `parseCatalogParams(id)` |
| `get*`   | Read one record                  | `getUser(token)`         |
| `list*`  | Read a page or a list            | `listLibrary(token)`     |

Do not put two verbs in a name: `getAndMapEntry` is two functions.

## A component handler

- Name a local handler with `handle` and the action: `handleSubmit`.
- Name a prop handler with `on` and a `$` suffix: `onSave$`.
- A handler receives the event or the value it needs. It does not read a store
  that it does not own.
- A handler returns `void`, or a promise of `void`. It does not return data to
  the markup.
- A handler that writes calls one `server$` function, then updates the view
  state.

## Browser-only work

`useVisibleTask$` is the last step in a component. Use it only for a browser
API that has no declarative form: a measure, a listener, or a worker start.

- Do not use it to read data. Use a loader.
- Do not use it to derive a value. Use `useComputed$`.
- Use `useTask$` when the work follows a signal and the server can repeat it.
- Put a cleanup function at the end of the task for every listener and loop.
- Add the narrowest dependency array that is correct.

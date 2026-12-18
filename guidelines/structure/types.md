# Types

A type lives beside the module that owns it. `src/types/` holds the ambient
declarations that a package cannot provide.

## Where a type lives

| Situation                         | Place                               |
| --------------------------------- | ----------------------------------- |
| One module uses the type          | The module file                     |
| One receiver uses the type        | `src/utils/receivers/<name>/types/` |
| One shared contract uses the type | `src/utils/receiver/types/`         |
| Two or more modules use the type  | `src/utils/<area>/types/`           |
| A package has no types            | `src/types/<package>.d.ts`          |

`src/types/` holds two files.

| File                            | Holds                          |
| ------------------------------- | ------------------------------ |
| `node-fpe.d.ts`                 | Types for `node-fpe`           |
| `stremio-watched-bitfield.d.ts` | Stremio watched bitfield types |

## Files

- One file holds one type group.
- Use kebab case for the file name.
- Name the group after the domain idea: `catalog-status.ts`, not `status.ts`.
- Do not put a value in a file under `src/types/`. A `.d.ts` file declares only.

## Rules

- Use a plain type or an interface. Do not use a class.
- Use a serializable value at a boundary. A date is an ISO string, not a `Date`.
- Do not hold a `Map`, a `Set`, a function, a `File`, or a DOM node in a wire
  type.
- Use `readonly` for a field that the writer cannot change.
- Use `?` for a field that may be absent. Use `null` only when the service sends
  null.
- Use a discriminated union with a `kind` field for a value with variants.
- Do not use an index signature. Do not use `Record<string, unknown>` as a
  domain type.
- Do not export a token, a storage key, or a signed URL field.
- Do not cast a wire value to a domain type. Map it.

## A shared contract

`src/utils/receiver/types/` and `src/utils/sender/types/` hold the contract that
every service follows.

- A contract type names the capability, not the service: `AllReceivers`.
- A service type extends the contract through a union, not through a copy.
- Add a new receiver to the union in the same change as its folder.

## A wire type

A wire type describes a response. It has the field names of the service.

- Name the file after the resource: `library-entry.ts`.
- Keep the service spelling, including a field that the service spells wrong.
- Map the wire type to a domain type in the module that reads it.
- Do not pass a wire type to a component. Map it first. See
  `[[guidelines/stack/boundaries]]`.

## Shape

```ts
export type CatalogStatus = 'active' | 'inactive';

export type CatalogType = {
  readonly id: string;
  readonly status: CatalogStatus;
  readonly title: string;
};

export type CatalogEntry =
  | { kind: 'movie'; item: CatalogType }
  | { kind: 'series'; item: CatalogType; episodeCount: number };
```

- Name the union after the domain idea, not after the check: `CatalogStatus`,
  not `CatalogStatusType`.
- Put the shared fields first, then the fields of one variant.
- Do not repeat a field in every variant of a union. Move it to the base type.

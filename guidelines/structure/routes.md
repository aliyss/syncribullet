# Routes

`src/routes/` owns the URL surface. Qwik City maps a folder to a path segment.
`vite.config.ts` sets `trailingSlash: false`.

## Pages

| Path                       | File                                  | Job                          |
| -------------------------- | ------------------------------------- | ---------------------------- |
| `/`                        | `routes/index.tsx`                    | Join the addon               |
| `/configure/`              | `routes/configure/index.tsx`          | Configure from scratch       |
| `/[config]/`               | `routes/[config]/index.tsx`           | Configure an existing config |
| `/[config]/configure/`     | `routes/[config]/configure/index.tsx` | Update an existing config    |
| `/manifest.json/`          | `routes/manifest.json/index.tsx`      | The addon manifest           |
| `/[config]/manifest.json/` | Not a page                            | A config serves the manifest |
| any miss                   | `routes/[config]/[...all]/index.tsx`  | Addon fallback               |

`routes/layout.tsx` owns the shell and the cache header. `routes/service-worker.ts`
is the Qwik City worker hook. The `player`, `library`, and `subtitles` routes
set `no-store` because each request can write to a receiver.

## Addon endpoints

A Stremio client calls these paths. The first segment is the encrypted config.

| Path                                 | File                                         | Job              |
| ------------------------------------ | -------------------------------------------- | ---------------- |
| `/[config]/manifest.json/`           | `manifest.json/index.tsx` with the config    | Manifest         |
| `/[config]/catalog/[...catchall]/`   | `catalog/[...catchall]/index.tsx`            | Catalog page     |
| `/[config]/meta/[...catchall]/`      | `meta/[...catchall]/index.tsx`               | Meta detail      |
| `/[config]/stream/[...catchall]/`    | `stream/[...catchall]/index.tsx`             | Stream list      |
| `/[config]/subtitles/[...catchall]/` | `subtitles/[...catchall]/index.tsx`          | Subtitle list    |
| `/[config]/player/[...catchall]/`    | `player/[...catchall]/index.tsx`             | Player events    |
| `/[config]/library/[...catchall]/`   | `library/[...catchall]/index.tsx`            | Library events   |
| `/addon-routing/meta/[...catchall]/` | `addon-routing/meta/[...catchall]/index.tsx` | Legacy meta path |

## OAuth callbacks

| Path              | File                      | Job             |
| ----------------- | ------------------------- | --------------- |
| `/oauth/anilist/` | `oauth/anilist/index.tsx` | AniList sign-in |
| `/oauth/kitsu/`   | `oauth/kitsu/index.tsx`   | Kitsu sign-in   |
| `/oauth/simkl/`   | `oauth/simkl/index.tsx`   | Simkl sign-in   |
| `/oauth/tvtime/`  | `oauth/tvtime/index.tsx`  | TV Time sign-in |

## Status codes

| Code  | Use                                          |
| ----- | -------------------------------------------- |
| `200` | A served page or a served JSON body          |
| `302` | A redirect after an OAuth callback           |
| `400` | An unreadable config, id, or query parameter |
| `404` | A missing record, or an unknown page         |
| `500` | An unexpected failure                        |

## Rules

- A page file declares its loader, then renders one page component.
- A page file does not hold a reusable card, field, or control.
- Use `routeLoader$` for a first read. Use `server$` for a write.
- Decrypt the `[config]` segment once, in the route, and pass the value down.
- Reject an unreadable parameter with a `400`. Do not fall back to a default.
- Do not call `fetch` in a route component.
- Do not put a sender or receiver rule in a route.
- Keep a route module within the limit in
  `[[guidelines/rules/one-file-one-job]]`.
- A new page adds a row to the table above in the same change.
- A route imports `src/components/` and `src/utils/` only. See
  `[[guidelines/stack/boundaries]]`.

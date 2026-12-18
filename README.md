# syncribullet (v2)
syncribullet is a Stremio Addon that synchronizes your watchlist with other services.

> [!NOTE]
> - (2026.12.18) Added Library Sync across all connected services, including Stremio as a writable target.<br />
>       - Compare, sync, and re-check connected libraries from one table.
>       - Choose the conflict lead: source, newest update, or highest progress.
>       - Filter rows by All, Changes, In sync, or Can't sync.
> - (2025.05.24) Added import sync for Simkl!<br />
>       - No clean error handling yet, open up a PR to help out.<br />
>       - Also delete cache if you want to rerun it from scratch.<br />
>       - I did the most I could, for any issues please open up an issue.<br />
>       - A mess up in an existing watchlist may be still possible. Read everything carefully before running it.
> - (2025.05.03) Added support for reconfiguring the addon.
> - (2025.03.09) Added support for TVTime! (awful API btw)
> - (2025.03.06) Added support for Kitsu! (also helps with NSFW content)


## Table of Contents
- [Info](#info)
    - [Goal](#goal)
    - [WARNING](#warning)
- [ToDo](#todo)
    - [Dynamic Sync](#dynamic-sync)
    - [Import Sync](#import-sync)
    - [Advanced Sync](#advanced-sync)
    - [Two-Way Sync](#two-way-sync)
    - [Catalogs](#catalogs)
- [Use the Addon](#use-the-addon)
    - [Hosted](#hosted)
    - [Docker](#docker)
- [Modify and Build yourself](#modify-and-build-yourself)
    - [Build](#build)
    - [Start](#start)
    - [Develop](#develop)
- [Known Issues](#known-issues)
- [What else?](#what-else)
    - [Naming](#naming)
    - [Pull Requests](#pull-requests)
    - [Stars](#stars)
    - [Contact](#contact)
- [Support](#support)
    - [Special Thanks](#special-thanks)


## Info
Currently the addon synchronizes with following services:
- Anilist
- Kitsu
- MDBList (implemented by @cgarst)
- Simkl
- Stremio (writable sync target)
- TVTime

I plan on adding the following in the very near future:
- MyAnimelist
- Trakt

### Goal
I want to implement a two way sync over multiple services with Stremio acting as the _Sender_ and the watchlists acting as the _Receivers_.


### WARNING
> [!WARNING]
> I have tested this as good as possible. Everything published here is currently good to go and shouldn't mess up your library.
> That said if anything does happen... I can't guarantee anything. Open up an Issue and I may be able to help out.

## ToDo

### Dynamic Sync
Dynamic Sync is when an item in the _Senders_ is updated, that it get's reflected on the _Receivers_.

- [X] Dynamic Sync from Stremio to Anilist
- [X] Dynamic Sync from Stremio to Kitsu
- [X] Dynamic Sync from Stremio to MDBList
- [ ] Dynamic Sync from Stremio to MyAnimelist
- [X] Dynamic Sync from Stremio to Simkl
- [ ] Dynamic Sync from Stremio to Trakt (Already native Support use that)
- [X] Dynamic Sync from Stremio to TVTime
- [X] Write missing items and updates to Stremio

### Import Sync
Import Sync is theoretically a one-time action where the whole library get's synchronised from the _Senders_ to the _Receivers_ and vice-versa. But the plan is, that this can be run multiple times without wierd issues.

- [ ] Import Sync from Stremio to Anilist
- [ ] Import Sync from Stremio to Kitsu
- [ ] Import Sync from Stremio to MDBList
- [ ] Import Sync from Stremio to MyAnimelist
- [x] Import Sync from Stremio to Simkl
- [ ] Import Sync from Stremio to Trakt (Alternative until tested: [trakt-stremio-import](https://github.com/aliyss/trakt-stremio-import))
- [ ] Import Sync from Stremio to TVTime

### Library Sync
Library Sync compares all connected services together. It shows the merged library in one table and writes missing items and supported updates to every service.

- Compare an item across all connected services at once.
- Write missing items, statuses, and progress updates to supported services.
- Use Stremio as a sync target with a Stremio auth key.
- Choose the conflict lead:
    - `source`: use the selected service as the lead.
    - `updated`: use the item with the newest update time.
    - `progress`: use the item with the highest progress.
- Filter the table by All, Changes, In sync, or Can't sync. The default filter is Changes.
- Unsupported items show `Can't sync` and stay out of sync counts and runs.
- Stremio-only rows with the same title merge into the matching row for display and comparison.
- The sync progress bar shows the sync log.
- Stremio wins over other services only when another service does not have the item.

### Advanced Sync
Advanced Sync shares data between the _Receivers_, validates it, and keeps supported services in sync.

- [X] Sync between AniList, Kitsu, MDBList, Simkl, and Stremio
- [ ] Sync TVTime library changes (add, remove, and unwatch)

### Two-Way Sync
Library Sync now compares supported libraries in both directions and converges changes after you run Compare and Sync again. Some service-specific actions remain unsupported and are marked `Can't sync` in the table.

### Catalogs
Stremio Catalog Support, self explanatory if you are using stremio.

- [X] Anilist
- [X] Kitsu
- [X] MDBList
- [ ] MyAnimelist
- [X] Simkl
- [ ] Trakt
- [X] TVTime

## Use the Addon

### Hosted

- Hosted by Stremio: [Click here!](https://56bca7d190fc-syncribullet.baby-beamup.club/)
    - Catalog updates are limited to every 4hrs

### Docker

Either get the image from [docker](https://hub.docker.com/r/aliyss/syncribullet). Or clone this repo.
```bash
# From Docker Hub
docker pull aliyss/syncribullet:latest

# From GitHub
git clone https://github.com/aliyss/syncribullet.git
docker build --build-arg PRIVATE_ENCRYPTION_KEY=runtime -t aliyss/syncribullet -f Dockerfile.local .
```

Afterwards run the image, by replacing s0m3runt1m3k3y with your own encryption key. Make sure your encryption key only contains alphanumeric characters and numbers (`^[a-zA-Z0-9]$`): 
```bash
docker run --rm -it -p 3000:3000 -e PRIVATE_ENCRYPTION_KEY=s0m3runt1m3k3y aliyss/syncribullet
```

## Modify and Build yourself

### Build

```bash
npm install
npm run build
```

### Start
Start the program. Then open the browser at the url mentioned, if this doesn't already happen automatically.

```bash
npm run start:local
```

### Develop
Instead of _Start_. Use the following. This will allow you to see the changes live.

```bash
npm run start:dev
```

Run the project checks with:

```bash
npm run build.types
npm run test:meta
```

## Known Issues
- Authtokens are not updated if they expire. I'm working on that.

## What else?

### Naming
I chose the name syncribullet, because I want to blend all of the tracking websites together in a synchronised mix. There's not much more to it.

### Pull Requests
Feel free to open pull requests if you think there can be improvements made. I will add an eslint check asap.

### Stars
A star would be kind, but honestly I use GitHub stars more as bookmarks. So instead bookmark it.

### Contact
- [Stremio Addons Discord Server](https://discord.gg/zNRf6YF)
- [Simkl Discord Server](https://discord.com/invite/u89XfYn)
- [AniList Discord Server](https://discord.com/invite/TF428cr)
- [Aliyss' Discord Server (Mine ^^)](https://discord.com/invite/zAypMTH)

## Support
If you like what I do consider buying me a coffee ;)

[Paypal (preferred)](https://www.paypal.me/aliyssnow)
[Buy Me A Coffee](https://www.buymeacoffee.com/aliyss)

### Special Thanks
- [haumarco](https://github.com/haumarco) for saving an extra character when compressing the user settings.
- [Anilist Wrapper](https://github.com/Api-Wrappers/anilist-wrapper/) for providing the initial code for the Anilist API, which I shamelessly copied and modified.

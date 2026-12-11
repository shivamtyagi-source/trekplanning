# Trek Fieldbook v2

A mobile web companion for preparing for and walking the Goechala trek (Bikat Adventures, 25 Dec 2026 – 3 Jan 2027).

- Static site. No build step, framework, analytics, third-party scripts or web fonts.
- Works offline after the first visit and can be installed to the home screen.
- Everything is stored in the browser's `localStorage` under `trek-fieldbook-v2`. Nothing personal leaves the device unless someone exports it.
- It ships with zero profiles. On first run a 3-step onboarding asks for a display name, a role and the person's decisions.

## Files

```
index.html             App shell (header, bottom tabs, dialogs)
styles.css             Mobile layout, light theme plus optional dark theme, print styles
app.js                 Router, state, screens, migration, service-worker registration
data/roles.js          Roles (Experienced, First-time). Add more here.
data/trek.js           Dates, prep plan, day-by-day guidance, confirmations, morning check, symptoms, sources
data/gear.js           Gear list with Decathlon links and bag rules
manifest.webmanifest   Install metadata
sw.js                  Service worker (cache-first) with CACHE_VERSION
icons/                 192 px, 512 px and 512 px maskable PNG icons
```

## Run locally

Opening `index.html` straight from disk works, but offline caching and installing need a server:

```sh
cd trek-fieldbook
python3 -m http.server 8080
# open http://localhost:8080 on your laptop, or on your phone via your laptop's IP on the same Wi-Fi
```

**Test any date.** Add `?date=YYYY-MM-DD` before the `#` to pretend it is another day:

- `http://localhost:8080/?date=2026-12-31#/today` shows trek mode on Day 7.
- `?date=2027-01-05` shows post-trek mode.

Without it, the app uses the phone's real date. The modes are:

| Mode | Dates |
|---|---|
| Prep | until 24 Dec |
| Trek | 25 Dec – 3 Jan |
| Post-trek | after 3 Jan |

## Host it publicly

Upload the whole folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel). Two requirements:

- **HTTPS:** the service worker and install prompt need it. localhost is exempt.
- **Paths:** the files use relative paths, so a sub-folder such as `username.github.io/trek-fieldbook/` works.

## Edit the content

- **Prep sessions:**
  - Edit `TF_TREK.prep` in `data/trek.js`.
  - Each role has `text`, plus `min` and `max` minutes if the session is timed. `{dur}` in the text is replaced with a length based on the person's fitness baseline: Low = `min`, Moderate = the middle, High = `max`.
  - A session never goes past `max`, so the taper always holds.
- **Trek days:**
  - Edit `TF_TREK.days`. Each day has the shared fields `focus`, `carry`, `avoid` and `buddyCheck`, plus role-specific text in `guidance` (`experienced` / `firstTime`).
  - Day 6 has an `evening` checklist: `go` is shown for *Attempt* and *As far as my body allows*, `stay` for *Stay at camp*.
  - Day 7 has a `briefing` for each Viewpoint 1 plan.
- **Unconfirmed altitudes:** set `alt.m: null` and `alt.confirm: true` to show a "to confirm" marker. Sachen uses this because Bikat's page lists two values.
- **Gear:**
  - Edit `data/gear.js`. `bag` sets where an item is grouped:

    | `bag` value | Offload | Carry own rucksack |
    |---|---|---|
    | `day` | Daypack | Within reach |
    | `wear` | Worn or in hand | Worn or in hand |
    | `camp` | Offloaded bag | Rucksack |
    | `hotel` | Left at Yuksom hotel | Left at Yuksom hotel |
    | `confirm` | Confirm with Bikat | Confirm with Bikat |

  - `test: 'fit' | 'test' | null` controls the Fit-tested / Tested tick.
  - `womenUrl` / `menUrl` override `url` based on the shopping-fit decision.
  - Keep `id`s stable: backups and the v1 migration rely on them. Don't add prices.
- **Operator confirmations, morning check, symptoms, sources:** all in `data/trek.js`.

## Add a role

1. In `data/roles.js`, add an entry with `id`, `label`, `short`, `tone` (`'brief'` hides the "why" lines, `'explain'` shows them), `summary`, `goal` and `defaults`.
2. Add its id to `TF_ROLE_ORDER`.
3. Give it content in one of two ways:
   - add a matching key to every `guidance` and `tasks` object in `data/trek.js`, or
   - set `contentKey: 'firstTime'` (or `'experienced'`) on the role to reuse an existing column.

   Missing keys fall back to `firstTime`.

"Custom" isn't a role entry: a custom profile copies an existing role and lets the person write their own goal line.

## Add another trek

Copy `data/trek.js`, change `start`, `end`, `prep` dates, `days` and the rest, and load the new file in `index.html` (and list it in `sw.js` `ASSETS`). Also adjust `data/gear.js` if the kit differs.

Each trek should be its own deployment (its own folder or site). All treks use the same localStorage key, so two treks hosted on the same origin would share their data.

## Release an update

1. Edit the files.
2. In `sw.js`, bump `CACHE_VERSION` (for example `'2.0.0'` → `'2.0.1'`). If you added files, add them to `ASSETS`.
3. Deploy.

Phones that already have the site show an **Update available · Reload** toast. Tapping Reload switches to the new version, and the old cache is deleted.

## Data, backups and privacy

- **Export backup:** downloads every profile, checklist and log as JSON. Private notes (medicines, diet) are left out unless "Include private notes" is ticked.
- **Import backup:** replaces all data on the device. It accepts v2 backups and Fieldbook v1 backup files.
- **Automatic v1 migration:** on first load, if `goechala-fieldbook-v1` exists in the same browser and no v2 data does, v1 is imported once. The v1 data is left untouched. Pack statuses map like this:

  | v1 status | v2 |
  |---|---|
  | check | no status |
  | have | Have |
  | packed | Have, with Packed ticked |
  | buy | Buy |
  | borrow | Borrow |
  | skip | Not needed |
  | confirm | no status |

  Other v1 fields:
  - Energy ("3 · Okay") becomes 3.
  - Appetite maps to the 1–5 scale; "Nausea / vomiting" also adds the Nausea symptom.
  - v1 gear notes move into private notes.
- **Share my status:** creates a read-only `TF2.` code with name, role and three status dots. It never includes symptoms, notes or check-in details. A buddy pastes it under More → Backup and sharing to see your dots on their phone.
- **Operator confirmations and contacts** are shared by everyone on the device and included in backups.

## Safety

The altitude check and check-in symptoms support communication. They never diagnose anyone or clear anyone to continue.

- **Amber symptoms** show an inline card: tell the trek leader, don't go higher.
- **Red symptoms** open a full-screen card: "Stop. Tell your trek leader now. Do not go higher."

Wording follows v1 and the CDC Yellow Book 2026. The trek leader's decisions always come first.

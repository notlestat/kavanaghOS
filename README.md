# kavanaghOS

A personal operating system in the browser. It works like an old Macintosh, with a menu bar, desktop icons, and windows you can drag, resize, zoom and close. It is set like a Japanese archive catalogue: warm paper, black ink, hairline rules, small type, and a Japanese name under every title. One red marks the logo, the issue number, the bonfire and the Darkroom's grease pencil.

Version 0.2 ships these apps:

- **Start Here** opens on the first visit and explains the OS in five steps. Reopen it from **Help > Start Here**.
- **Control Panel** changes the desktop pattern, opens icons with one click instead of two, and turns the open animation off. The browser remembers these settings.
- **Finder windows** show the folders on `kavanagh HD`, with documents about the influences behind the system. **Projects** holds case studies with image plates, a looping film and a link to the live work.
- **Cinema** is a film diary in the manner of Letterboxd. **Diary** lists every logged film by month with its rating, rewatch and review marks. **Gold** lists the member's first Letterboxd list. Each film page shows the poster in greyscale, the rating, the watch date and the review. The footer counts the films and draws the ratings as a bar chart.
- **Darkroom** runs the webcam through three filters: Atkinson 1-bit dithering, Provoke (crushed blacks and heavy grain), and a hard flash look. Shots go on a contact sheet with hand-drawn red frame numbers. Click a frame to circle it, then save the sheet as a PNG. The **Develop** tab prints any shot as a Polaroid. Pick a film (600, SX-70 or Expired), then adjust grain, grain size, fade, warmth, vignette and exposure, and save the framed print as a PNG. Frames stay in the browser.
- **Bonfire** saves the open windows and the desktop pattern to `localStorage`. The next visit starts from that save.
- **About kavanaghOS** lists the open windows with a memory bar each.

The menu at the right end of the menu bar lists every open window, so you can bring any of them to the front.

## Run it locally

You need Node.js 20.19 or later, or 22.12 or later.

```sh
npm install
npm run dev
```

Vite prints a local URL. Open it in a browser. The startup sequence plays once per browser session. Press any key to skip it, or replay it from **Special > Restart**.

## Update the film diary

Cinema reads `src/apps/cinema/letterboxd.json`. To refresh it from a member's public Letterboxd RSS feed, run:

```sh
npm run sync:letterboxd
```

Pass a username to sync another member: `npm run sync:letterboxd -- someone`. The script needs Node.js 22.18 or later, because Node runs the TypeScript file directly. If Letterboxd refuses the request or the feed has no diary entries, the script writes nothing and the current data stays.

The feed holds the latest 50 diary entries and the first 10 films of each list. Posters load from Letterboxd's image server. If a poster fails to load, TV static fills the frame.

The browser can't read the feed directly, because Letterboxd sends no CORS headers. That is why the sync runs as a script and the JSON ships with the build.

## Fonts and colours

The OS uses two open-licence typefaces (OFL 1.1). `src/main.tsx` imports them from npm, so they ship with the build:

- Hanken Grotesk (`@fontsource/hanken-grotesk`) for Latin text, in weights 400 and 500.
- Zen Kaku Gothic New (`@fontsource/zen-kaku-gothic-new`) for Japanese, in weight 400. Any element with `lang="ja"` uses it. The font comes in about 120 slices, and the browser downloads only the slices a page needs.

The colour tokens sit at the top of `src/styles.css`. `--black` and `--white` keep their 1-bit names but hold ink (`#131517`) and paper (`#f1efea`). `--red` (`#e42b39`) is the only accent.

`taste/kavanagh-references/index.html` is the design reference these values come from. Open it in a browser to see the palette, the type scale and example pieces. Its `source.png` is third-party reference material, so git ignores it.

## Add a file or folder

Every file and folder is a node in `src/system/fs.ts`.

1. Add a node to the `nodes` array with a unique `id`, a `name`, its Japanese name as `jp`, and an `icon`.
2. Set `type` to `folder` (with `children`), `document` (with `doc`), or `link` (with a `target`). A `doc` can also take `images`, a `video` and a `link`. Put the files in `public/work/`.
3. Add the node's `id` to the `children` of the folder that holds it.

`src/system/fs.test.ts` fails if a folder lists an id that does not exist, or if a node sits in two folders.

## Add an app

1. Add the app name to the `AppName` type in `src/system/windows.ts`.
2. Add a `case` for it in `describe()` in `src/apps/registry.tsx`. The case returns the title, the Japanese title (`jp`), the icon, the size and the component to render.
3. To give it a desktop icon, add a `link` node in `src/system/fs.ts` and put its id in `desktopItems`.

## Draw an icon

Icons are 32 by 32 pixel grids in `src/ui/icons.ts`. Each row is a string: `#` is ink, `.` is paper, and a space is transparent. `toRuns()` turns the rows into SVG rectangles.

## How the code is laid out

| Path | What it does |
| --- | --- |
| `src/system/windows.ts` | Zustand store with the open windows. Each window has a target, a rect and a `z` value. The highest `z` is the focused window. |
| `src/system/fs.ts` | Files, folders and links. |
| `src/system/bonfire.ts` | Saves and loads the Bonfire rest. It drops saved windows that point at files that no longer exist. |
| `src/system/desktop.ts` | Desktop pattern, the open animation, and the restart counter. |
| `src/system/settings.ts` | Control Panel settings. They save to `localStorage` on every change. |
| `src/system/Boot.tsx` | Startup sequence. It skips the animation when the system asks for reduced motion. |
| `src/apps/registry.tsx` | Maps a window target to its title, icon, size and component. |
| `src/ui/Window.tsx` | Window frame: title bar dragging, close box, zoom box and grow box. |
| `src/ui/ScrollArea.tsx` | The scroll bar: arrow boxes, a dithered track and a square thumb. |
| `src/ui/MenuBar.tsx` | Menus with keyboard support, the open-windows menu and the clock. |
| `src/apps/Welcome.tsx` | The Start Here window. |
| `src/apps/ControlPanel.tsx` | The Control Panel window. |
| `src/apps/Document.tsx` | A document window: facts, paragraphs, image plates, video and a link. |
| `src/apps/cinema/feed.ts` | Turns a Letterboxd RSS feed into diary entries and lists. |
| `src/apps/cinema/Cinema.tsx` | The film diary: Diary and Gold lists, the film page and the ratings chart. |
| `src/apps/cinema/notes.ts` | Notes for the films in `Films`, shown beside the Letterboxd data. |
| `scripts/sync-letterboxd.ts` | Downloads the feed and writes `src/apps/cinema/letterboxd.json`. |
| `src/apps/darkroom/filters.ts` | The Darkroom filters. They work on `ImageData`, so tests run without a camera. |
| `src/apps/darkroom/instant.ts` | The Polaroid look: exposure, warmth, fade, vignette and seeded grain. The same seed gives the same grain, so a photo keeps one pattern while the sliders move. |
| `src/apps/darkroom/Polaroid.tsx` | The Develop tab: preview, film presets, sliders and the framed PNG export. |
| `src/apps/darkroom/hand.ts` | Stroke paths for the hand-drawn frame numbers and circles. The screen and the saved sheet share them. |

On screens 640 px wide or less, windows fill the screen under the menu bar.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server. |
| `npm run build` | Type-checks, then builds to `dist/`. |
| `npm run preview` | Serves the `dist/` build. |
| `npm test` | Runs the tests with Vitest. |
| `npm run typecheck` | Runs the TypeScript compiler without building. |
| `npm run sync:letterboxd` | Refreshes the Cinema data from Letterboxd. |

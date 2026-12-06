# kavanaghOS

A personal operating system in the browser. It works like an old Macintosh, with a menu bar, desktop icons, and windows you can drag, resize, zoom and close. It is set like a Swiss type magazine with Bauhaus controls: paper and ink, lowercase chrome, flat fields of colour, and a Japanese name under every title. A red circle closes a window, a blue square fills the screen, and the front window's title bar is yellow.

Version 0.2 ships these apps:

- **Start Here** opens on the first visit and explains the OS in five steps. Reopen it from **Help > Start Here**.
- **Control Panel** changes the desktop pattern, opens icons with one click instead of two, and turns the open animation off. The browser remembers these settings.
- **Finder windows** show the folders on `kavanagh HD`, with documents about the influences behind the system.
- **Cinema** plays title cards for three films over TV static.
- **Darkroom** runs the webcam through three filters: Atkinson 1-bit dithering, Provoke (crushed blacks and heavy grain), and a hard flash look. Shots go on a contact sheet with hand-drawn red frame numbers. Click a frame to circle it, then save the sheet as a PNG. Frames stay in the browser.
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

## Fonts and colours

The OS uses two open-licence typefaces (OFL 1.1). `src/main.tsx` imports them from npm, so they ship with the build:

- Hanken Grotesk (`@fontsource/hanken-grotesk`) for Latin text, in weights 400 and 500.
- Zen Kaku Gothic New (`@fontsource/zen-kaku-gothic-new`) for Japanese, in weight 400. Any element with `lang="ja"` uses it. The font comes in about 120 slices, and the browser downloads only the slices a page needs.

The colour tokens sit at the top of `src/styles.css`. `--black` and `--white` hold ink (`#131517`) and paper (`#f1efea`). Each accent has one job:

| Token | Value | Used for |
| --- | --- | --- |
| `--yellow` | `#febd09` | Selection: the front window, open menus, highlighted rows |
| `--red` | `#f0282b` | Closing a window, and the Darkroom's grease pencil |
| `--blue` | `#4686d2` | Resizing, and keyboard focus |

`--orange` and `--slate` appear only on icons.

`taste/kavanagh-references/index.html` is the earlier design reference for the type and paper. Open it in a browser to see the palette, the type scale and example pieces. Its `source.png` is third-party reference material, so git ignores it.

## Add a file or folder

Every file and folder is a node in `src/system/fs.ts`.

1. Add a node to the `nodes` array with a unique `id`, a `name`, its Japanese name as `jp`, and an `icon`.
2. Set `type` to `folder` (with `children`), `document` (with `doc`), or `link` (with a `target`).
3. Add the node's `id` to the `children` of the folder that holds it.

`src/system/fs.test.ts` fails if a folder lists an id that does not exist, or if a node sits in two folders.

## Add an app

1. Add the app name to the `AppName` type in `src/system/windows.ts`.
2. Add a `case` for it in `describe()` in `src/apps/registry.tsx`. The case returns the title, the Japanese title (`jp`), the icon, the size and the component to render.
3. To give it a desktop icon, add a `link` node in `src/system/fs.ts` and put its id in `desktopItems`.

## Draw an icon

Icons are small catalogue covers in `src/ui/CoverIcon.tsx`, drawn as SVG on a 48 by 48 grid. Each one is a 26 by 38 field of colour with one mark: a circle, square, triangle, dots or a short bar. To add one, add its name to `IconName` and its shapes to `icons`. Use the colour tokens rather than hex values, so the icons follow `src/styles.css`.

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
| `src/apps/darkroom/filters.ts` | The Darkroom filters. They work on `ImageData`, so tests run without a camera. |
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

# NoScope Valorant Crosshairs

5,067 Valorant crosshair codes from pros, streamers and the community. Build your own, try it in a 3D range and copy the code.

Live: https://valorantcrosshairs.vercel.app/

## What is in it

- **Library**: 5,067 codes with search by player, shape, size and colour
- **Builder**: change any setting and test it in a 3D range
- **Random**: new designs, never the same one twice
- **Guide**: how to import a code and pick a crosshair that stays readable

## Files

Everything the site serves is in `public/`. There is no build step.

| File | What it does |
| --- | --- |
| `index.html` | The whole page: layout, styles and logic |
| `crosshairs.json` | The library |
| `range.js` | The 3D range and the robot |
| `three.min.js` | Three.js r128 (MIT) |
| `fonts/` | Archivo and JetBrains Mono (OFL) |

Every push to `main` goes live on Vercel. After changing the script in `index.html`, update its `sha256` in `vercel.json`, or the browser will block it.

On the 1st of every month a job (`.github/workflows/library.yml`) looks for new codes, checks each one and adds the good ones. It can also be started by hand in the Actions tab.

To run it on your own computer: `npx serve public`

A fan project by NoScope. Not made or endorsed by Riot Games.

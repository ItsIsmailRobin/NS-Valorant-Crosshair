# NoScope Valorant Crosshairs

[![NoScope Valorant Crosshairs: 9,160 codes from pros, streamers and players](.github/cover.jpg)](https://valorantcrosshairs.vercel.app/)

**9,160 Valorant crosshair codes** from pros like TenZ, aspas and Demon1, from streamers, the community and our own set, with a free **Valorant crosshair generator** and a 3D range to try them in. It runs in the browser, with nothing to install and no account.

**[Open the site](https://valorantcrosshairs.vercel.app/)** · [Crosshair library](https://valorantcrosshairs.vercel.app/library) · [Crosshair generator](https://valorantcrosshairs.vercel.app/builder) · [Random crosshair](https://valorantcrosshairs.vercel.app/random) · [Guide](https://valorantcrosshairs.vercel.app/guide)

## What you can do

- **Find a crosshair**: search 9,160 codes by player, shape, size and colour, and copy any of them with one tap
- **Make your own**: set the colour, inner and outer lines, center dot and outline, and watch the code change
- **Test it in 3D**: aim at moving bots on dark, sand, snow and foliage maps, at 8, 14 or 25 metres
- **Get a random one**: new designs for the way you play, without repeats
- **Learn what works**: which colours stay visible, what each setting does and how to fix an import

## What is in the library

| | Codes |
| --- | --- |
| **NoScope set**: our own designs, in 32 colours | 7,100+ |
| **Streamers** | 1,100+ |
| **Community** | 460+ |
| **Pro players**: more than 300 names, from TenZ and aspas to Foxy9 and SkRossi | 430+ |
| **Novelty**: drawings and fun ones | 65 |

Dots, pluses, crosses, crosses with a dot, circles and layered ones. The list is checked for new codes every month, and a new code only goes in when it can be seen, does not hide the target and is not there already.

## Pro player crosshair codes

[TenZ](https://valorantcrosshairs.vercel.app/player/tenz) · [aspas](https://valorantcrosshairs.vercel.app/player/aspas) · [Demon1](https://valorantcrosshairs.vercel.app/player/demon1) · [yay](https://valorantcrosshairs.vercel.app/player/yay) · [Derke](https://valorantcrosshairs.vercel.app/player/derke) · [Chronicle](https://valorantcrosshairs.vercel.app/player/chronicle) · [Boaster](https://valorantcrosshairs.vercel.app/player/boaster) · [f0rsakeN](https://valorantcrosshairs.vercel.app/player/f0rsaken) · [ScreaM](https://valorantcrosshairs.vercel.app/player/scream) · [cNed](https://valorantcrosshairs.vercel.app/player/cned) · [Alfajer](https://valorantcrosshairs.vercel.app/player/alfajer) · [Asuna](https://valorantcrosshairs.vercel.app/player/asuna) · [s0m](https://valorantcrosshairs.vercel.app/player/s0m) · [something](https://valorantcrosshairs.vercel.app/player/something) · [ZmjjKK](https://valorantcrosshairs.vercel.app/player/zmjjkk) · [zekken](https://valorantcrosshairs.vercel.app/player/zekken)

Players switch often, so a listed code may not be the one they use today.

## How to import a crosshair code in Valorant

1. Copy the code.
2. In the game, open **Settings**, then **Crosshair**.
3. Press the import arrow next to **Crosshair Profile**.
4. Paste the code and import it.

## Files

Everything the site serves is in `public/`. There is no build step.

| File | What it does |
| --- | --- |
| `index.html` | The page itself |
| `app.js`, `app.css` | All the logic and styles |
| `library.html`, `builder.html`, `random.html`, `guide.html` | The same file with its own title, description and opening section |
| `player/` | One address per player with three or more codes, made by `tools/players.mjs` |
| `api/turn.js` | The number of the current set on the home page, one for everybody |
| `api/sync.js` | The time an early library update was last asked for |
| `404.html` | The same file again: an unknown address ends up on the home page |
| `crosshairs.json` | The library |
| `range.js` | The 3D range and the robot |
| `three.min.js` | Three.js r128 (MIT) |
| `fonts/` | Archivo, JetBrains Mono and Chakra Petch (OFL) |

Every push to `main` goes live on Vercel. After changing `app.js` or `app.css`, change the `?v=` after its name in the `.html` files, or returning visitors keep the old one.

On the 1st of every month a job (`.github/workflows/library.yml`) looks for new codes, checks each one and adds the good ones. It can also be started by hand in the Actions tab.

To run it on your own computer: `npx serve public`

## License

Copyright (c) 2026 Ismail Robin (Revenger). All rights reserved. The source is
here to read and learn from, not to copy, reuse or rebrand. See [LICENSE](LICENSE).
Bundled Three.js (MIT) and the Archivo, JetBrains Mono and Chakra Petch fonts (OFL) keep their
own licenses.

A fan project by NoScope. Not made or endorsed by Riot Games.

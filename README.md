# Roguelike Deck Builder

A roguelike deck builder battle game written in TypeScript and React.

Play the demo here https://jessheart.github.io/demos/dawnward/

The battle engine lives in `src/engine` and is pure, immutable and unit tested.
The React UI lives in `src/user-interface`.

Conventions for buttons, focus and fonts are in [CLAUDE.md](CLAUDE.md).

## Requirements

Node.js 20.19 or newer (22 LTS recommended).

## Scripts

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies |
| `npm start` (or `npm run dev`) | Start the Vite dev server. It also listens on your local network so you can test on a phone. |
| `npm test` | Run the tests in watch mode (Vitest) |
| `npm run test:run` | Run the tests once |
| `npm run lint` | Lint with ESLint |
| `npm run typecheck` | Type check with TypeScript |
| `npm run build` | Type check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run release` | Release a new version to the demo site (see [Releasing](#releasing)) |

## Dev settings

Some states take a lot of play to reach. When you run the game with `npm start`, you can skip ahead, or turn on
developer tools, by creating a `.env.development.local` file in the project folder (git ignores it) with any of these:

```
# heroes hired at the bounty board, in order: 1 brawler, 2 and the trickster, 3 and the oathbound
VITE_DEV_HEROES_HIRED=3
# gold a new run starts with
VITE_DEV_START_GOLD=500
# bounties a new run starts with cleared; 3 starts at the finished board, ready to hire
VITE_DEV_START_BOUNTIES_CLEARED=2
# show the time travel panel in battles, to rewind and replay a fight
VITE_DEV_TIME_TRAVEL=true
```

Restart `npm start` after changing the file. While `VITE_DEV_HEROES_HIRED` is set, it stands in for the
heroes this browser has really hired: a hire in the game counts until you reload, and the real count is
left alone. Leave a line out to play normally. A production build (`npm run build`) ignores all of them.

## Releasing

The game is played at https://jessheart.github.io/demos/dawnward/, which GitHub Pages serves from the `dawnward/`
folder of the [demos](https://github.com/JESShEart/demos) repository. A release is one command:

```
npm run release              # a patch release, 0.1.0 to 0.1.1
npm run release -- minor     # 0.1.0 to 0.2.0, for a bigger update (or major)
npm run release -- --no-push # do everything but push, to look it over first; it prints how to push or undo
```

It needs the demos repository cloned next to this one, as `../demos`, or its path in `DEMOS_DIR`. It then:

1. checks both repositories are on `master` with nothing uncommitted or unpushed, and pulls the latest,
2. runs the lint and tests,
3. bumps the version in `package.json`,
4. builds, and replaces `dawnward/` in the demos repository with the new `dist/`,
5. commits both, tags this repository `v<version>`, and pushes both. The push to demos is the deploy.

If the build fails, it puts everything back and commits nothing. Only bump the version when you release, so the
version shown in the game always matches a build on the demo site. The title screen and the credits show it, read
from `package.json` at build time (`__APP_VERSION__` in `vite.config.ts`).

Players get the new build on their next page load. Vite puts a hash of each file's contents in its name
(`index-BLPhteRT.js`), so a changed file gets a new name and no browser can use an old cached copy. Only
`index.html` keeps its name, and GitHub Pages tells browsers to check it again after 10 minutes. The few files in
`public/` (icons and `manifest.json`) aren't hashed, so a changed icon can take a while to show.

## Credits

The same credits are in the game, behind the info button next to the music button (`src/user-interface/credits.component.tsx`).

- Created by Jesse Hart ([@JESShEart](https://github.com/JESShEart)). Built with Claude, by Anthropic.
- Art: hero and enemy art and backgrounds generated from text-only prompts with Flux 3 Klein 5.6B.
- Music: three CC0 tracks from OpenGameArt by Destin715, Doge and request. See [src/user-interface/music/CREDITS.md](src/user-interface/music/CREDITS.md).
- Icons: [Lucide](https://lucide.dev), ISC License. See [src/user-interface/icons-LICENSE.txt](src/user-interface/icons-LICENSE.txt).
- Sound effects are synthesized in code (`src/user-interface/sound.ts`), so they have no license to track.

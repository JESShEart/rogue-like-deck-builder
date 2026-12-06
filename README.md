# Roguelike Deck Builder

A roguelike deck builder battle game written in TypeScript and React.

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

## Credits

The same credits are in the game, behind the info button next to the music button (`src/user-interface/credits.component.tsx`).

- Created by [Jesse Hart](https://github.com/JESShEart), who built the original foundation. Built with Claude, by Anthropic.
- Art: hero and enemy art and backgrounds generated from text-only prompts with Flux 3 Klein 5.6B.
- Music: three CC0 tracks from OpenGameArt by Destin715, Doge and request. See [src/user-interface/music/CREDITS.md](src/user-interface/music/CREDITS.md).
- Icons: [Lucide](https://lucide.dev), ISC License. See [src/user-interface/icons-LICENSE.txt](src/user-interface/icons-LICENSE.txt).
- Sound effects are synthesized in code (`src/user-interface/sound.ts`), so they have no license to track.

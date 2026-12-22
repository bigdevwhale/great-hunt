<div align="center">

# Great Hunt

### A storybook card game about a ship, a bear captain and twelve doors

[Download APK](https://github.com/bigdevwhale/great-hunt/releases/latest/download/Great-Hunt.apk) · [Play in the browser (offline file)](https://github.com/bigdevwhale/great-hunt/releases/latest/download/Great-Hunt.html) · [Русский](README.ru.md) · [Changelog](CHANGELOG.md)

</div>

Lada sails with Bruno the bear and his crew through twelve worlds of Russian forest myth. Every world has its own rule of the table, its own guardians and a legend waiting at the end of the road.

The game is in Russian. No ads, no purchases, no internet.

<p align="center">
<img src="docs/screenshots/0-ship.png" width="160" alt="Aboard the ship">
<img src="docs/screenshots/1-chapter.png" width="160" alt="A chapter">
<img src="docs/screenshots/2-battle.png" width="160" alt="A battle">
<img src="docs/screenshots/3-legend.png" width="160" alt="A legend fight">
<img src="docs/screenshots/4-guild.png" width="160" alt="The guild">
</p>

## How it plays

- **Twelve doors.** A story campaign of 12 chapters with 10 battles each, plus optional side battles: guardians, a duel, a legend, special raids and a choice of road. 36 painted story scenes, three endings.
- **Card battles.** Place creatures in the front and back rows, cast spells, use the hunter's shot. Each chapter changes the table: tides, frost, fire, fog.
- **Hand it to the crew.** Ordinary battles can be handed to the crew: they play your deck three times and the win counts if they take two. Guardians, duels and legends are always yours.
- **Legends.** A legend looms over the whole field, every blow shakes the table, and its fall is a moment of its own.
- **Between the battles.** The captain's log, Bruno's cabin, an album of cards, a deck table, a guild that opens step by step, trials, an arena and a bestiary.
- **Painted by hand in one style:** pen and flat watercolour, in the manner of early 20th-century Russian fairy-tale books.

## Build

The game is plain HTML, CSS and JavaScript: open `index.html` in a browser, or run `node bundle.cjs` for a single offline file `Great-Hunt.html` (FFmpeg, if present, re-encodes opaque paintings as JPEG). `node tests/saga.cjs`, `node tests/balance.cjs` and the other `tests/*.cjs` scripts play the campaign with bots; the Playwright checks are listed in [README.ru.md](README.ru.md).

The Android app (`android/`, package `com.greathunt.game`) wraps the game in a WebView. Run `node bundle.cjs`, then `gradlew :app:assembleRelease` in `android/` with Android SDK 35 and JDK 17 or 21. Pushing a `v*` tag builds a signed APK in GitHub Actions and publishes a release with the notes from `CHANGELOG.md`.

## License

Code: [MIT](LICENSE). Fonts: SIL Open Font License (`art/OFL-*.txt`).

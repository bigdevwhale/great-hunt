# Книжная графика · 0.21

Иллюстрации и элементы интерфейса перерисованы в стиле [03 · Книжная графика 1900-х](../style-studies/eleven/index.html): перо и плоская акварель. Перерисовывал встроенный ImageGen в Codex, `codex exec -i <оригинал> -i style-studies/eleven/03.png`. Каждый лист сохраняет сетку оригинала, поэтому координаты в CSS не менялись. Результат приведён к размеру оригинала.

Оригиналы лежат в `style-studies/forest-original/`, промежуточные результаты — в `style-studies/redraw/`. Листы `gesture`, `seafarers` и `furnishings` нарисованы на чёрном фоне. Прозрачность восстановлена по маске оригинала: убран чёрный фон, связанный с её прозрачными областями.

Полоски здоровья и энергии и кольца портретов (`meter.png`, `mounts.png`) больше не используются как картинки. Они нарисованы в CSS, в слое «КНИГА» в конце `hunt.css`.

## Иллюстрации (49 листов)

```
P="You are repainting an existing game asset in a new art style. Two images are attached.
IMAGE 1 is the asset to repaint ($WH pixels). IMAGE 2 is the STYLE REFERENCE only.
Create ONE new image with EXACTLY the same aspect ratio as image 1 ($WH) and EXACTLY the same layout: same grid, same number of cells, same seams at the same positions, the same subject in every cell or area, same poses, same placement, same camera framing, same empty or plain areas, same black background where image 1 has a black background. Game code crops this image at fixed coordinates, so nothing may move.
Change only the rendering style to match image 2: early 20th century Russian fairy-tale book illustration, crisp even black ink pen contour lines, flat delicate watercolor fills in muted ochre, brick red, indigo and birch-bark white, decorative stylized clouds, waves and trees, careful costume detail, flat stage-like layered planes, visible paper texture. Calm, elegant, controlled. The result must look clearly lighter and airier than image 1: more bare warm paper, thinner confident ink lines, flat washes instead of dense patterned textures; do not copy the dense ornamental fur, cloud and wave patterns of image 1, simplify them the way image 2 does.
Recurring characters must match image 2 exactly: Bruno is a brown bear ship's cook with a cream snout, small kind eyes, navy-and-white striped shirt, linen apron and faded red neckerchief knotted at the side. Lada is a young woman with a long thick copper-red braid, red knitted scarf and dark blue tunic with red embroidery. Keep every other character's identity, age, hair and clothes from image 1.
No new text or letters, no frames, no borders, no watermarks. $NOTE
Use your built-in image generation tool, passing both attached images as references. Do not run shell commands and do not edit files. Reply only with 'done'."
```

Пометка для сеток: «This is a 4 by 4 atlas of 16 separate square card portraits with hard seams at exact quarters; each cell keeps its own subject and background.» Пометки для остальных листов есть в списке ниже.

- `art/myth/realm1.png` — GRID
- `art/myth/realm2.png` — GRID
- `art/myth/realm3.png` — GRID
- `art/myth/realm4.png` — GRID
- `art/myth/realm5.png` — GRID
- `art/myth/realm6.png` — GRID
- `art/myth/realm7.png` — GRID
- `art/myth/realm8.png` — GRID
- `art/myth/realm9.png` — GRID
- `art/myth/realm10.png` — GRID
- `art/myth/realm11.png` — GRID
- `art/myth/set0.png` — GRID
- `art/myth/set1.png` — GRID
- `art/myth/set2.png` — GRID
- `art/myth/set3.png` — GRID
- `art/myth/set4.png` — GRID
- `art/myth/wild.png` — GRID
- `art/voyage/variants.png` — GRID
- `art/voyage/props.png` — This is a 4 by 4 atlas of 16 separate small objects, each centered in its own cell on the same plain dark background.
- `art/myth/guildmates.png` — This is an atlas of many separate square character portraits with hard seams; keep the same count of rows and columns.
- `art/myth/gesture.png` — This is an atlas of separate character cut-outs on a pure flat black background; keep the background pure black (#000) so it can be keyed out.
- `art/myth/seafarers.png` — This is an atlas of separate character cut-outs on a pure flat black background; keep the background pure black (#000) so it can be keyed out.
- `art/myth/furnishings.png` — Four separate objects on a pure flat black background; keep the background pure black (#000) so it can be keyed out.
- `art/myth/galley.png` — This is a 3 by 3 atlas of separate square object illustrations with hard seams.
- `art/myth/chapter0.png` — PANELS
- `art/myth/chapter1.png` — PANELS
- `art/myth/chapter2.png` — PANELS
- `art/myth/journey.png` — PANELS
- `art/myth/kin.png` — PANELS
- `art/myth/royal0.png` — PANELS
- `art/myth/royal1.png` — PANELS
- `art/myth/departure.png` — PANELS
- `art/myth/harbour.png` — PANELS
- `art/myth/signal.png` — PANELS
- `art/voyage/isles.png` — PANELS
- `art/myth/legends.png` — Three separate square panels side by side with hard seams at 1/3 and 2/3.
- `art/myth/epilogue.png` — Two separate square panels side by side with a hard seam in the middle.
- `art/myth/gates.png` — Two separate square panels side by side with a hard seam in the middle.
- `art/myth/ports.png` — Three separate horizontal bands stacked vertically with hard seams; keep them at the same heights.
- `art/myth/story.png` — 
- `art/myth/watch.png` — Keep the lower half as a plain dark wooden counter with no details, text will sit on it.
- `art/myth/quarters.png` — This is a hub screen: every object (antlers, porthole, door, stove, chair, book, map, trophies, toolbox) must stay exactly where it is, because buttons sit on top of them.
- `art/myth/hearth.png` — Every object must stay exactly where it is, because buttons sit on top of them.
- `art/myth/desk.png` — Keep the large empty dark green felt area in the lower middle plain and empty; cards are laid on it.
- `art/myth/atlas.png` — 
- `art/myth/northmap.png` — This is a vertical map; keep the river, coast, mountains and paths in exactly the same places.
- `art/myth/back.png` — This is a card back: a symmetrical ornamental design around a central white stag. Keep it perfectly symmetrical.
- `art/myth/dawn.png` — This is the title screen. Keep the title lettering 'ВЕЛИКАЯ ОХОТА' in the same place and size, redrawn as hand-inked Russian book title lettering, spelled exactly В Е Л И К А Я and О Х О Т А in Cyrillic.
- `art/myth/realm0.png` — GRID

## Интерфейс (17 листов)

Тот же запрос, но вместо описания стиля для иллюстраций:

```
these are USER INTERFACE pieces for a card game drawn like decorations in an early 20th century Russian fairy-tale book: crisp black ink pen contours, flat delicate watercolor washes in muted ochre, brick red, indigo, sage and birch-bark white on warm paper, simple folk ornament (stylized leaves, waves, stars) drawn by hand. Replace every glossy gem, faceted jewel, chrome, polished gold, bevel, glow, gradient and 3D lighting with flat hand-inked and watercolored equivalents: a gem becomes a flat watercolor disc with an ink outline, gold becomes flat ochre with ink line work. Keep interior empty areas plain and calm so text and numbers stay readable on them.
```

- `art/frames.png` — Three card frames side by side (green, blue, red), each with an empty dark window on top and a name plate and an emblem at the bottom. Keep the windows empty and exactly the same size and position.
- `art/sockets.png` — A 2 by 2 atlas of four square empty slot tiles; keep each tile's empty interior plain.
- `art/tokens.png` — A 3 by 3 atlas of nine round icon medallions on a dark background; keep each symbol (ruby, sapphire, bow, compass, gear, book, chest, open chest, star) but draw them flat in ink and watercolor.
- `art/trim.png` — Four horizontal button plaques stacked vertically (orange, teal, wood, parchment); keep each plaque's interior plain and its outline in the same place.
- `art/vitals.png` — A 2 by 2 atlas of four round badges: red heart, orange shield, blue orb, green orb, each in a round ring on black. Keep the black background pure black.
- `art/upright.png` — Two tall narrow panels side by side with decorated edges and a plain empty interior; keep the interiors plain and empty.
- `art/myth/felt0.png` — A 2 by 2 atlas of four square play mats with ornamental borders and plain empty centers; keep centers plain and dark.
- `art/myth/felt1.png` — A 2 by 2 atlas of four square play mats with ornamental borders and plain empty centers; keep centers plain and dark.
- `art/myth/felt2.png` — A 2 by 2 atlas of four square play mats with ornamental borders and plain empty centers; keep centers plain and dark.
- `art/myth/acorns.png` — Three stacked panels (green with corners, red, wooden) with plain empty interiors; keep interiors plain.
- `art/grove.png` — A wide game board background: decorated left and right edges, a large plain dark green empty center. Keep the center plain and empty.
- `art/frost.png` — A wide game board background: decorated left and right edges, a large plain dark blue empty center. Keep the center plain and empty.
- `art/voyage/hrim.png` — A tall game board background with decorated edges and a plain empty dark center. Keep the center plain and empty.
- `art/voyage/lava.png` — A tall game board background with decorated edges and a plain empty dark center. Keep the center plain and empty.
- `art/voyage/sea.png` — A tall game board background with decorated edges and a plain empty dark center. Keep the center plain and empty.
- `art/voyage/spirit.png` — A tall game board background with decorated edges and a plain empty dark center. Keep the center plain and empty.
- `art/voyage/verden.png` — A tall game board background with decorated edges and a plain empty dark center. Keep the center plain and empty.

## Проход 2 (интерфейс)
- `art/icons.png` — 36 иконок пером (сетка 6×6, порядок в `inkIcons`, workbench.js). В CSS — маска `--inkIcons` (data URI), окрашивается `currentColor`.
- `art/cast/a0–a11.png`, `g0–g11.png` — фигуры героев в высоком разрешении (540×720, прозрачный фон). Заменяют `seafarers.png`/`gesture.png` через `.actor.actorN` / `.actor.alternate.actorN`.
- Старые переменные `--seaButton`, `--sealRed` и др. переопределены в слое КНИГА: плоские кнопки, переключатели «тушь + кирпич», вкладки с подчёркиванием.

## Проход 3 (мир и сюжет)
- `art/reels/w0–w4` — вступление о мире (`worldPages` в ui.js): море дверей, Гильдия и карты, сеть дорог, команда, Великая охота. Показывается после «В путь», повтор — «О мире» в меню сюжета.
- `art/reels/rR_B` — кат-сцены глав (`reel()` в saga.js): прибытие и шаги 3, 12, 15. Эти же кадры служат картинками глав.
- `art/fields/f0–f11` — фоны боя по главам; `table.png`, `chart.png` — фоны меню.
- `art/kit/` — плашки кнопок, рамка окон, медальон, лента, портрет Бруно.

## 0.22 · Гуашь
Вся графика перерисована в матовую гуашь (образец `style-studies/gouache-ref.png`). Скрипты: `gouache.sh` (перерисовка по месту), `reel_g.sh`/`world_g.sh` (новые сюжетные сцены), `install_gouache.py` (установка). Книжная графика 0.21 сохранена в `style-studies/book-0.21/` (art и hunt.css) — вернуть: скопировать `book-0.21/art` поверх `art`.

## 0.23 · Материалы интерфейса
Три новых листа в `art/kit/`, нарисованы Codex (ImageGen) по образцам `style-studies/gouache-ref.png` и `art/kit/frame_dark.png`:
- `plaque.jpg` — табличка кнопки: тёмная бирюзовая кожа, латунный кант, уголки. Девятичастная нарезка 80 px (`--u-plaque`), рисуется через `border-image` поверх рамки в 1px, поэтому размеры кнопок не меняются.
- `board.jpg` — резная доска из тёмного ореха с ягодными розетками (`--u-board`, нарезка 64 px): панель меню каюты, шапки разделов.
- `leather.jpg` — бесшовная бирюзовая кожа 512 px, плитка 256 px: фон меню-экранов, окон и «Моего стола».

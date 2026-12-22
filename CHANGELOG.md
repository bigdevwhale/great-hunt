# Changelog

<!--
Telegram: end each version's section with a hidden block for the StillCraft chat. Start it with a
line "<!-- tg", then 2-4 short lines in Russian for users (what is new, what is fixed), no markdown,
then close it like any HTML comment. "<!-- tg skip -->" posts nothing.
-->

## [0.23.0] - 2026-12-22

- **Shorter chapters.** Ten battles per chapter instead of seventeen, 120 in the whole campaign. The other 84 are optional side battles, and their cards are handed out on the way. Old saves continue from the nearest battle of the new route.
- **No more walls.** Enemy health in all 204 battles is fitted again and kept between 20 and 52. In the hardest battles enemy reinforcements start on turn 3. The first legend and the last chapter are much fairer.
- **One new rule at a time.** Squad orders join in from chapter 2 and enemy magic from chapter 3. Legends fight with their own attack only.
- **A calmer table.** The enemy plate shows only this turn's action, magic plaques appear a turn before they matter, and a hint explains how to stop a legend's blow one turn ahead.
- **Faster start.** The story of the world takes three pages instead of five.
- **Android:** the APK is still signed with a debug key and cannot update an older one. Uninstall the earlier APK first; this also deletes its saved game.

<!-- tg
Главы стали короче: 10 боёв вместо 17, остальные по желанию.
Бои без стен: первая легенда и последняя глава заметно честнее.
Новые правила появляются постепенно, а в бою меньше лишнего текста.
Android: сначала удалите старую версию, сохранение при этом пропадёт.
-->

## [0.22.0] - 2026-12-21

- **Hand a battle to the crew.** Ordinary battles on a chapter page have «Доверить бой команде»: the crew plays your deck three times, and if it wins two, the win counts at once with the usual reward and story. Otherwise nothing is spent. Openers, guardians, duels, legends, special raids and road choices are always played by hand.
- **Captain's log.** 36 short entries, three per chapter, appear after first wins at the 4th, 10th and 13th stop, between the big story scenes.
- **Balance.** Enemy health in all 204 campaign battles is tuned from bot runs (`hpTune` in saga.js): difficulty now rises smoothly from about 72% bot wins in chapter 1 to about 45% in chapter 12, with no walls or freebies inside a chapter. A few late battles stay hard for the bot; Bruno's help covers them.
- **The guild opens step by step.** The shop and special raids open after the first win, the ship and contracts after the second, bounties, rematches and the wolf's road after the third, the arena after the fourth. «Открыть всё сразу» lifts every lock.
- **Legend fights are events.** The legend looms over the whole field, every blow to the hunter shakes the table in the chapter's omen colour, and its defeat has its own moment: the seal cracks and fades. Tap to skip; reduced motion turns it off.
- **Painted icons and badges.** New painted icons in every menu and on the ship, attack and life badges, empty-slot marks, a horned ring for legends and a new cabin painting.
- **Battle, guild, bestiary and story screens** redrawn: lighter felt, plaques for hints and buttons, a 2×2 guild, a bestiary of medallions and a framed story book.
- **Android:** the APK now carries every painting the game uses. It is still signed with a debug key, so if you installed an earlier APK, uninstall it first.

<!-- tg skip -->

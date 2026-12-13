# Decisions
<!-- one line each: YYYY-MM-DD – decision – why. Append only. -->
2026-10-10 – Vite + vanilla TypeScript, no framework – app is a few screens; keeps it small and fast on the phone.
2026-10-10 – HTTPS dev server (plugin-basic-ssl) – microphone needs a secure context on the LAN.
2026-10-10 – Timeout does not end the round; task counts as "zu langsam" – sudden death frustrates 7–8-year-olds.
2026-10-10 – Explicit OK button, no auto-submit – owner decision.
2026-10-10 – Speech input only after a spike on the real phone; if adopted, as option with separate records – recognizer latency makes times incomparable.
2026-10-10 – Design system v1 tokens for the spike page; game look still open.
2026-10-10 – Speech input not in v1; speech test stays at /sprachtest.html – decide after the phone spike.
2026-10-10 – Love-mode booster mixes partners of 10 and 20 – keeps easy facts in the mix while adding 20.
2026-10-10 – Zehnerübergang drawn at 40 %, operand 1 and x−x at 0.3 weight, no 0 operands, no fact repeat within 3 tasks – Regelbuch "gute Mischung".
2026-10-10 – Task timer pauses between tasks and when the app is hidden – times measure only thinking, records stay fair.
2026-10-10 – Practice focus = this round's Knackpunkte ∪ facts hard across rounds (median cost ≥ 2.5 s, cleared after 3 quick clean solves) – the child practises exactly what the result screen showed.
2026-10-10 – vite-plugin-pwa, fullscreen portrait – used like an app on the Android phone, works offline.
2026-10-10 – Verliebte Zahlen asked in both forms (a + ? and ? + a), 50/50 – owner request.
2026-10-10 – Options a mode does not support are hidden instead of explained – owner rule, less reading for the child.
2026-10-10 – Time units written out ("5,0 Sekunden", "1:05,3 Minuten", "10 Sekunden pro Aufgabe") – owner rule, no abbreviations for the child.
2026-10-10 – Practice rounds show no clock, only the 10-s bar where the variant needs it – owner rule, practice without time pressure display.
2026-10-10 – Public repo gabiwan24/speed-mathe, GitHub Pages via Actions – owner request, fixed URL for the phone.
2026-10-10 – Highscore page keeps the best 20 rounds per setting, shown chronologically (newest on top) with speed bars – owner request: see the development; replaces the single record (migrated on load).
2026-10-10 – Mode buttons read "+ Plus rechnen" and "− Minus rechnen" – owner request.
2026-10-10 – Highscores drawn as a vertical scale per owner mockup (height = time, place lines, 4 coloured bands, grey headroom) instead of cards – owner design overrides the single-accent design system here.
2026-10-10 – Scale shows times as 00:34,12 (owner mockup); everywhere else units stay written out.
2026-10-10 – Last attempt per setting stored separately and shown as "Letzter Versuch" (dashed when outside the best 20) – the child sees where today's round landed.
2026-10-10 – Highscore filters as small quiet chips instead of mode tiles/segmented controls – owner: buttons were far too prominent; the scale is the content.
2026-10-10 – Mode "Gemischt" renamed "Bunt gemischt" everywhere – owner request.
2026-10-10 – Highscore page: only the 4 mode buttons visible, length/variant/booster in one custom dropdown listing all combinations (empty ones muted) – owner request, calmer page.
2026-10-10 – Highscore page always opens on the last played setting (persisted lastCfg); result screen gets a Highscores button – owner: no choosing after a game.
2026-10-10 – Highscore dropdown lists only combinations with rounds (unplayed hidden, not greyed); a mode without rounds hides the dropdown; scale centred – owner request.
2026-10-10 – Scale lines never bend: a line closer than 36 px to the one above moves down itself (proportional otherwise); "Letzter Versuch" left of the bar in two lines; 10-second extra shortened to "18/20" – owner mockup feedback, fits a phone width.
2026-10-10 – After a round the Highscore scale animates once: new value appears, then the "Letzter Versuch" marker travels from the previous attempt to the new one – owner request: see at a glance whether it got better or worse.
2026-10-10 – Animation order: marker travels first, new value appears after it arrives – owner request.
2026-10-10 – Scale mirrored: bar grows with time, best (least time) at the bottom, grey room below it, marker moves down when better – owner: less time = better must read as lower.
2026-10-10 – Colour bar starts at the ground (0 s), line height above it proportional to time; best is the shortest stretch, marker moves down when better – owner: bar must start at the bottom and be shorter for less time.
2026-10-10 – Default time variant is Stoppuhr, not 10 Sekunden pro Aufgabe – owner request; saved choices stay.
2026-10-10 – Highscore rows (line, place, time) fade with the time, best 1.0 down to 0.4 for the slowest; last attempt stays fully visible; fade follows time, not line position – owner request; floor 0.4 keeps it readable.
2026-10-10 – New setting Darstellung (Zahlen / Kugeln) on the home screen instead of a fifth mode; works with all four modes – owner asked for balls "auch" as a way to show the tasks.
2026-10-10 – Balls: first number red, second blue, rows of ten, bright/deep per block of five; Verliebte Zahlen show one field of the whole – follows the owner mockup.
2026-10-10 – Ball colours are new project tokens (--ball-a/-b, -deep, -empty), re-tuned for dark theme; the design system had no red/blue pair (--danger is a status colour, --scale-low is not for chrome).
2026-10-10 – Balls are round (border-radius 50%) – owner mockup overrides the no-radius rule for this element only.
2026-10-10 – Balls keep their own records and Highscore entries (key suffix |balls) – they make a task easier, times are not comparable.
2026-10-10 – Bright/deep contrast of the five-blocks raised (red 2.6x, blue 3.5x luminance ratio on light) after owner feedback "difference too small".
2026-10-10 – Highscore bar centred on the screen (x-axis), labels left and right of it; the 10-second "18/20" moved under the time to fit the right side – owner request.
2026-10-10 – Stars: 1 per finished unit (also Knackpunkte practice), +2 new highscore (first record of a setting counts, practice never), +1 flawless (no wrong answer and no timeout) – owner rules.
2026-10-10 – Every screen fits the viewport height without vertical scrolling; compact result screen (3 tiles in one row, stars inline, buttons in one row), highscore scale fits its area, rem base shrinks on short screens – owner rule.
2026-10-10 – Highscore bar colours come from the design-system data scale (--scale-low blue → --accent yellow, OKLCH), replacing the mockup colours – owner request.
2026-10-10 – Design system: active option among peers = yellow signal, inactive recedes; black-vs-white pairs are forbidden (unclear which is active) – owner request.
2026-10-10 – Design system: new call-to-action colour --cta (electric blue; dark theme lighter blue with black text) replaces yellow as the primary button, because yellow now marks active states – owner request.
2026-10-10 – Two-line tiles centre their whole text block vertically – owner request.
2026-10-10 – "Letzter Versuch" is one line and highlighted (yellow chip = active signal, heavy marker line, bold place/time) – owner request.
2026-10-10 – Elements that appear or disappear on the home screen (booster row, practice button) fade and the rest glides, via design-system showAnimated/hideAnimated (200 ms); the design system got these helpers plus the rule that hidden-toggles are size changes too – owner request: always traceable by motion.
2026-10-10 – Record line on the home screen is a fixed two-line block (label + value, value never wraps) – the old one-or-two-line text made everything below jump.
2026-10-10 – No light-yellow flash/tint on appearing elements; removed from the design system defaults (animateLayout/showAnimated flashNew=false, rule 2 rewritten); flash() stays only for committed edits and submit errors – owner request.
2026-10-10 – Nothing slides in from the side: next task/balls only fade (was translateX from the right), views only fade (was 12px rise), new highscore line fades instead of being drawn from the bar, practice button stacked above Highscores instead of resizing it side by side – owner request, matches the design-system rule "page content only fades".
2026-10-10 – Design system: new motion rule 8 "nothing enters from the side"; conditional elements are stacked so only vertical gliding is needed.
2026-10-10 – Selection among side-by-side buttons slides: the yellow fill (segmented controls), the selection frame with yellow bar (mode tiles) and the frame of the Highscore chips are one .sel-marker that glides from A to B instead of the buttons switching fill – owner request; design system got slideMarker + rule.
2026-10-10 – Only connected segments slide (segmented controls); separate buttons (mode tiles, Highscore mode chips) do not – owner correction. Sliding markers on tiles and chips removed again.
2026-10-10 – One outline only: the sliding marker bleeds over the segmented control's border so its black/yellow edge replaces the grey outline, markers use fractional layout for exact edges – owner correction (buttons looked imprecise).
2026-10-10 – Short UI animations (< 300 ms) use the crisp --ease-out, 90/80 only for larger/longer motion; motion.js chooses by duration, marker slide 200 ms – owner correction ("the user must never wait"); design system rules updated.
2026-10-11 – Option rows on the home screen share one grid (label column + one control column): all segmented controls have the same edges and all 6 segments the same width; chosen over content-driven widths because edges look precise and equal segments are large equal touch targets for a child. Cost accepted: narrower segments on phones (long label wraps to 2 lines, solved with 8px side padding). Rule added to the design system.
2026-10-11 – Buttons get slightly rounded outer corners (--radius-btn 4px: .btn, segmented control + marker, chips, keys, mode tiles); everything else stays sharp – owner decision, also in design system
2026-10-11 – Button radius raised from 2px to 4px – owner decision
2026-10-11 – One button spec: same height (--btn-h), label Inter 500 --text-base centred, no big/small variants, no mono/left-aligned labels, chips as equal-width grid – owner: too many different buttons
2026-10-11 – Two button label sizes allowed: --text-base for all, --text-lg for the primary CTA (Los) only; same height – owner decision
2026-10-11 – Highscore redesigned: one hero + bar fitted to saved times (not from 0), only best/last/slowest time labelled, yellow fast at bottom, tap/drag selects an attempt, hero fixed height – owner: old 20-row scale far too complicated
2026-10-11 – Highscore: white hero box removed, times shown on the scale (hover/tap); all times in whole seconds, no tenths (formatMs) – owner decision
2026-10-11 – Record line removed from the main menu (records live on the Highscore page only) – owner decision
2026-10-11 – Home actions (Los, Knackpunkte, Highscores) are pinned to the bottom of the screen; settings stay on top – owner decision
2026-10-11 – In-round timer much smaller (13px, number + unit in two fixed columns, no jumping); Verliebte Zahlen: both forms '7 + ? = 10' / '? + 7 = 10' kept mixed (never 3 of the same form in a row) – owner decision
2026-10-11 – Kugeln for Verliebte Zahlen follow the equation order: '? + 4 = 10' = gap first, then the 4 balls (ooooooxxxx) – owner decision
2026-10-11 – Darstellung segments show bold glyphs '123' (numbers) and 'OOO' (balls, black/white) instead of words; aria-labels keep the words – owner decision
2026-10-11 – Darstellung 'Kugeln' segment shows three real balls (same colours as in the task), not the letters OOO – owner decision
2026-10-11 – Darstellung balls glyph is monochrome (white, grey, black balls), not blue – owner decision
2026-10-11 – '123' glyph: optical spacing, gap after the 1 widened (0.08em) so 1-2-3 look evenly spaced – owner decision
2026-10-11 – Dark mode: disabled OK key uses neutral colours instead of faded CTA (black ink on dark blue); no surface hover on OK – bug fix
2026-10-11 – OK key always highlighted in CTA blue (also while empty); the answer field '?' is highlighted yellow with black ink – owner decision
2026-10-11 – Answer field: only the ? is yellow (black outline on light backgrounds), plain frame in text colour, no fill – owner correction
2026-10-11 – Answer field: no frame and no colour for the ? / typed number (undoes the yellow ? experiment); OK stays always highlighted – owner decision
2026-10-11 – Empty ball fields get a fine rim in text colour (black light / white dark) – owner decision
2026-10-11 – Answer box frame is back (plain frame in text colour, no fill, no colour on the ?) – owner decision
2026-12-13 – New Darstellung option Fünferblöcke: balls as ten-frames (2 rows of 5, top row first), frames side by side, own records – owner mockup 6 + 12 (commit 8325b5f)
2026-12-13 – Darstellung option Fünferblöcke removed again (only Zahlen and Kugeln) – owner decision
2026-12-13 – New mode Zahlenrätsel (cross-number puzzle, + and −, numbers from a tray): own screen/session, option "Maximalzahl" 10/20/50/100 (all numbers ≤ max), stopwatch only, records per max ranked by time, no Knackpunkte; task options hidden for it – owner screenshot request
2026-12-13 – Puzzle check = value equals the cell's solution; solution is unique because every blank is deducible by propagation (generator rejects other blank sets) – so equal tiles are interchangeable and no valid alternative can be rejected
2026-12-13 – Option label column has a fixed min width (6em, fits "Maximalzahl") so the controls keep their left edge when rows appear or disappear
2026-12-13 – Saves with the removed display value 'frames' fall back to 'numbers' on load (the option had been deployed)
2026-12-13 – Puzzle Maximalzahl is a slider 20–100 in steps of 10 (flat track, square yellow thumb) instead of 10/20/50/100 segments – owner decision; puzzles now have up to 8 equations on the 9x9 lattice
2026-12-13 – Puzzle levels: 1 = at most one blank per equation, 2 = up to two (another equation must be solved first); own records per level (level 2 keeps the old key); equations drawn as horizontal/vertical bars behind the cells – owner decision
2026-12-13 – Puzzle tray holds 2 fake numbers (near real ones, never a solution value) so the last equation cannot be solved by elimination – owner decision
2026-12-13 – Puzzle levels are named Einfach (1) / Schwer (2) in the menu, result and Highscore – owner decision

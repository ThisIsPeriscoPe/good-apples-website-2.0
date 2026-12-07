# Good Apples Website 2.0

Static marketing site for Good Apples. No build step: open `index.html`, or serve
the folder over HTTP (the fonts need a real origin, so `file://` won't do).

```bash
python3 -m http.server 4321
```

## Handoff (updated 7 Dec 2026)

Read this first when picking the project up, from either Claude account.

**Type and logo: Bootzy is out (Joey's calls, 24 Nov 2026, late)**
- Joey on the live site: "duno abut bootsy, but full on tbh". Then he sent two refs:
  spiritlandproductions.com ("good web reffo... not sure you wanna keep in mind or try
  implement") and goodroombk.com ("whats this font"). Measurements of both are in
  `Desktop/Good Apples/Web/Claude tools/type-spec.md`.
- Good Room's font is plain Helvetica Neue Medium in caps, squashed to half width with a CSS
  transform (`.stretch { width: 200%; transform: scaleX(.5) }`). It isn't a condensed font.
- **Headings now (live 24 Nov):** Helvetica Neue Medium caps squashed the same way. That covers
  case, studio and contact titles, the footer line, the home services list and the phone menu.
  Sizes are not fitted any more: titles and the footer line use 9vw (twice Good Room's 4.5vw), the
  services list 4.5vw, and the footer line 14.5vw on phones. The rules are at the end of style.css.
  Everything else stays plain Helvetica Neue.
  - Plain Spiritland-style caps were option A. Bootzy vs A vs B is in
    `Desktop/Good Apples/Web/Assets/Site previews/Heading type: Bootzy vs Spiritland vs Good Room (24 Nov).png`.
- **Logo (Joey: "can we get good apples logo in a phater version of that"):** now Helvetica Neue
  Bold squashed to half width, same GOOD / APPLES lockup, tracked -80 (font units before the squash;
  some letters kiss, as Joey picked from the tracking sheet). Joey, 1 Dec 2026: "this one for logo i
  reckon", "tighter tracking on the logo though", "-80 tracking". The 24 Nov version was Condensed
  Black at 72%. It is outlined to SVG by
  `Claude tools/logo_svg.py` from the Mac's own font file, so it looks the same on every device.
  - The file is `assets/img/ga-logo.svg`. The SVG is also inline in every header and in the home
    hero, where the two words still rise in.
  - The hero wordmark and the header logo are the same shape, so the fly-into-the-header
    animation still works.
  - This replaces the old rule that the logo stays in Archivo (Joey's call).
  - The other candidates are in `Assets/Site previews/Logo: fat Helvetica options (24 Nov).png`.
  - To change the squash or face, edit `LOGO` in logo_svg.py, run `site`, and re-paste the two
    snippets.
- Joey asked whether case study names and other bold text should be squashed too. Claude's view:
  keep them plain Helvetica. The squash only holds up big, and at 15–23px it goes spindly. Joey
  hasn't confirmed.
- On brand: the Good Apples brand guide pairs Archivo Narrow with Neue Haas Grotesk Display,
  which is Helvetica's original, so Helvetica Neue headings sit inside the guide.
- Bootzy's web font file is out of the repo, in `Desktop/Good Apples/Web/Assets/Fonts/`. It is
  still in git history. The old to-dos (YouWorkForThem's web files, making the repo private for
  the font licence) only apply if Bootzy comes back.
- Open question for launch: the logo and headings come from the Mac's system Helvetica Neue.
  Before the real site goes out, check that Good Apples holds a Helvetica Neue licence covering
  logo use (Monotype).
- The Spiritland idea not used yet: the whole page fading from white to black as you scroll into
  a dark section (their trigger: the section top 300px from the window top, 1.5s fade).

**Joey's calls, 7 Dec 2026 (evening): home hero frames redone**
- His notes on the first set of 10: Rygg, Volk and TreeArc good, but Rygg and Volk cropped "like you were drunk";
  Switch and BSKT "trash"; Fjord "the busiest marble pattern", and he asked for "anything clean with people in it that
  is candid/shows expression"; She Means Business "could be something else like design mockup"; BikeChain "are you
  drunk?"; Sprout and Veteran Games "meh". On the next round (shown as a sheet, never live): "switch, sprout, bskt,:
  better, but we can do better still".
- Live now: same 10 slots and file names in `assets/img/banner/`, each changed src stamped `?v=20261207e`.
  - TreeArc: unchanged.
  - She Means Business: the poster mockup (three "she means..." posters on a wall, Drive id
    16GDKBTLhc_6DS7-EUM2-MxLDpEIFIcLK), `outpaint smb_posters -410 384 7209`.
  - Rygg: IMG_5814 again, reframed so heads and bars sit clear: `bgext IMG_5814 -961 -515 6532` (hue 96-114, S>=20,
    V>=200).
  - Fjord: the woman laughing in the stone ice bath, a frame at 2.4s of the Fjord homepage film, 200px of tiles added
    on top: `outpaint <frame> 0 -200 1920`.
  - Veteran Games: Drive vg_498 (15FwyriXW0h0pguO393nJIVnBnQD47Ry6), crop 0 900 3648.
  - BikeChain: the site's own work thumb (`work/bikechain.jpg`), crop 0 0 1600.
  - CMBT: the old Volk frame, `bgext -144 0 1800` (96-114, 20, 200).
  - BSKT: Ryan House shoot P1021164 (BSKT Drive): the Davidson Plum pack on the dining table, the couple behind.
    `outpaint P1021164 -900 0 4140`, then the added wall on the left blurred to the photo's own bokeh (LaMa leaves
    streaks on big soft areas).
  - Switch: DSC08481 from the Switch lifestyle shoot (smiling on the stairs with a mug), crop 288 0 4600. That shoot is
    private to its owner: the link URLs return a sign-in page, but the Drive connector's download_file_content gets
    files up to 10MB.
  - Sprout: 051A5289 (mum and son on the pink sofa, him drinking from the heart cup), crop 0 0 6300.
  - Framing, --pos-m / --pos-t: smb 60/62, rygg 74/65, fjord 63/67, vg 90/90, bike 79/83, cmbt 83/83, bskt 56/58,
    switch 50/48, sprout 41/45. On phones Sprout sits on mum's face: both faces don't fit the strip, and the boy's face
    cut in half looked wrong.
  - Checked frame by frame at 1891x929, 1440x900, 1024x768, 768x1024 and 390x844. The known gap stays: at 1024x768 the
    wordmark nips Rygg's arm and the bottom corner of the BSKT pack.
  - Tried and dropped: Switch on the arch window seat (head cut, plain white wall under the logo), the Sprout laughing
    toddler (mum hidden behind her hair) and the backlit pair (hazy, head cut), the BSKT bar with paint (the added left
    side looked fake). The Drive folder "day1" next to the BSKT shoots is another brand's shoot (tubs marked CHEF).
  - Trying candidates: `node "Claude tools/banner_try.mjs" <out> http://127.0.0.1:4321/ <cands.json> <sizes>` puts
    them behind the real hero (the base URL needs its trailing slash, or every shot comes out white).
    `hero_frames.mjs` shoots the frames as built.

**Joey's calls, 7 Dec 2026 (afternoon): "???", Zesty thumb, home banner**
- "???" (a case page screenshot): the home work-title change (bigger, centred `.ga-goods-title`) also hit the "More good
  ones" row on all 20 case pages, so the All work button sat jammed against the title. `.ga-goods-head` now stacks
  title and button in a centred column (home has no button there). qa.mjs's clash check now also flags a `.ga-box`
  button less than 8px from a heading on the same line. Live 9a16fab, checked on kioni at 1891x929 and 390x844.
- "zesty paws thumb gen remove area looks a bit fucked still": the type ("Zesty Pause") was removed again, this time
  with LaMa, an inpainting model built for taking text off photos, run locally on just the dilated letter shapes
  (old fill was Photoshop content-aware over a block twice the size). Tool: `Claude tools/lama/` (`venv/bin/python
  lama_fill.py <image> <mask> <out>`, model `model/lama_fp32.onnx` from Hugging Face Carve/LaMa-ONNX). Master:
  `Assets/Zesty Paws retouch/Zesty Pause lab, type removed (LaMa, 7 Dec) 720x900.png`, mask `lama_mask_7dec.png`.
  Thumb = crop (0,40,720,760) to 1000x1000, live 7c7e823 (image links stamped `?v=20261207c`).
  - Tried and dropped: rebuilding the fur from the lab video (DYfG8SlkXSr): "esty" sits in the same place in every
    frame, and the patches from the moving letters came out blotchy. Photoshop Generative Fill can't be run from a
    script (ExtendScript's syntheticFill errors "not available"), and LaMa beat content-aware fill.
- "main page can we make the Hero gif banner instead have Treearc, she means business, rygg, fjord, veteran games,
  bikechain, cmbt, bskt, switch, sprout. please only choose clean visually aethetic images that dont clash with text
  overlayed on it" (frames replaced the same evening, see above): the flipbook is now those 10, in that order,
  `assets/img/banner/<brand>.jpg` (1800x1200). Every
  frame keeps its subject right of the wordmark (36% across or more at 1891x929) with calm photo behind the logo.
  The old 15 frames (frame-01..16.jpg) are deleted from the repo (in git history).
  - TreeArc: the business cards (`work/treearc/treearc-2.jpg`), concrete softened behind the cards so the first
    frame (the one the page waits for) is 507KB, not 780KB.
  - She Means Business: PewPew shoot 33317 (three women, two dogs), field widened left and top.
  - Rygg: IMG_5814 (the couple) with clean sky added top and left. Before, heads were cut and an arm sat by GOOD.
  - Fjord: Si Studio, centred. BikeChain: the Santini aerial switchback still.
  - Veteran Games: the VG site's own home hero (climbers on the wall), sky added on top so no head is cut.
    Every other VG shot had people right across the bottom left.
  - CMBT: the existing Volk Bar frame, sky added top and left so the arm and bar clear the wordmark (source kept as
    `Assets/CMBT/Volk Bar banner frame (old hero frame-13, 1800x1200).jpg`).
  - BSKT: Vanilla Cacao pack on orange (Best picks 04), orange carried on so the pack sits right. The old red frame
    had a hand under the wordmark.
  - Switch: thermal and vitality jars on the grey seamless, widened. The Alpha shot was dropped: the jar sat under
    APPLES and its base was cut off.
  - Sprout: the kid with the flower from the brand film at 0.2s (`Assets/Sprout/Sprout film frame 0.2s, clean
    (2048x1080).png`), background widened left and top.
  - Framing: frames anchor left on wide screens, so a 16:10 laptop trims the right edge instead of sliding the subject
    under the wordmark. They centre at 3:2 and squarer. Phones and upright tablets show a strip, set per frame with
    `--pos-m` / `--pos-t` in index.html (riders for BikeChain, Volk's face for CMBT, the label for BSKT). Checked
    frame by frame at 1891x929, 1440x789, 1440x900, 1024x768, 768x1024 and 390x844. Known gap: at 1024x768 landscape
    the wordmark is 19vw and still overlaps the Rygg couple and the CMBT bar. Fixing that needs a smaller wordmark.
  - Tools in `Claude tools/lama/`: `bgext.py` adds smooth backdrop (sky, seamless), because LaMa blotches big flat
    areas. `mirext.py` mirrors an out-of-focus background. `outpaint.py` is LaMa canvas extension, and
    `lama_band.py` repaints the mirror seam. `bskt_frame.py` makes the BSKT frame. `Claude tools/hero_frames.mjs`
    shoots each frame of the real hero at any sizes.
  - Recipes, as window x0 y0 w in source px: rygg `bgext IMG_5814 -1200 -800 6960` (hue 98-110, S>=25, V>=200).
    cmbt `bgext <old frame-13> -508 -338 2308` (100-112, 30, 180, fade 700, feather 72). switch
    `bgext "Switch thermal and vitality" -420 -80 2040` (0-180, S<=15, 200). vg `outpaint home-hero-poster 245
    -200 2758` (win 512). smb `mirext 33317 -198 -132 2198` (maxblur 1.5), then `lama_band` x 132-196 and y 84-134.
    sprout `mirext <film frame> -215 -100 1770`, LaMa on the top 102px, then `lama_band` x 187-251. bike: crop 0,0,1620
    of the 1920x1080 still. fjord: centred 3:2.

**Joey's calls, 7 Dec 2026: "studio page is cooked"**
- Two faults on the live About page, both from 2 Dec work:
  1. The values' phone rules (icon row + one panel, `.ga-vals-panel`) were deleted by accident when the old games
     styles were cut out by marker range: the phone block sat between those markers. Desktop then showed the phone
     panel under the strips (a second "Skilled Operators" hanging below them) and phones fell back to the cluttered
     accordion. Restored from commit 489d60d.
  2. Archivo sets wider than the squashed Helvetica / Coolvetica it replaced, so the hook ran into the photo top right
     and the closing statement touched the bottle. The statement column is now 56vw (`.ga-stage .ga-sq`), clear of
     both photos at every size.
- New check in `Claude tools/qa.mjs` (reported as clashSteps): a heading line running into a `.ga-float` photo, and the
  same heading visible twice on one screen. It flags both faults on the old live page and passes on the fix.
- Lesson: when cutting CSS by marker range, assert that nothing unrelated is inside the range, and re-shoot every page
  that shares the stylesheet at desktop and phone, not only the page being changed.

**Joey's calls, 2 Dec 2026 (night): Take five rebuilt as Good Apples 2000, values on phones, no orphans**
- Joey wanted an easter egg ("like a game of chess? tie it into strategy"), liked all three game ideas, and asked for
  it not to be hidden. A first page of stacked colour bands was "a bit slapsticky", "so blocky", "dumb claude shit".
  He asked for "retro windows inspired... lean into y2k", then "contemporary modern retro... retro done tastefully and
  aligns with a modern site", "pull only the best of the best references", and pointed out no research had happened.
- Research (2 Dec, in Chrome, measured): PostHog's desktop-style site, Poolsuite (the benchmark), ryOS, Playdate,
  Nothing; Windows 98 chrome from 98.css. Board: `Desktop/Good Apples/Web/Assets/Site previews/Take five references
  (2 Dec).png`. Spec: `Claude tools/play-spec.md`.
- `play.html` is now Good Apples 2000, a desktop inside the page: a plum desktop with a fine dither and the GOOD APPLES
  wordmark as wallpaper; icons (click once to open, Windows 98's "web style") for the three games plus Work and
  Contact; cream windows with a 1px ink outline and 6px corners (Poolsuite), the active title bar in Skin Green, a
  menu bar (Game / Help with real items), a status bar; windows drag by the title bar, minimise to the taskbar and
  close; a Start menu with a vertical "Good Apples 2000" banner, the games, Work / Studio / Contact and an About box;
  message boxes for results; a Gold Coast clock dated 2000. Pixel type for UI labels only (Pixelify Sans, open
  licence, `assets/fonts/pixelify-sans.woff2`); pixel icons drawn by `Claude tools/play_pixels.py`
  (`assets/img/play/`). Phones: icons in a row, one window at a time, full width. Code: `assets/js/play.js`; CSS block
  "Take five: Good Apples 2000" at the end of style.css. Linked from the "Take five" footer column on every page
  (play.html#xo / #chess / #apples open that window).
- Second pass the same night (Joey: "something about it still looks clauded, how do we dial that back"): the tell was
  sameness (one rounded outline on every control, pastel green on every state, a soft free pixel font, an empty
  wallpaper). Now: square corners; Windows 2000 title bars as a Core Green to Skin Green gradient with bold cream
  Tahoma (inactive ones grey); Tahoma drawn without smoothing for all UI type (the pixel font is gone); one-pixel
  bevels on buttons, raised squares on the noughts and crosses board until played, sunken status fields; the default
  button marked by a heavier border; the active taskbar button pressed with the checker fill; desktop icon names on
  plum chips; and the footer's green apple, ordered-dithered into four brand tones, centred as the wallpaper
  (`assets/img/play/wall-apple.png`, made by play_pixels.py). Headland photos were tried as the wallpaper first; dithered,
  their skies went green and they read as posters.
- Joey asked whether it should also live on Contact or About. Claude's view: About, not Contact (Contact has one job);
  keep the games on their own page and add a doorway at the end of About. Joey: "Yes, add it". The end of studio.html now
  has a strip of the Good Apples 2000 desktop (plum dither, the dithered apple peeking in from the right, the three game
  icons on plum chips, the taskbar with Start and a "Take five" tray); each icon opens that game on play.html, Start opens
  the desktop. CSS block "Take five doorway".
  1. Noughts and crosses: Minesweeper's head (two green 7-segment counters, You and Us) with the brand's smiling
     apple as the face button: "o" while you press, sunglasses when we win, straight on a draw, click it for a new
     game. The bot plays perfect minimax, alternates who starts, and keeps score in the browser. Proven: every human
     line, 7,935 games, 0 human wins (`scratchpad/xo_exhaustive.js` runs the bot's own code from play.js).
  2. Mate in two: r4r1k/pp4pp/1q5N/8/2Q5/8/5PPP/3R2K1 w, checked with python-chess (Qg8+ is the only winning first
     move, Rxg8 forced, Nf7 mate). Legal moves only, with dots (a move that leaves the king in check is refused, so
     the pinned f2 pawn can't move); drag or tap; a legal wrong move plays then slides back; Hint; move list in the
     status bar. Pieces from Noto Sans Symbols 2 (open licence, `assets/fonts/chess-pieces.woff2`).
  3. Bad apples: 30 seconds catching pixel apples in a pixel basket; a bad one costs three; countdown, time bar,
     best score kept; mouse, finger or arrow keys; pauses when minimised or the tab is hidden.
- Values on phones (Joey: the accordion "feels so text cluttered"): a short row of five colour squares with just the
  icons (the open one wider), and one panel underneath with the open value's name and line in its colour. Tap to switch.
- "orphan is ick" (the work title broke "SOME OF THE GOOD / ONES" on phones): every h1-h4 now balances its lines and
  copy avoids a lone last word (`text-wrap: balance / pretty`, end of style.css).

**Joey's calls, 2 Dec 2026 (late): headings, Coolvetica tried, Archivo chosen**
- Joey: Martin "isn't fan of the narrow helvetica... could we try coolvetica all caps? logo can stay as is". Coolvetica's
  free licence excludes web embedding (typodermicfonts.com/license), so it only showed where installed. Joey: "pick the
  closest websafe version please".
- Twenty free (open licence) grotesks were scored against Coolvetica letter by letter in caps (overlap of the rendered
  letters at the same cap height, `scratchpad/fontwork/fontscore.py`). Archivo at weight 700, width 90% won (0.888; then
  Geist 0.877, Inter 0.865) and it is the brand guide's own family (Archivo Narrow). Headings now use the Archivo
  variable file the site already self-hosts: caps, 700, `font-stretch: 90%`, letters closed up by -0.033em (the
  measured gap difference to Coolvetica). Block "Headings in Archivo" in style.css; workings in
  `Claude tools/type-spec.md`. The logo SVG is unchanged.

**Open (2 Dec 2026)**
- Joey to pick the home services photos from the sheet (one number per group), then swap them in (see below).
- Martin's verdict on the Archivo headings (the closest free match to Coolvetica).
- Take five: Joey's verdict on Good Apples 2000 (see the 2 Dec night entry).
- Martin's call on more or fewer case studies (fewer could use Performance Lab's big two-up cards).
- The 1 Dec "next up" (services as a reconnectmethod.fr list, the "hectic" hover thumbnails) is done: services A, live.

**Joey's calls, 2 Dec 2026 (evening): About page second pass, nav on every page, smooth scroll**
- Joey on the studio page: "top padding a bit excessive", the value photos "a bit random", "not sure about
  the healthy rituals full bleed image", the row of three steps "feels a bit lazy and claude defaulty", the
  sign-off "not needed at all", the facts line "dont really need this", and "theres no nav menu on about?".
- Now, top to bottom: crumbs; the hook with its four photos and the 2016 paragraph (tighter top:
  `.ga-studio-hero-area .ga-intro.ga-stage`, 28-64px, shared with contact); the values as five tiles; then a
  closing statement, "We would rather understand the business than collect a brief.", in home's studio-strip
  layout with four drifting product photos (Super Cubes, Take Me bottle, Switch Adrenal, Sprout;
  `assets/img/studio/close-a..d.jpg`) and the three steps run into one line under it, their names in black.
  The sunset band, value photos, facts line and sign-off are gone (photos binned).
- Values as tiles (Joey, 2 Dec late: "something way more interesting... more compact and interactive / visually
  interesting. Icons, animations"): five tiles edge to edge like the brand guide's colour swatches (Skin Green,
  Pulp White, Core Green, Accent Plum, Skin Green; hex in the guide, `Desktop/Good Apples/Brand Assets/
  Good-Apples-Brand-Guidelines.pdf`), each with an icon in the guide's hand-drawn marker style: a pencil
  (Skilled Operators), an eye (Honesty and Transparency), a full battery (Wellness Driven: "not running on
  empty"), the sun coming up over the water (Active Lifestyles: "outside most mornings"), the brand's smiling
  apple (No Bad Humans). Icons are generated by `Claude tools/value_icons.py` (wobbly marker strokes) and draw
  themselves in when the row is a third on screen (main.js section 21). Desktop: the tile under the mouse widens,
  shows its line and replays its icon (eye blinks, battery charges, sun rises, apple hops). Phones and tablets:
  a row you swipe through with the lines showing; a tap replays the icon. CSS block "About: what we work by".
  The old values list CSS (`.ga-values*`) and the values branch in main.js section 19 are now unused.
- Tried and dropped the same evening: "How we work" as a pinned sideways sequence (statement, then 01 / 02 / 03
  panels with giant pale numbers). Joey: "cooked". In his 1891px-wide Chrome it held the page for about two
  screens of scrolling and the panels looked empty. Don't bring back sideways scroll-jacking.
- Home intro: less air under the green ticker (Joey: "too much top padding"). It was ~320px at his 1891px
  window, now ~150px (`.ga-intro-area:not(.ga-studio-hero-area)`, end of style.css).
- Nav boxes (Work / Studio / Contact, the current page in black) are on every page now: studio, contact
  and the 20 case pages, not just home.
- Clicking Work (or any link to a section on the same page) glides there with easing instead of jumping:
  main.js section 20. Desktop uses ScrollSmoother's own `scrollTo`; a hand-made tween fought the smoother
  and snapped back, so don't go back to that. Elsewhere an eased 1.4s scroll; instant with reduced motion.
- Home work heading (Joey: "not sure on the small text and the padding space"): "Some of the good ones" is a centred
  Coolvetica title at clamp(30px, 3vw, 58px), smaller than the statement above, the "20 projects" count is gone, and the
  gap above it is smaller (~210px, was ~330px at 1891 wide). A 6vw left-aligned version was tried first; Joey: it
  "doesn't look visually appealing or balanced" (it fought the statement and broke the centred axis).
- Footer apples: on phones a tilted apple resting on the right wall poked out and let the page pan
  sideways. The apple layer now clips sideways only (`.ga-apples { overflow-x: clip }`).
- Home services photos: Joey asked for a bank to pick from. Sheet sent 2 Dec:
  `Desktop/Good Apples/Web/Assets/Site previews/Services image options (2 Dec).png` (B1-B12 Brand, D1-D10
  Digital, C1-C12 Content, M1-M12 Marketing; the photos on the site now are B1, D1, C1, M1). The source file
  for each number is in `Services image options (2 Dec) - file list.txt` beside it, one per line in sheet
  order (line 1 = B1, line 13 = D1, line 23 = C1, line 35 = M1). Waiting on his picks; crop each to 4:5 and
  swap both images in its row (`.ga-svcA-inline` and `.ga-svcA-fig`).

**Joey's calls, 2 Dec 2026 (later): contact rebuilt, no "kettle is on"**
- Joey: "contact page. similar kind of deal. doesn't need that much text", and "kettle is on doesn't make
  any sense to me. not a fan of that language". Don't use that phrase (or similar idioms) anywhere.
- Contact is now one big narrow-caps line ("Let's talk."), four drifting photos (Healthy Rituals lookout
  and mug in the pandanus, the ELMNT can on a rock, the BSKT pour; `assets/img/contact/`), the email
  address big, and phone / address / Instagram on one line. The old notes, hook and side column are gone.
- Studio sign-off now reads "Let's make something good." (was "The kettle is on."); its photos were
  renamed `signoff-a/b.jpg`. The home studio paragraph lost its "the kettle is on" sentence.

**Joey's calls, 2 Dec 2026: studio page rebuilt**
- Joey: "studio page needs work. its just all walls and grids of text. you got lazy there pal". Rebuilt
  from the home page's parts, top to bottom:
  1. Crumbs, then the hook as a narrow-caps H1 ("A small creative studio on the Gold Coast. Ten years
     in, still no account layer.") with four drifting photos (Volkanovski with the Volk Bar, Healthy
     Rituals coffee in the trees, the Kioni bottle on a rock, the Healthy Rituals headland), the 2016
     paragraph centred under it, and a facts line (Est. 2016 / Burleigh Heads / Kombumerri Country /
     Part of PeriscoPe).
  2. A full-bleed Healthy Rituals sunset with parallax (ScrollSmoother `data-speed="auto"`).
  3. The five values as the services list: the value in view lit, a pinned photo per value (superfood
     pour, glass coffee for transparency, beach yoga, the handstand, the ELMNT man with his dog).
  4. "We would rather understand the business than collect a brief." with three short steps (A
     conversation first / Made in the open / Handed over properly), trimmed from the old paragraphs.
  5. A sign-off ("Let's make something good.", was "The kettle is on.") with a Start a project box and two photos.
- Photos are pre-cropped in `assets/img/studio/` (sources: `Desktop/Archive/Healthy Rituals/Content/
  Shoot 1/Stills`, `Desktop/Archive/ELMNT/Content/06-24 - H3O Launch Shoot/Edited Photos`, and the
  CMBT and Kioni work images). The old values grid and the "How it actually runs" paragraphs are gone;
  their CSS (`.ga-studio-values*`, `.ga-studio-runs-area`) is unused.
- Superseded the same evening: 2, 5 and the facts line removed, 3 and 4 redone (see the evening entry above).

**Joey's calls, 1 Dec 2026 (night): home photos and services A vs B**
- Intro photos are real candid people from our work: the Veteran Games crowd cheering at the Ninja
  Wall (`Desktop/Veteran Games/Design Assets/Competitor Survey Email/Hero - Ninja Wall cheer (Darwin).jpg`),
  the grinning BikeChain rider, Healthy Rituals over coffee and running the headland. Rejected: the
  posed ELMNT group on the rocks ("defs not that"), the Outer Bound DJ film shot ("no not the dj shot"),
  Sprout mum and baby, Kioni beach, She Means Business (a cut-out on a graphic) and the Take Me smile. Studio photos are clean product shots
  (Joey: "nice clean product shots or mockups"): ELMNT can, Kioni box, Harvest & Halo bottle, Take Me
  tin. All pre-cropped in `assets/img/home/`.
- Both home statements are in the heading type now (Joey: "these Hs need to be all caps narrow whatever
  font we're using"): Helvetica Neue Medium caps squashed to half width, 7.2vw (15vw on phones), centred
  in a 58vw column. Markup: `.ga-sq` on the heading with the text in a `.ga-sq-in` span.
- Services: Joey picked A of the A/B (1 Dec 2026, "Keep A"); B, its mouse trail and the `?services=b`
  switch are removed.
- Joey, 2 Dec 2026: the "The studio / About us" row above the studio statement and the "What we
  actually do / Start a project" row above services were "rando" and are gone (services keeps a hidden
  heading for screen readers). About us now sits centred under the intro statement. The services rows
  dropped their "N services" label; Start a project is left-aligned.
  - A: reconnectmethod.fr's list: four numbered rows (Brand, Digital, Content, Marketing), one giant
    squashed-caps word each; the row in view in full colour and the rest at 15%. Each row lists its
    services, then copy and a Start a project link. A 4:5 photo on the right is pinned 120px from the top
    (ScrollTrigger pin) and swaps with a soft zoom/blur dissolve, not their colour-bar wipe. main.js
    section 19. On tablets and phones the photo sits inline in each row.
  - The old services list CSS (`.ga-service*`, `.ga-service-thumb`) is unused on the home page now
    (studio.html still uses `.ga-service-num`).
- Still open: Martin's call on more or fewer case studies (fewer could use Performance Lab's big
  two-up cards).

**Joey's calls, 1 Dec 2026 (evening): statements, cards, Zesty Paws and Switch**
- Statements (home intro and studio strip), rebuilt from theperformancelab.ca measured in Chrome
  (spec in `Claude tools/type-spec.md`). Joey: Martin "doesn't like scattered text... body should sit
  centred underneath", "who we are label not needed", "only like 2 images", "lets chat is like anchored
  to the footer". Now: statement centred, body centred under it, Let's chat under that inside the
  section, four work photos round each statement. The statement itself stays still; the photos scroll
  at 1.35x, 1.14x, 1.03x and 1.2x the page (their measured rates), main.js section 17. Photos hide on
  phones; at tablet width the body narrows to 24em so they never touch it. The intro's photos are
  people, not product (Joey: product shots "contradict the statement"): Sprout mum and baby, Kioni at
  the beach, She Means Business, Take Me's smile. The studio strip keeps its mix.
- Work cards: the ruled Performance Lab boxes (hairlines, + corners, 001 numbers) were tried and dropped
  (Joey: "too techy gridy... keep the motion but keep the og styling"). The original goods-grid look is
  back; the motion is theirs: each card rises from 90% and ~43% of its height lower, fitted to their
  samples (starts when its top is 1.25 window heights down, settled by half way, ease-out; later columns
  trail by 0.1 window heights). main.js section 18.
- Zesty Paws thumb (Joey: "can you not find a shot like this but without the type overlay?", "probs
  need product in it"): the Zesty Pause studio shot, a chocolate lab with the Hip & Joint Bites jar on
  orange, from @zestypaws Instagram post DYfHArZkTK3 (slide 1 is a video; its 720x900 cover was used).
  The "Zesty Pause" type was removed with Photoshop content-aware fill, scripted
  (`Desktop/Good Apples/Web/Assets/Zesty Paws retouch/caf3.jsx`; result `Zesty Pause lab, type removed
  (Photoshop CAF) 720x900.png`). Earlier picks rejected: the supplied "Figma photography (Sep 26)" set is
  AI imagery ("too ai"), and the customer review phone photo ("are you joking"). Nothing cleaner exists:
  Zesty Paws' own sites and Instagram only have type-covered versions of this shoot.
- Switch thumb: Joey's pick of three @switch_nutrition posts (CnF9HfyLmZu keto, CtpPOOxgE5_ thermal,
  CjrAqD1JZjw adrenal); the thermal tub, sharp and centred, is the thumb. Copies in
  `Desktop/Good Apples/Web/Assets/Switch/Instagram (Joey picks, 1 Dec)/`.
- Scripting Photoshop: run JSX through `osascript` with `do javascript` given the script TEXT (read the
  file as UTF-8), not a file reference, and keep files outside /private/tmp (Photoshop can't read it).

**Joey's calls, 1 Dec 2026: splash apple, home statements, black footer with apples**
- Splash apple (Joey: "too juicy and polished... still photorealistic and high quality, but less shiny";
  he picked a Granny Smith on a checkerboard): it is beam's "Green apple png fruit sticker" on
  rawpixel (image 6151331). rawpixel marks it personal use only; Joey: "we've agreed to manually give
  royalties to by beam". The 1300px copy had the checkerboard baked in, so it was cut out with
  macOS Vision (`Claude tools/lift_subject.swift`), edge colour cleaned, and fitted to the old
  apple's outline (widest at y 112, x 3 to 196 in the 200 x 224 box) so the bites still land.
  Files: `assets/img/splash/apple.webp`; sources in `Desktop/Good Apples/Web/Assets/Splash apple
  (beam, rawpixel 6151331)/`.
- Home intro and studio strip are big statements now (Joey: Martin "likes the bigger statement vibes,
  like jack nimble"; refs from theperformancelab.ca). Measured: 4.167vw, line height 1, -0.04em
  (spec in `Claude tools/type-spec.md`). Intro: "Who we are" label in a 13.9vw first-line indent,
  statement full width, small copy from the middle. Studio: centred, max 14em, Veteran Games crowd
  photo left and Kioni bottles top right (both hidden on phones). The intro statement now includes
  "We make design, content and campaigns the human way." (moved up from the small copy).
- Footer is a black block (green apples fall into it; green was the first pick, Joey changed it).
- Footer apples (main.js section 16, Matter.js vendored at `assets/vendor/matter.min.js`, MIT,
  loaded only near the footer): when a third of the footer shows, 7 apples (5 on phones) drop from
  just above the window, over the right end of GOOD PEOPLE MAKE, land on the type and roll off to
  the right (a small shove while touching the type), then rest on the base line. Drag and throw
  with mouse or finger. Reduced motion: they just sit on the floor. Sprite `assets/img/footer/apple.webp`.

**Joey's calls, 1 Dec 2026: home banner**
- "home banner gif is too fast": the flipbook holds each frame 900ms (220ms, then 450ms on 1 Dec; Martin, 2 Dec: "still too fast"), main.js
  section 04 (`FRAME_MS`).
- "zesty paws is out of place just remove": frame 15 (the Zesty Paws Black Friday banner) is out of
  the banner. It now has 15 frames; frame-15.jpg is deleted from the repo (in git history).

**Joey's calls, 24 Nov (late): Zesty Paws and Harvest & Halo images**
- Zesty Paws (Joey: "zesty paws hero could be far better pick. not the xmas baubals for starters"):
  - The card thumb and hero frame 15 are now our Black Friday homepage banner (cat and sheltie on
    charcoal and yellow, white doodles), not the Christmas one.
  - Thumb: a square from `ZPAU_WebHero_BlackFriday_HeroSection1_Desktop_2560x1440.jpg`, widened
    with the banner's flat charcoal (34,35,39) so no doodle is cut.
  - Frame 15 (removed from the banner 1 Dec): from the TextOverMedia 3840x2160 version, pets on the right so the wordmark gets
    the dark side. The art is set at 94% and 90px down on the flat ground, so no doodle is cut by
    the hero's parallax.
  - On phones the frame shows the dog (`object-position: 100%` in style.css). Every doodle was
    checked at 14 screen sizes.
  - The Christmas banner is still in the Zesty Paws gallery as one of the banners we made.
  - Source files: `Desktop/Zesty Paws/Black Friday - Nov26/Website Heroes/`.
- Harvest & Halo (Joey: "probs centre align that bottle"): the tube sat at 56% across in the
  thumb. The thumb is now a square cut from hero frame 08 with the tube dead centre, and frame 08
  itself is nudged from 51.5% to centre. The original lilac photo isn't on the Mac; frame 08 is
  the largest copy.

**Home rebuilt in the reference style (24 Nov, evening, vibe-preview branch)**
- Order now: hero gif, acid ticker, a slim intro row (one 23px line plus one small paragraph),
  the work grid straight away ("Some of the good ones", "20 projects"), services (dark, kept),
  the studio strip (the manifesto as three short columns with a "Let's chat" box), footer.
- The tall Bootzy statement, the tall manifesto and the giant footer email are gone.
- New footer on every page: small columns (Studio, Elsewhere, Sitemap, Say hello) and one big
  graphic line, "Good people make good things happen." Since 24 Nov it is in the squashed Helvetica
  (`.ga-foot-line`), no longer fitted. main.js section 15 (`.ga-fit`) is kept but nothing uses it.
- The floating back-to-top box is hidden (Joey's no-floating-buttons rule; it covered text on
  phones).
- Case study pages, studio and contact now match (Part E): crumbs, the name as the page title
  (squashed Helvetica since 24 Nov), then one short info row (hook as the single 23px line, copy in two columns, What
  we did, Year). No cover image (the square thumb was a repeat). After the gallery, "More
  good ones": the next four projects in home grid order. Studio's title is "Studio" (the old
  "Good people, good things." repeated the footer line). Green pill buttons are flat boxes.
- `Claude tools/case_layout.py` does the case page layout and the More rows; build_pages.py
  calls it after every build, so new pages from the kioni.html template come out the same.
- Shipped 24 Nov (evening): QA'd all 23 pages at 375x812 (phone), 1440x650, 1487x900 and
  1920x1080 with no overflow, hidden text or console errors; merged vibe-preview into main
  (stamp 20261124a), pushed, and checked the live home and CMBT pages.

**Joey's calls, 24 Nov (evening): CMBT is the Volk Bar shoot now**
- Joey: "why are the cmbt photos so dull? i swear there are properly edited versions", then
  "great shots but less staged and cringe", "should be a bunch of volk bar shoots" (sent the
  Volk-against-sky Choc Cherry shot) and "scrape the internet if needed".
- Why they were dull: the May 2024 Hydrate shoot JPEGs we used (`Best picks (Nov 2026)` 07 and
  14) are flat Lightroom exports (Contrast -30). Graded versions of that shoot and of the Dec
  2024 EMF athlete shoot are in CMBT's Drive: Retailer Asset Hub > Marketing Assets
  (Product_Shots: RTDs, Hydrate+, Preworkout; Lifestyle_Shots > Athlete_With_Product; Athlete_Content).
  Not used: Joey called the posed hand-and-can RTD shots staged and cringe.
- Now used: the 2026 Volk Bar campaign, from CMBT's public Instagram at its full 1080px (no
  bigger copy exists online; cmbt.com.au's Volk Bar bar shots are AI renders, `hf_` files,
  never use). Copies in `Desktop/Good Apples/Web/Assets/CMBT/Volk Bar 2026 (Instagram)`, named
  date_shortcode.
  - Thumb: Volk holding Choc Cherry against sky, square (the framing Joey sent).
  - Hero frame 13: a wide crop of the same shot, upscaled to 1800x1200 with fresh fine grain.
  - CMBT gallery: the two Volk portraits, the three flavour cards on black, the shoot behind the
    scenes and Volk on the production line, the fighter videos, the bars wall and the Volk Bar
    boxes at BMF. Out: the 2024 choc bar posters, the Hydrate+ IG pair and Fast Hydration.
- Copy (Joey, 24 Nov: "Yes, add it"): a third paragraph on The Volk Bar's 2026 launch with
  Volkanovski, 7-Eleven nationwide and the first-week sales record. Sources in content/SOURCES.md.
  It doesn't say which parts of the Volk Bar we made; confirm with Joey before claiming any.

**Joey's calls, 24 Nov (later): thumbs, hero gif, two new case studies, vibe**
- New square work thumbs (`assets/img/work/<slug>.jpg`, 1000px), all Joey's picks or approved:
  BSKT blue granola pour (2025 studio set), Kioni bottle on rock against sky, CMBT 2024 Hydrate
  cans with a hand reaching (superseded the same evening by the Volk Bar shot, see above),
  Harvest & Halo tube on lilac, TreeArc business cards, Outer Bound cold brew tray, Sprout tub on
  the peach podium (a square crop of the brand film at 24.5s, centred, bullets cropped out),
  Zesty Paws Christmas web hero (no text; swapped for the Black Friday banner later on 24 Nov), Veteran Games high-five (VG site gallery), Take Me
  our site design on red. Healthy Rituals: the woman in the trees for now.
- **Healthy Rituals banner:** Joey made a banner with the HR logo on a blurred background ("for
  find your creative platform or something"). Not found yet: checked Archive/Healthy Rituals
  (web, brand, paid), the Good Apples folders, Drive, the old good-apples.com.au Shopify store
  and the PeriscoPe site assets. A rebuild from `blur-img.jpg` was rejected ("that aint the
  one, its one ive made before"). Use his original only.
- **Take Me:** Joey says the TakeMe_Home website design IS the final design we did, which
  corrects the 18 Nov note above that called it the other studio's concept.
- **Rygg:** using Rygg's photos is fine because we are showcasing the packaging.
- **Sprout search (24 Nov):** no flash or studio photography found in Drive (Sprout Animations
  are text-heavy, the 2021 kitchen shoot and the Bilinga shoot are lifestyle, BOF Images,
  2023 campaigns). The film frame is the approved stand-in.
- Moving thumbs: ICONIC aura and Pharmacy Guild (square cut of the QSPP social animation from
  its clean first frame) play on hover; Fjord's six tee mockups and Super Cubes' characters
  loop like a gif while on screen. Files in `assets/video/thumbs/`; section 14 of main.js.
- Hero gif: frames 02, 06, 12, 13 and 15 replaced (BSKT red fan, Kioni hand-held duo, Outer
  Bound cold brew, CMBT Hydrate cans, Zesty Paws Christmas hero) instead of the Take Me
  billboard, TreeArc shopfront, SMB posters, Take Me phone and SMB poster.
- **New case studies:** Super Cubes (2020, packaging for frozen fruit purées for Woolworths)
  and Switch Nutrition (2021–22 rebrand), copy only from the Project Showcase deck; years
  from the Drive file dates. Media in `Desktop/Good Apples/Web/Assets/Super Cubes` and `/Switch`.

**Joey's calls, 24 Nov: case study galleries curated like a studio**
- Joey: "be mindful of what a design studio would do, look at jojestudio", "be tasteful and ensure
  content selections all compliment each other". Websites and decks go on a flat screen with padding on
  black or a clean blurred background, never raw full-block recordings, and no runs of text-heavy pages.
- Spec measured from jojestudio.com.au: `Claude tools/case-study-layout-spec.md`. build_pages.py now
  supports `frame` (a flat screen on a solid or blurred stage), `{"type": "stage"}` rows (2 or 3 flat
  pieces on one block) and `labels` (tiny padded corner text in the client's typeface).
- Imagery we did not shoot (Fjord, Rygg) is fine as a hero or thumb, but in a gallery it needs a design
  layer, e.g. labels (Fjord in Satoshi, Rygg in Space Grotesk). Their photos can also be used as blurred
  background layers. Fjord's homepage film is out (theirs).
- Pharmacy Guild: one block per film we made (Pharmacy has Evolved, the PAM explainer), no stills.
- ICONIC: the logo once (aura film), then palette and type tiles, then the guidelines site scrolling on
  a screen. Its photography belongs to the distributed brands and is never used.
- Rebuilt 24 Nov: veteran-games, rygg, iconic-beverages, zesty-paws, bikechain, fjord, cmbt,
  she-means-business, pharmacy-guild. The others (Kioni, BSKT, Healthy Rituals, Harvest & Halo, Outer
  Bound, Take Me, ELMNT, TreeArc, Sprout) were photo-led already and are unchanged.
- Vibe pass (Joey, 24 Nov): push the site towards Public Possession, Klasse Wrecks, Sound Metaphors and
  Plant World, adapted for a studio rather than a shop. All four measured in `Claude tools/vibe-spec.md`.
  Rolled out across every page on 24 Nov (evening); see the sections at the top of this handoff.

**Joey's calls, 23 Nov: service hover cards**
- No client label and no tilt on the card. It flips through several client
  images for that service "like a gif", and they must be "beautiful
  design/photography", not text-heavy.
- Done: each card flips through 3 to 5 images with hard cuts every 280ms, like
  the hero gif (section 13 of main.js; images are
  `assets/img/services/NN-K.jpg`, listed per row in `data-thumbs`). The card
  only opens once an image has loaded and only flips through loaded ones, so
  it never shows as an empty box on a slow connection (tested throttled with
  `Claude tools/thumbtest.mjs`). Images download four at a time, each
  service's first image first, and the hovered row jumps the queue; all at
  once, a slow connection opened no card within 7 seconds. The theme's cursor
  dot hides while a card shows, because over the green name it looked like a
  bite out of a letter.
- Rules for these images (every source is listed in
  `Claude tools/service-thumbs.json`):
  - Design or photography only. Never text-heavy screens, emails, ads,
    guideline pages or deck spreads. No cut-off words. No image used for two
    services.
  - Nothing unpublished. Check the private fact sheet's "Not for publishing"
    list first.
  - Only clients whose project page lists that discipline.
- Local QA: serve with `python3 "../Claude tools/serve.py" 4321` from this
  folder, not `python3 -m http.server`. The stock server queues only 5
  connections and drops some of the card images, which qa.mjs reports as
  errors.

**Where it's up to**
- The homepage (since 24 Nov): hero gif, acid ticker, intro row, work grid,
  services, studio strip, footer. Plus studio.html, contact.html and 20 case
  pages in work/ (built with Claude tools/build_pages.py and case_layout.py).
- It IS deployed, despite what this note said before 17 Nov:
  https://thisisperiscope.github.io/good-apples-website-2.0/ returns 200.
  GitHub Pages serves main from the repo root. Assets carry a `?v=` stamp
  (currently 20261124a); bump it in index.html, studio.html, contact.html
  AND in every work/*.html
  whenever CSS or JS changes, or phones serve a stale mix.
- Done 17 Nov (second pass, personal account):
  - Services regrouped to 10 across Brand / Digital / Content / Marketing,
    written from the real-work evidence in Notes, not the old site's six.
  - All 18 heroes cropped to 3:2 at 1600px into `assets/img/work/<slug>.jpg`
    (4.7 MB total). Every crop was eyeballed on a contact sheet: no cut faces
    or bad framing. Slugs are the kebab-case project names.
  - Work index rebuilt for all 18: 3 columns with the middle column staggered,
    2 columns under 1200px, 1 under 768px. Checked at 1440x650 and 375px, no
    horizontal overflow.
  - Eight project pages built and linked: she-means-business, healthy-rituals,
    kioni, bskt, harvest-and-halo, cmbt, sprout, outer-bound. The other ten
    render as unlinked `.is-pending` cards, because there is no sourced copy
    for them yet and nothing on this site is invented. No dead links remain.
  - `content/SOURCES.md` records, per project, where the copy came from or
    that there is none. Read it before writing any project page.
- Two faults found and fixed 17 Nov while checking every size:
  - **The reveal stalled on every desktop viewport.** ScrollSmoother drives
    scrolling from the GSAP ticker, so the window fires no scroll events while
    it runs and the `.px-fade-anim` sweep stopped after the first screen.
    Anything at or above 1200px with a fine pointer stayed invisible below the
    fold. It passed the earlier check only because that ran at 965px, where the
    smoother is off and native scroll events fire. The sweep now runs off
    `gsap.ticker` as well as the scroll listener; both detach once nothing is
    pending. **Lesson: verify above 1200px as well as below, or you are testing
    a different code path.**
  - **The header collided with content on short windows.** It floats with no
    background of its own, which only reads well while the hero fills the
    screen. It now slides away going down and returns on a solid band going up
    (`.is-stuck` / `.is-hidden`, section 07 of main.js), driven by ScrollTrigger
    so it is identical with and without the smoother. At the very top it is
    transparent exactly as before.
  - Verified with zero elements left hidden in view across a full-page sweep at
    1800x775, 1440x473 and 500x723, on the home page and on project pages.
    Note Chrome on macOS will not make a window narrower than ~500px; for a
    true 375px check use the in-app browser pane, and make sure it is VISIBLE,
    because a hidden pane fires no scroll events and no frames at all and will
    report everything as broken.

**Also done 17 Nov (later in the session)**
- `studio.html` and `contact.html` built. Both use real facts only: founded
  2016, rebrands 2018 and 2024, owned and operated by PeriscoPe, studio at
  1/76 Township Dr Burleigh Heads, and the five values from the showcase deck.
  No team names, bios or client counts, because none are sourced. No fake
  contact form either: a form with nowhere to submit is not usable.
- **The hamburger menu now works** (section 08 of main.js, section 21 of the
  CSS). It had to: Studio and Contact were otherwise unreachable from every
  page except the home footer. Full-screen black panel, closes on link click
  and Escape, and pauses ScrollSmoother while open (with the smoother running
  the body does not scroll at all, so `body { overflow: hidden }` does nothing
  on its own). The panel sits outside `#smooth-wrapper` so the smoother's
  transform cannot move it.
- The theme's hamburger active-state CSS assumed two bars while the markup has
  three, so the third bar was left sitting there and the cross came out as a
  `<`. Fixed, and the open state now inverts to a cream disc, because a black
  circle on the black panel was invisible.

**Checked and NOT yet checked (be honest about this)**
- Verified: the menu opens, closes, navigates and releases the scroll lock, and
  both new pages render, at 1440x473 with the smoother on.
- Verified 18 Nov: the menu and both new pages at 375px phone width and on a
  tall 1920x1200 window too (see "Done 18 Nov" below for how).

**Joey's calls, 18 Nov (fourth round)**
- **Outer Bound is cafe work only.** "outerbound music stuff do not include,
  just cafe related stuff." No record store, record launch, community record
  digs or other music material anywhere on the site, including galleries. The
  Run Club (the cafe's own run club), cafe merch, menus and the gift voucher
  are fine.
- **Splash:** "use an actual real etched apple" means deep-etched (cut out),
  and each bite gets "impactful subtle shake, zoom, and alternate rotations"
  with "very subtle apple crumbs". See "Done 18 Nov".

**Joey's calls, 18 Nov (fifth round): image freshness**
- **CMBT: no old shots.** "i swear you are picking like the most ancient
  outdated cmbt photos." The gallery is now all 2024 work from CMBT's own
  Instagram export (Drive, shared by CMBT in May 2025; copies in
  `Desktop/Good Apples/Web/Assets/CMBT/2024 Instagram (Drive)`), and the
  hero is the May 2024 Hydrate can-in-hand shot. The 2019-2022 shoot images
  in "Best picks (Nov 2026)" are not to be used on the site.
- **BSKT: the colour studio shots.** "all these suck for BSKT", "nicer studio
  shot images". The gallery is the 2025 studio set already saved in
  `Desktop/Good Apples/Web/Assets/BSKT` (bars on red, granola pours on
  yellow and blue, Davidson Plum on red earth, Dark Cocoa grid, Cinnamon
  Myrtle launch), not the 2021-22 shoot in "Best picks".
- Lesson for picking images anywhere on this site: newest and boldest first.
  Check the date before the content.

**Joey's calls, 18 Nov (eighth round): services, text reveal, streak, header**
- **Fjord hero, third go.** Joey: "fjord hero could be better", "theres just
  much better design forward product hero shots", "no not poolside". It is
  now Fjord's E12 render: the bronze Limfjord against terracotta tiles with
  raking sunlight. The gallery swaps its E12 slot for the D10 travertine
  render, so nothing repeats. **Lesson for Fjord: lead with the polished
  product renders, not lifestyle or film stills.** The new Limfjord Core
  renders are only 1125px wide, too small for a hero.
- **Services restyled.** Joey: "Hs are competing too much, too texty", "the
  count of services isn't really needed", "the list stuff is cool and how
  they hover on and off". The group names are now small green labels; the
  blurbs and counts are gone; the list runs full width; the row hover is
  unchanged.
- **Hover thumbs.** Joey: "maybe image thumbs on hover or something that
  correlate to services". A 4:5 project image follows the cursor, floating
  above it so it never covers the hovered row (section 13 of main.js).
  Mouse devices only. **Superseded 23 Nov:** the single image per service,
  its client label and its tilt are gone; see "Joey's calls, 23 Nov" at the
  top.
- **Text reveal.** Joey: "way more interesting and industry forward than just
  the stock fade up". Text blocks now reveal word-masked, line by line, with
  a slight tilt (section 03 of main.js and section 18 of the CSS); images
  keep the fade. `.ga-statement span` became `.ga-statement-sub`, because a
  generic span rule would hit the word spans.
- **1px streak above the ticker fixed.** The hero scrim ended a pixel short
  of the photo under the smoother's transform; the ticker now tucks 2px up
  over it. Checked clean at five scroll positions.
- **Overlay kept, on evidence.** Joey asked "do we even need the black
  gradient overlay?". Frames 02, 10 and 14 were shot with and without it.
  Without it, the cream GOOD APPLES and the context text all but vanish on
  the bright frames (white wall, pale sky, white ledge), so it stays,
  weighted to the bottom.
- **Sticky header rebuilt** (Joey: "a bit glitchy"). It had been doing four
  things at once as the logo landed: the ticker sliding under the
  transparent logo, the band fading in, the logo crossfading to black, and
  the padding dropping, then sliding away. Now:
  - Over the hero it stays transparent with a cream logo.
  - Scrolling down past the hero, it slides away looking exactly as it did,
    and takes its band only once it is off screen.
  - Scrolling up, it returns already on its band with a black logo.
  - It reads the hero's real position every frame (GSAP ticker), with a few
    px of hysteresis.

**Joey's calls, 18 Nov (seventh round): hero rebuilt, splash bites redone**
- **The hero was broken, and it was a real bug, not taste.** Joey: "black on
  black drop shadow", "lazy and shit", "you can remove filler if needed or
  redesign it". The hero wordmark was an `<h1>` and inherited the theme's
  black heading colour, so GOOD APPLES rendered black on the dark gif. Every
  automated check passed, because none of them looks at colour. **Lesson:
  look at the hero yourself, at the user's own window size (Joey's is about
  1490 wide), before calling it done.**
- **Redesigned, the "logo is the hero" way** (Joey: "look at industry gold
  standard bespoke logo transitions from hero to nav"; Gucci and Fergus are
  the usual references). Rules from Joey: the full bleed gif stays, and so
  does the ticker strip directly under it. Everything else was open.
  - The hero now carries one thing: a giant cream copy of the stacked
    GOOD / APPLES logo, bottom left, in the same `.container` as the header
    logo and with exactly its metrics in em. On scroll the whole lockup
    rises and shrinks straight into the header logo in one transform (eased
    out, scrubbed), then hands over to it. Same shape, so it lands with no
    jump: checked frame by frame either side of the hand-over.
  - Gone: the green bar, "A Human-Led Creative Agency" between the words,
    the rotator (section 10 of main.js removed), and every text-shadow. A
    scrim (bottom, top band, bottom-left corner) keeps the cream readable on
    light frames.
  - Context, small: "A human-led creative agency" (green), "Burleigh Heads,
    Australia", "Since 2016", bottom right on the logo's baseline on a
    desktop; above the logo on tablets and phones, where it fades within the
    first ~30px of scroll so the rising logo never crosses it. It lives in
    the hero and scrolls away with it (pinned, it ghosted over the ticker).
  - The header now stays transparent with a cream logo until the hero has
    scrolled out from under it, then takes its cream band and black logo.
- **Work section gap fixed.** "GOOD WORK, FOR GOOD PEOPLE" sat jammed against
  the dark services band because `.ga-work-area` had no top padding.
- **Splash:** "bigger slower bites", "gradually increase in size each bite",
  "less 3d bite effect and just direct bite etch into flat image", then the
  tooth marks "look way too unnatural and like repetitive cogs".
  - Flat cut-outs: the flesh layer (filter + second mask) is gone.
  - Side bites a third bigger (r 50 and 64), more spread out than the
    original 0.3s (see the second pass below for the current timing).
  - The apple grows with each bite (see the second pass below).
  - Bite edges are a handful of wide, shallow, uneven scoops with small
    ridges between them, re-rolled every visit, instead of seven small round
    teeth.
- **Splash, second pass (same day):** "overall be smaller from start to end,
  and also have heavier scale ramp ups", "the whole/more of the apple would
  get eaten", then "the top and bottom and thin core of apple should be
  left" and, of the old core, "this but much thinner".
  - The apple starts at min(28vmin, 180px) (was 44vmin / 300px) and grows
    1.26x per bite with a 1.12x punch: about 2x by the end, still smaller
    than the old start.
  - Bite count went 6 -> 8 -> 5 ("was hoping for less bites") -> **3**
    ("drags on for too long. just go less bites, and larger"): a big chunk
    off the right, then the left side down to the core, then the right, 0.6s
    apart. The last two carve the final core: the top with stem and leaf, the
    base, and a waist about 32 wide (the old core was 82). They stop short of
    the leaf (the right-hand ones sit low for that). The core then drops. The
    page now opens about 3.4s after load (it was about 5.5s with five bites).
  - Each bite tilts the apple once, away from the bitten side, by a fresh
    random 5.5 to 10 degrees, then eases back **without swinging past
    upright** (Joey: "its not meant to swing back past centre before
    settling"). It settles leaning slightly towards the side it tilted to,
    0.3 to 2.4 degrees, different every bite; as the bites swap sides the
    tilts alternate. Measured in the page: -6 to -2.0, +10 to +1.3, -7.6 to
    -0.4, +6.5 to +1.3, -7.4 to -2.2. The core then falls the way it leans.
  - Bites snap in with a hard ease-out: a springy ease made the big bites
    overshoot, so the apple looked as if it grew back.
  - Tried and rejected: eating the core from below until only the stem cap
    was left. Joey wants the classic core left at the end.
- Tools: `Claude tools/herorec.mjs` screenshots the hero after the splash and
  at chosen scroll positions (desktop with a fake mouse, or `WxHm` for a
  phone). `qa.mjs` and `herorec.mjs` used to start their "wait for the
  splash" on the blank tab before the page loaded, so they shot mid-splash;
  both now wait for the real page.

**Joey's calls, 18 Nov (sixth round): the three held pages go up**
- **Take Me Wellness: build it.** "as long as the copy isn't claiming we did
  the branding/packaging, then its fine." The identity and packaging were made
  by another studio before we came on, so the page claims only the Shopify
  store: proposal, wireframes, theme, page design and homepage banners, built
  with PeriscoPe's developers. Never write that we did the brand or the
  packaging, and don't call the store live. The `TakeMe_Home.jpg` website
  mockup and the phone mockups in `GIF Full Bleed` are that studio's concepts,
  dated before we started, so they are not in the gallery.
- **Rygg: build it.** "we did the work so we showing it." The page covers the
  website (2025) and the US packaging adaptation of the HEATE and KHULE tubes.
  The packaging files are marked confidential, so only the copy mentions that
  work: no packaging images until the US tubes are on sale.
- **Rygg hero replaced.** Joey: "rygg needs a better hero bro, that webby
  screenshot doesn't cut it." It is now Rygg's own campaign photo (two athletes
  holding HEATE and KHULE against blue sky), taken full size from rygg.au and
  trimmed to drop a flare at the bottom edge. Copies are in
  `Desktop/Good Apples/Web/Assets/Rygg/Site photos (rygg.au, Nov 2026)`.
  **Lesson: heroes are full-bleed photography, never a website screenshot.**
  Screens belong in the gallery.
- **Fjord hero replaced too.** It was also a homepage screenshot. A still from
  Fjord's homepage film went up first and Joey binned it: "fjord hero is
  trash", "fjord probably has the most beautiful shots out of all the
  projects, even video". It is now Fjord's own install photo "Hakea" (a man
  in a bronze Fjord bath under a spotlight, "10-12°" on the wall), and the
  gallery now shows their install photography (Alchemy Saunas, Si Studio,
  Limfjord renders) and a clip of their homepage film alongside our site, GIF
  ad and apparel. Sources are in `Desktop/Good Apples/Web/Assets/Fjord/Site
  photos (fjord.com.au, Nov 2026)` and `Assets/Fjord`. **Lesson: a video
  frame is never a hero; use the brand's best stills, at full size.** No other
  hero is a screenshot.
- **CMBT question closed.** Joey, 18 Nov: "yes anything cmbt we did". All
  CMBT work on the page is ours, including the 2024 Hydrate cans and the plant
  protein bar packs, so those images stay.
- **Pharmacy Guild: build it,** crediting Akin Agency for the QSPP animation
  ("just mention akin where suitable"). Shown: QSPP "Pharmacy has Evolved"
  and the PAM explainer. Only finished, delivered pieces; nothing from the
  2026 library that is still in production.

**Project pages and galleries (18 Nov, in progress)**
- **Veteran Games page built** (work/veteran-games.html), copy sourced from the
  2027 Partnership Report HANDOFF and written to the VG Tone of Voice sheet
  (all rows read 18 Nov). Its card on the home page is now a link.
- **Every built page now has a gallery** under the copy, Motion Sickness style:
  full-width shots and two-up pairs, with video loops (site scroll-throughs,
  film clips) that only load and play while on screen.
- **Pages and galleries are built by a script**, not by hand:
  `python3 "Desktop/Good Apples/Web/Claude tools/build_pages.py" [slug ...]`
  reads `Claude tools/site-pages.json` (copy for new pages, gallery source
  files, crops, alt text), writes the media into `assets/img/work/<slug>/` and
  `assets/video/`, writes or updates `work/<slug>.html` (new pages use
  work/kioni.html as the template), and links the home card. Edit the JSON
  and re-run rather than hand-editing gallery markup.
- **All 18 pages are built and linked** (18 Nov). No `.is-pending` cards
  remain. New on 18 Nov: Veteran Games, ICONIC Beverages, BikeChain, Fjord,
  Zesty Paws, TreeArc, ELMNT H3O, then Take Me Wellness, Rygg and Pharmacy
  Guild. Their copy comes only from the private fact sheets in
  `Desktop/Good Apples/Web/Project facts/` (not in this public repo).
- Years corrected from the fact sheets: Take Me Wellness 2025–26 (was 2024;
  its card moved up beside the other 2025–26 work), Rygg 2025 (was 2025–26).
- **Take Me Wellness, Rygg and Pharmacy Guild were held, then cleared by Joey
  on 18 Nov** (see "Joey's calls, 18 Nov (sixth round)" below). This README is
  public; keep client-sensitive detail in the private fact sheets, not here.
- Image choices made with care on the new pages: no disputed offers (the
  Santini percentage is unresolved, so that clip is out), no Nike press
  imagery (rights open), no staff names or headshots (TreeArc cards and team
  photos left out), 4:5 BikeChain statics only.
- Favicon and touch icon added (made from the splash apple); the console 404
  is gone.

**Next (as of 18 Nov, all 18 pages built)**
1. Per-service image thumbs (see "second round" below) can now cover nine of
   the ten services from built pages: Pharmacy Guild shows Video and Motion,
   Fjord and Zesty Paws show Email and CRM, ELMNT shows Decks and Sales
   Collateral. 3D and Product Renders still has no project. Ask Joey before
   building them.
2. Take Me Wellness: when the store launches, add real screens of it to the
   gallery (today it shows the homepage banners and brand imagery only).
3. Rygg: add packaging images once the US tubes are on sale.
4. Before showing Joey anything, check desktop, phone and 1440x650, and read
   the two faults above so they are not reintroduced.
5. Closed 18 Nov: the hero gif frames stay as they are. Joey: "take me is
   fine mate, i've already said this" (Take Me imagery is fine anywhere, as
   long as the copy doesn't claim the brand or packaging), and "business
   cards are fine for treearc", staff details on them are fine. No cleaner
   TreeArc image beat the cards, and the cards are back in the TreeArc
   gallery too. (Superseded 7 Dec 2026: the hero is now 10 brand frames, `assets/img/banner/<brand>.jpg`, see
   Joey's calls, 7 Dec afternoon.)

**Where things live**
- Hero contact sheet: Desktop/Good Apples/Web/Work hero picks (17 Nov).jpg.
  Rebuild it with Claude tools/build_sheet.py and hero-picks.tsv. Every path in
  the .tsv is a real file.
- Assets: Desktop/Good Apples/Web/Assets/<client>/
  - CMBT and BSKT: "Best picks (Nov 2026)"
  - Kioni: "Shoot originals (Drive)"
  - Fjord, Rygg and Veteran Games: site scroll videos and homepage stills
  - Rygg: "Rygg site scroll, no promo strip (18 Nov 2026).mp4" (the gallery
    video; the older scroll shows a dated promo bar), "Site screens (Nov
    2026)" (phone and desktop captures plus the orange and blue phone
    panels), "Site photos (rygg.au, Nov 2026)" (campaign photos, full size)
  - Sprout: brand video and frame
  - Pharmacy Guild: in Pharma; gallery stills in "Pharma/Stills (Nov 2026)".
    The QSPP masters are in Desktop/Archive/QSPP/Animation/01. Pharmacy has
    Evolved/Final Exports, the PAM explainer in Desktop/Archive/Pharmacy Guild
  - Take Me Wellness: Desktop/Archive/Take Me Wellness (homepage banners in
    Web/Assets/1.Hero Content)
- Heroes kept in client folders:
  - Veteran Games: Desktop/Veteran Games/Design Assets/VG Event Announcement
    Template/(Footage)/SAMPLE - Ninja Wall.jpg
  - Zesty Paws: Desktop/Zesty Paws/Supplied Brand Assets/Licensed Stock (Sep 26)/
  - BikeChain: ~/BikeChain/BikeChain Batch 1 Assets/04 Santini riding video (B1-10
    to 12)/Stills from full film (1080p)/
  - Healthy Rituals: Desktop/Archive/Healthy Rituals/Content/Shoot 1/Stills/DSC09248.jpg
- Tools (Desktop/Good Apples/Web/Claude tools/):
  - scrollrec.mjs records a live site scrolling, frame by frame, in headless
    Chrome. Pass kill-modals.js to strip popups.
  - shiftcheck.py checks the frames move evenly.
  - encode_scroll.py makes the eased mp4.
  - shot.mjs takes screenshots.
  - shotlist.mjs screenshots a list of pages in one go, phone or desktop,
    with CSS injected first (used to hide rygg.au's dated promo strip).
  - sheet.py and build_sheet.py make contact sheets.
  - qa.mjs: headless QA pass per page and size (overflow, hidden reveals,
    menu, console errors, a screenshot per scroll step).
  - splashrec.mjs: records a page load as a strip of screenshots, to play the
    splash through frame by frame.
  - herorec.mjs: the hero after the splash and at chosen scroll positions
    (`WxH` desktop with a fake mouse, `WxHm` phone).
  - The site is served locally on port 4321 (`python3 -m http.server 4321`
    from the repo; the in-app preview launcher can't read the Desktop, so run
    it from a shell and point `.claude/launch.json` at the URL).
- Session transcripts (either account):
  ~/.claude/projects/-Users-hypedesign-Desktop-Good-Apples-Web-Website-2-0/.
  The 17 Nov session is 3e89cdea-….

**Joey's calls, 18 Nov 2026 (both were open questions, now closed)**
- **"Skilled Operators", not the deck's "Expert Operators".** Used on the home
  ticker, the Studio values list and the manifesto. Do not change it back.
- **Phone number is 0450 534 610**, Martin Corr's, from his email signature.
  It is now on the Contact page, under the big email address and in the side
  column. Linked as `tel:+61450534610`.

**Joey's calls, 18 Nov (second round)**
- **The full bleed flipbook is the hero now.** The scattered image grid is
  gone from the home page: "not a fan of the scattered images for hero".
  The hero is 100svh of the cycling frames. (What sits on it was redesigned
  in the seventh round: see below. The rotator is gone.) The markup still
  uses `.ga-banner-img` and `.ga-banner-frames`, so the frame cycling and the
  no-smoother parallax fallback kept working untouched.
- **`assets/img/hero/*.jpg` are deliberately kept** even though nothing on
  the site references them. Joey: the scattered selects "are still a decent
  image reffo for general image selection taste for case study thumbs and
  whatnot". They are a taste reference, not dead weight. Do not bin them.
- **Flipbook pace is now 220ms per frame** (`FRAME_MS`, section 04 of
  main.js), up from 175. Joey, 18 Nov: "gif is a bit too rapid". It read fine
  as a mid-page band but felt frantic once it filled the screen.
- **Services section is dark and regrouped.** Joey: dark mode, and the flat
  list "feels a bit vanilla". It now runs as four discipline groups (Brand /
  Digital / Content / Marketing), each with its own sticky header column,
  blurb and count, beside its numbered rows. Hovering any row dims every
  other row in the section to 0.32 via `:has()`, turns the name and number
  green and slides an arrow in. Jack Nimble's own "What We Do" is dark with
  images, which backed the dark call; theirs is stacked blocks, which is the
  "bit basic" Joey means.
- **Per-service image thumbs are NOT in yet, on purpose.** Joey was open to
  them. Mapping them honestly against the projects' own discipline lists only
  covers 6 of the 10 services: Brand Identity, Packaging, Websites,
  Photography, Ad Creative and Print and Merch. Nothing in the eight built
  case studies demonstrates Email and CRM, Video and Motion, 3D and Product
  Renders or Decks and Sales Collateral, and putting a photo of a tote bag
  next to "3D and Product Renders" would claim work we cannot show. Ask Joey
  which jobs cover those four, then add all ten.
- Removed with the old hero: the scattered grid's hover and tablet Swiper
  slider in main.js, and the Swiper library itself (151K off the home page,
  it had no markup left to act on).

**Joey's calls, 18 Nov (third round)**
- **The ticker moved to sit directly under the gif hero.** Joey likes "the
  black moving strip beneath the full bleed gif, nice contrast", but "it only
  works when its white below it". Dark services straight under it killed that.
  Order is now hero (gif) -> ticker (black strip) -> statement (cream) ->
  services (dark) -> work. The strip gets the gif above and cream below, and
  services stays dark, separated. **Do not put a dark block directly under
  the ticker.**
- **One wordmark, not two.** Joey: the stacked nav mark and the full width
  hero mark were both on screen at once. The hero wordmark lives in a fixed
  dock (`#ga_wordmark`, section 23 of the CSS, section 11 of main.js) outside
  `#smooth-wrapper` and is flown into the nav slot on scroll. At the end the
  dock hides and the real header logo takes over, so only one mark exists at
  any moment. It reverses fully on the way back up. (Since the seventh round
  the hero mark is the stacked logo itself, flown as one piece: see below.)
  - It must live outside `#smooth-wrapper`: ScrollSmoother transforms
    `#smooth-content`, and a transformed ancestor makes `position: fixed`
    behave like `absolute`.
  - The header is pinned visible and transparent for the whole flight
    (`logo-pending`), or the mark would land on a header that had slid away.
  - It stays visible for 240px past the hero before it can hide again,
    otherwise the landing was snatched away the instant it happened.
  - **The target is measured with transitions suppressed.** The header's
    padding is transitioned, so a measurement taken mid-transition lands the
    mark off target. Since the seventh round the target is the header as it
    sits over the hero (not stuck), and the header stays that way until the
    hero has gone, so the hand-over happens there.
- **Work thumbs colour on hover again.** The ten unlinked cards had been
  locked to greyscale to flag they have no page; that rule had equal
  specificity to the hover rule and sat later in the file, so it won. Ten of
  eighteen cards never came to life and the grid read as broken. Lock removed.
- **Flipbook: 220ms a frame** (was 175). Joey: "gif is a bit too rapid".
- Joey on the hero copy, 18 Nov: "good work for good people or human led
  agency, or that green line, all can be adjusted / moved / removed if
  needed... not attached tho those, but appreciate some detailed contextual
  text or elements". So the strapline, tagline and green bar are all free to
  change; he just wants *some* supporting detail there. (Seventh round: the
  bar and rotator are gone; the detail is now three small facts beside the
  logo.)

**Done 18 Nov (Good Apples account, picking up from the team account)**
- **Bitten-apple splash replaces the percent counter** (section 01 of
  main.js, section 05 of the CSS, markup at the top of index.html; the splash
  only exists on the home page).
  - Joey's brief: "an apple being bitten into untill its gone, then a smooth
    way into the main page". Then "use an actual real etched apple" for "that
    motion sickness vibe". **"Etched" means deep-etched (cut out), not an
    engraving.** It is the real apple photo already on the current
    good-apples.com.au: `Desktop/Good Apples/Web/Brand Assets/Image 7.png`,
    exported to `assets/img/splash/apple.webp` (83 KB, preloaded in the head).
  - Six bites alternate sides until only the core is left; the core drops and
    the black opens out from the middle onto the hero (a radial mask driven by
    `--ga-hole`). Each bite lands with a shake, a small zoom punch, a tilt
    away from the bitten side and a few tiny crumbs (Joey: "impactful subtle
    shake, zoom, and alternate rotations... very subtle apple crumbs").
  - Seventh round: bites are now flat cut-outs straight out of the photo
    (no flesh layer), bigger, slower and edged with uneven tooth scoops; the
    apple grows with each bite. See "seventh round" below. The big right bite
    still sits low on purpose so it never touches the leaf.
  - Only the hero's first frame and the fonts gate the exit (it used to wait
    for all 16 frames, 3.5 MB, which held phones on the splash for 10s+). The
    flipbook already holds on frame one until the rest decode.
  - Full meal on the first visit per session (~5.5s since the seventh round); coming back to home in
    the same visit skips straight to the opening (~0.6s); reduced motion gets
    a plain fade. A 10s hard stop means nobody is ever left on black.
- **Work thumbs show in colour on phones.** They only coloured on hover, and
  touch screens never hover, so every card was grey on a phone. Now
  `@media (hover: none)` shows them in full colour.
- **Checked, with headless Chrome (`Claude tools/qa.mjs`)**: home, Studio,
  Contact and Kioni at 375x812 (phone emulation), 1440x650 and 1920x1200, with
  the ScrollSmoother path actually on at desktop sizes (the script fakes a
  mouse, since headless has none). No horizontal overflow, no reveal left
  hidden in view, the menu opens, covers the screen, closes on Escape and
  releases the scroll lock. Only console error: no favicon (404).
  The splash was played through frame by frame with `Claude tools/splashrec.mjs`
  at 1440x900, 1440x650 and 375x812, including the same-visit reload.
  Use these instead of the in-app browser when the session isn't on screen:
  a hidden pane stops animating and reports everything as broken.

**Open questions (owner: Joey)**
- ~~CMBT Hydrate can photos: did we design that can?~~ Closed 18 Nov: yes, all CMBT work is ours (Joey).
- Client OK needed for testimonials.
- No results for Good Apples-era projects.
- No team or studio photos.

## Layout

```
index.html            markup for every section
assets/css/style.css  all styling, numbered sections in the header comment
assets/js/main.js     preloader, smooth scroll, hero hover, banner flipbook, cursor
assets/fonts/         Archivo variable (OFL). Unused since 24 Nov 2026: the logo is
                      assets/img/ga-logo.svg (Helvetica Neue Bold, half width)
assets/vendor/        GSAP + ScrollTrigger + ScrollSmoother, Swiper
assets/img/hero/      hero grid thumbnails, cropped per subject
assets/img/banner/    10 brand frames (1800x1200) for the hero flipbook
images/               original uncropped source images
```

## Notes

- Layout and motion follow the Pixora "Design Studio" template; class names are
  kept from it so the two can be diffed.
- Smooth scrolling is GSAP ScrollSmoother, so anything needing parallax takes a
  `data-speed` attribute rather than bespoke scroll maths.
- The banner flipbook speed is `FRAME_MS` at the top of its block in `main.js`.
- Brand colours live as custom properties at the top of `style.css`
  (`--ga-black`, `--ga-green-light`).
- Creative direction (Joey's brief, 26 Aug 2026):
  - Design, structure and motion: a hybrid of motionsickness.company and the
    Pixora WordPress theme family (any Pixora variation, not one exact page).
  - Copy: Good Apples' own positioning, reworked, inspired by the tone of Motion
    Sickness and Jack Nimble. Nothing copied from either.
  - Motion Sickness: liked for copy, tone, positioning and design.
    Jack Nimble: copy, tone and positioning only; its design is "a bit basic".
  - Imagery can come from good-apples.com.au or Joey's Desktop.
  - Joey says Martin liked these two references (recorded 17 Nov 2026).
- Content sources for the full prototype (researched 17 Nov 2026):
  - Old good-apples.com.au copy is not to be trusted (Joey). Services should
    reflect real work from the inbox plus PeriscoPe's services, in a less nerdy
    voice. Good Apples is essentially a creative sub-agency of PeriscoPe.
  - Real work since May 2025, per inbox: websites/Shopify, email/CRM, packaging,
    brand identity, video/motion, ad creative, decks, 3D renders, merch.
    Email/CRM, decks and 3D aren't in the current six services.
  - Best case-study copy: Drive deck "Good Apples Project Showcase" (Sept 2025),
    and the Kioni case study PDF in Desktop/Good Apples/Case Studies. The Brand
    Deck case-study pages are lorem ipsum.
  - Hero-ready assets: Desktop/Good Apples/Web/Assets, Desktop/Archive/<client>,
    and Desktop/Good Apples/Web/GIF Full Bleed.
  - Strongest set: Healthy Rituals, Kioni, ELMNT H3O, Outer Bound,
    Harvest & Halo, Take Me Wellness, TreeArc, Seed Sticks.
  - Brand guidelines PDF is in Desktop/Good Apples/Brand Assets: Archivo Narrow
    Bold + Neue Haas Grotesk Display; Skin Green #9DC93B, Core Green #0D3B01,
    Pulp White #F3F2EE, Plum #40303A. The site currently uses #AAE060.
- Work section format (17 Nov 2026): like Motion Sickness, every project
  gets its own short page (a hook, the client, about 150 words, a hero video
  and images). There is no separate case studies section.
- Work list, per Joey (17 Nov 2026):
  - Out: Zinc Club, Caffeination, Seed Sticks (a fun ecom product, not work).
  - In: ICONIC, Veteran Games, Fjord, Zesty Paws, Bikechain, Rygg (whole
    website plus packaging), She Means Business, BSKT, Sprout, CMBT. Joey says
    BSKT, Sprout and CMBT were bigger jobs than the asset search suggested.
  - Light: Harvest & Halo (not much to show).
  - Hero standard (Joey, 17 Nov 2026):
    - Every project hero is a high-quality full-bleed photo or video.
    - No ad cards, fake mockups on white, AI or stock-mockup renders, or
      dated or amateur design.
    - Heroes can be brand or client photography ("even if it isn't photos we
      took ourselves").
    - Case study galleries show our strongest real work: photography, real
      packaging, websites, socials.
  - Contact sheet "Desktop/Good Apples/Web/Work hero picks (17 Nov).jpg"
    accepted by Joey as good enough for now (17 Nov 2026, v3). Heroes can be
    revisited during the build.
    - v1 rejected for CMBT, Zesty Paws, BikeChain, Kioni and Veteran Games.
    - v2 heroes:
      - Veteran Games: ninja wall event photo.
      - Kioni: shoot close-up, from Drive Kioni/Content/Shoot 1/Photos edited.
      - Zesty Paws: licensed stock of a dog in a field.
      - BikeChain: Santini SS25 film still.
      - Fjord and Rygg: live-site heroes.
      - Healthy Rituals: shoot still DSC09248.
    - v3 adds CMBT and BSKT, re-dug for real photography, packaging, web and
      socials ("best of the best", Joey):
      - CMBT hero: Volkanovski interview still (2022).
      - BSKT hero: Native Davidson Plum pouches (2022).
      - Shortlists are in Desktop/Good Apples/Web/Assets/CMBT/Best picks (Nov
        2026) (15 files) and Assets/BSKT/Best picks (Nov 2026) (13 files).
      - Kioni shoot originals are in Assets/Kioni/Shoot originals (Drive).
      - The live cmbt.com.au is a 2025 rebuild, not HYPE's design; don't use
        it. The live BSKT site still matches HYPE's 2022 design.
      - Closed 18 Nov: the CMBT Hydrate can photos (May 2024, from CMBT's own
        Drive) are our design. Joey: "yes anything cmbt we did".
  - Live-site scroll videos (1440x900, about 14–16 s each) are in
    Desktop/Good Apples/Web/Assets/<client>/ for Rygg, Veteran Games and Fjord.
  - Caveats found:
    - Zesty Paws pack renders were supplied by the client, not made by us.
    - BikeChain and ICONIC imagery is brand or press photography we treated.
    - Veteran Games event photos are Litl Creative's.
    - Real results exist for Veteran Games (2027 Partnership Report/HANDOFF.md)
      and She Means Business (SMB Final Report on Drive).
    - Sprout, CMBT and BSKT assets live mainly on Drive (HYPE folders).
  - Rygg: the old laptop/phone mockups are out of date (Joey, 17 Nov). The
    hero is now Rygg's own campaign photo (Joey, 18 Nov: no screenshot
    heroes), and the live-site scroll video sits in the gallery. A live-site
    scroll video works in any web project's gallery.
- Open questions (owner: Joey/Martin):
  - No results or numbers exist for any Good Apples-era project.
  - Client testimonials found in email need each client's OK before going live.
  - There's no Good Apples team or studio photography; PeriscoPe headshots exist.
- References stay as Motion Sickness and Jack Nimble (Joey, 17 Nov 2026). A
  wider board of 12 agency sites was built and set aside:
  https://claude.ai/artifact/XbQdqnJxgyHgCc13KKpGdB

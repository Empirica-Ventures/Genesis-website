# Genesis Education Solutions website

Static marketing site deployed on Vercel, with a small set of serverless
functions under `api/` for the password-gated team upload page
(`team-uploads.html`, which still uses the older `css/styles.css`; see
`.env.example` for its env vars).

## How the public pages are built

The public pages are **generated** from the Claude Design handoff
(`design_handoff_genesis_website`, `.dc.html` design components). Don't edit
the generated files by hand. Get an updated handoff and rebuild:

```bash
python3 -I tools/build-from-design.py <path/to/design_handoff_genesis_website>
```

That rewrites the page files, `dc/` and `assets/img/`, and leaves everything
else alone (`api/`, team uploads, `assets/images/` QR codes, `assets/files/`
PDF). Route map (design file → URL → file), defined in `ROUTES` in the script:
Home `/` index.html · About `/about` · Why PBL `/approach` · Program
`/program` · Projects `/projects` · Sample Project `/projects/sample`
(projects/sample.html) · Partners `/partners` · FAQ `/faq` · Contact
`/contact` · Thank You `/thank-you` · Privacy `/privacy` · Home Project Series
`/home-project-series` and the internal pages Genesis Ignite `/genesis-ignite`, the sales booklet
`/genesis-booklet` (design sources in `tools/pages/`). The internal Grade 4 page `/genesis-grade-4` is hand-written.

The handoff is sometimes split into several zips (Part 1 has the pages, later
parts only images). Unzip every part into the same empty folder so the
`design_handoff_genesis_website` folders merge, then build from the merged
folder. Since the October 2026 handoff, Privacy is no longer in the handoff:
its design source lives in `tools/pages/Privacy.dc.html`, and the build uses
any page from `tools/pages/` that the handoff leaves out. Edit that file to
change the Privacy page.

Content the owner asked for that isn't in the handoff yet is added by the
build, so it survives rebuilds: extra Projects page cards live in
`EXTRA_PROJECTS` in `tools/build-from-design.py` (inserted before "The
Formula", skipped if the design already has a project with that name).
Team members the owner added live in `EXTRA_TEAM` (id, name, title,
credentials), with the photo in `tools/extra-media/team-<id>.<ext>` (the
optimiser picks it up). `TEAM_SHOWN` sets who the About and Home team sections
show, and in what order; both pages use the same list so they always match.
Muhammad Hassan was added this way, and Wasi Imran (in the design's data but
hidden) was brought back. Muhammad Saqib was removed from the team (the owner
asked for it): he is out of `EXTRA_TEAM` and `TEAM_SHOWN`, and his photo is deleted.

The team cards on About and Home are poster-style portrait cards
(`patch_team_cards` in the build script, styles, animation and name sizing in
`tools/snippets/team-cards.js`): a 3:4 card on the Genesis theme (stormy teal
#0F6B66 deepening to dark teal, a Pacific blue #3BC0D5 glow behind the shoulder,
a faint moving grid), the person cut out of their photo's black background, **no
logo** (the owner asked for none), and at the bottom left a white pill with the role,
the name large and bold, and two lines of credentials (all of them on hover). The
text sizes follow the card's width (container query units), and the name's size
also follows its longest word, so a long name shrinks instead of breaking. The
photos are `assets/images/team-cards/team-card-<id>.webp` (outside `assets/img/`,
which the build wipes): 720×960 transparent cut-outs, head about 30% of the width,
head top at 11% of the height, face slightly right of centre (57%), reaching the
bottom edge. On both About and Home the cards animate (the owner asked for a creative, modern
animation, first on Home, then on About too; the script marks each card `data-tc-anim`): as each row scrolls into view its cards are unveiled from the bottom in
turn, a Pacific blue glow blooms, the person rises into the frame, a light sweep
crosses the card and the pill, name and credentials rise in; on a mouse the card
tilts in 3D towards the pointer with a glare that follows it. The reveal checks
positions on scroll, not IntersectionObserver (it never fires inside the page's
wrappers). Only transform, opacity and clip-path animate; reduced motion skips it.
For a new team member, cut their photo out (e.g. rembg
`isnet-general-use`) and frame it the same way. The cards were applied to the
built pages directly with the same patch, because the design handoff wasn't
available at the time. These were applied to the built
pages directly with the same patches and optimiser code, because the design
handoff wasn't available at the time; the next full rebuild produces the same
result.
The Formula card's "See inside →" link is replaced by a slide-to-open control
(`SLIDE_OPEN_HTML` in the build script, behaviour in
`tools/snippets/slide-open.js`): drag the knob, tap the track or press Enter,
and it opens `/projects/sample` through the normal page curtain.

Every Projects page card has a cover on top, with the name and description
below it (`patch_project_covers` in the build script, styles in
`tools/snippets/project-covers.css`). A project listed in `PROJECT_COVERS`
(name → optimiser image name) shows that mockup image; The Formula uses
`formula-manuals`. Every other project gets a Project Manual cover drawn in
CSS (grid paper, Genesis wordmark, orange arc, title, teal/coral/blue strip).
When the owner sends a real mockup, put it in
`tools/extra-media/project-<slug>.<ext>`, add it to the optimiser, and add it
to `PROJECT_COVERS`.

Every page gets the nav bar's glassmorphism and "liquid" hover highlight
from `tools/snippets/nav-liquid.js`, inlined in the head by `add_nav_liquid`
(called from `patch_page`): it restyles the design's `[data-nav-header]` as
frosted glass (and the search too: the round search button, the search
panel and its field are glass, over a lightly blurred page; the panel's
frosting sits on `[data-search-panel]` itself, because the design fades and
clips that element, which stops a blur on the card inside it) and adds one stormy-teal drop (white text on it) behind the desktop nav links that flows
to the hovered link with a soft overshoot and a gentle squash (kept small so it
never spills over the neighbouring links), then
shrinks away when the pointer leaves (a plain fade with reduced motion).

The nav's "Program" link is a click-to-open dropdown on every page (`tools/snippets/nav-dropdown.js`, added by
`add_nav_dropdown` in `patch_page`): it gets a dropdown arrow, and clicking it (or Space / Arrow Down) slides a
frosted-glass menu down under it with two pages, **PBL for Schools** (the Genesis Program, `/program`) and
**PBL for Parents** (the Home Project Series, `/home-project-series`, with a "New" tag). "Program" itself no
longer navigates; clicking it again, clicking outside or Esc closes the menu. In the mobile menu, tapping
"Program" slides the same two pages open under it (already open on either page). The design's runtime owns
the nav, so the snippet changes nothing inside it: the arrows are style rules, the desktop menu is our own fixed
layer (z-index 1005) and the mobile list is inserted after the link; clicks on "Program" are caught in the
capture phase, before the page curtain. The nav search also lists the page (`NAV_SEARCH_HPS`, added to SiteNav
in `patch_component`). Both were applied to the built pages directly with the same helpers, because the design
handoff wasn't available at the time.

Home Project Series page ("PBL for Parents"): `home-project-series.html` (`/home-project-series`) is a
**generated** page like the others, built from our own design source `tools/pages/Home Project Series.dc.html`
(not in the handoff; `ROUTES` has it). It uses the design runtime, site-motion, the shared SiteNav ("Program"
active) and SiteFooter, and the Program page's idioms, so the theme, overlapping sticky sections, reveals,
parallax and moving teal grid match the rest of the site: Pacific blue hero with the "Structured PBL" badge,
"At a glance" beam cards on teal, why PBL, the four steps (deliverable-style cards), the three age stages
(phase cards: Habitat Hero 4–6, Seed Keeper 6–8, Orbi and the Signals 8–10), "Everything you need is in the
book" (floating glass cards), family / Read. Guide. Cheer. / Tarbiyah, the six skills (Privacy-style cards with
pulsing dots), an order section and a parents' next-step band (not CtaBand, which is for schools). Content is
from the owner's parents brochure ("The Genesis BPL Program for Parents"). Each project is for one age group
and costs **Rs 1,000** (the owner's price): both order forms (this page's and the Programmes page's Home Schooling
tab) show each project's age group as a "For ages …" tag and its price, say so above the list, and show the running
total next to the picked projects; the total also goes into the order email (`Total`) and the lead's notes. To change
the price, edit `PRICE` (and the "Rs 1,000" text) in both pages. The order form (DownloadForm
styling, logic in the page's DCLogic) posts to `api/lead.js` as `form: 'order'` (file "Home Project Series
order"; phone also sent as `whatsapp`) and emails `hello@` through FormSubmit; either one getting through
counts as sent. Its photos are crops from the brochure in `assets/images/home-project-series/` (outside
`assets/img/`, which the build wipes); replace them with the original photos when the owner sends them. To
change the page, edit the design source and rebuild just that page, which needs no handoff (it reuses the
shared components already bundled in the built pages):
`python3 -I tools/build-from-design.py --page "Home Project Series"`. The Programmes page's Home Schooling
tab links to it.

Internal training page: `/genesis-ignite` (`genesis-ignite.html`) is the Genesis Ignite teacher training session,
one page reused for every school, built from the session's slide deck (28 slides; next session: Avicenna School,
Karachi, 05 January 2027) with no image slots apart from one training photo and QR codes. Design source: `tools/pages/Genesis Ignite.dc.html`. **Before each session** the
owner updates the school, date, day and facilitators in the `SESSION` block at the top of that file's
`<script type="text/x-dc">` (date or day left as '' are hidden), then rebuilds the page alone with
`python3 -I tools/build-from-design.py --page "Genesis Ignite"`. Keep the school name out of the URL and the page
title. It is `noindex, nofollow`, not linked from the nav or the search, and in `INTERNAL_PAGES` in the build script,
so it gets no "Explore our programmes" button. It has **no nav bar and no footer** (the owner asked for no nav).
The look is "exactly the reference's styling, in our colour theme" (the owner's words; a clean agency site):
`tools/snippets/ignite-theme.js`, which also holds the **slide change** (the next slide rises over the last;
`__gesDeckTransition`). **Light slides** are off-white with white cards and solid stormy teal feature cards, Pacific
blue pills and buttons, and large regular-weight headlines. **Teal slides** (`DARK`: objectives, components, prophetic
pedagogy, skills in action) have the headline on the left and, on the right, the boxes as plain features under a
four-part Pacific blue mark. **The window a box opens into** is restyled by the same file (flat off-white, teal for a
teal slide's box via `data-from`; heading left, content in white cards; no dark glass, grid, glows or big outline
lettering, which the Booklet keeps). A box with `data-zoom-img` shows that picture on the right of its window
(Scenario A in PBL or Not: `scenario-a.webp`, the owner's picture; set `img` in the scenarios list for others). **First slide** (`[data-igc]`): laid out exactly as the owner's cover reference (a marketing presentation cover) in
Genesis colours: the Genesis logo × the school's logo top left (`SESSION.schoolLogo`, a file in
`assets/images/genesis-ignite/`; change it with the school), "Genesis Ignite Training" large in Poppins, a Pacific blue
"Start the session" pill, "Presented by" (the facilitators) and "Presented to" (school, date), the training photo
(`hero.webp`) in a notched rounded shape on the right, two thin outline boxes, and a teal note card with a coral bell.
Slides are **moved with the keyboard** (the owner asked). At the owner's request there is no navigation bar on
the first slide, no on-screen arrows or slide numbers (on the deck or in an opened box) and no voice control. **No facilitator
photos** and no agenda boxes (the owner removed them). Subject Mapping has a wide training photo
(`assets/images/genesis-ignite/hero.webp`). No on-page instructions ("click to open", key hints): the owner asked for
none. Every arrow is the owner's arrow icon, `<i class="ges-arr">` (a CSS mask in `zoom-boxes.js`; it points left,
`data-dir="r"` right, `"ur"` up-right). The other images are the deck's two QR codes in
`assets/images/genesis-ignite/` (outside `assets/img/`, which the build wipes): `qr-best-experience.png` (the "Best
Experience" Padlet, in Section 01's Reflect box) and `qr-feedback.png` (the feedback form's me-qr link, in the Debrief
box). Each shows small in its box and large beside the text when the box opens (`data-zoom-split`).

It is a **tab deck** (`tools/snippets/ignite-deck.js`, added by `patch_page('Genesis Ignite')`): each `<section>` of
`main[data-ig-deck]` is one full screen, with **no bar at the top** (the owner asked for it to be removed), and on this page no on-screen
controls at all (the Booklet has a counter and ← / → buttons) (`data-ig-title`) at the bottom right. Arrow Left / Right (also Page Up / Down, Home / End, a finger swipe, the agenda links) move between tabs
with a slide in the direction of travel; the heading and boxes rise in each time. The URL hash follows the tab
(`/genesis-ignite#s04` opens Section 04). Each tab is zoomed down to fit the screen, so nothing scrolls on a laptop or
projector; phones narrower than 760px scroll inside a long tab instead. Two soft glows wander round each tab at random
in a loop (they don't follow the cursor). Sections follow the deck: first slide (school, date, facilitators), learning objectives, 01 The Best Class I Have Taught, 02 PBL or Not? (scenario cards A–G, then the key takeaway; an opened
card shows the verdict face down, a `[data-flip]` card with a "?", and clicking it flips it over: coral #F16356 for
Not PBL, Pacific blue for PBL; clicking again turns it back), 03 the seven components, 04 Four Corners (eight feature slips; opening one
shows PBL / IBL / STEM / ABL side by side), Tea Break, 05 Subject Mapping, 06 Grow with Genesis (prophetic pedagogy;
opening one shows the classroom component), 07 the ten 21st-century skills, 08 Skills in Action (assessment methods
and the frequency rubric), 09 Role-Play, 10 Debrief & Closing (feedback button to `/feedback`, Thank You).

Every box is a frosted-glass `[data-zoom]` box (`tools/snippets/zoom-boxes.js`, added for `INTERNAL_PAGES` by
`patch_page`). A box's description (`[data-zb]`) is hidden on the tab (unless it has `data-keep`) and shown when it
opens. **Boxes open on click** (or Enter / Space), not hover: hovering only lifts the box and charges a light bar
along its bottom. The box morphs out into a full-screen glass card (`data-zoom="blue"` gives a Pacific blue wash),
its kicker (`[data-zk]`), title (`[data-zt]`), text (`[data-zb]`) and any hidden extra (`[data-zx]`, e.g. a verdict)
rising in line by line over a big outlined number, zoomed to fit with no scrolling. The card is **dark teal glass**
(#0E4F4C → #062C2A, the owner asked for dark teal instead of stormy teal; blue boxes get a deep Pacific blue wash). It
grows out of the box with a transform only; its tint is solid while it moves, then the frosted blur (`.zx-glass`) switches
on and the tint thins to 88%, so the blur never slows the animation. On browsers that draw in software (no graphics chip,
detected from the WebGL renderer) the blur stays off and the card keeps its solid tint. While a card is open, Arrow Right /
Left switch to the next / previous box of the same section (with an "n / total" counter and ← → buttons); Arrow Right
on the last box (or Left on the first) closes the card. **No Close button** (the owner asked for it to be removed): Esc
or a click outside the card also close it.
A box with `data-zoom-frame="<url>"` opens a window with that page in an iframe and an "Open in a new tab" link: the
"Let's see your experiences" button under the Best Experience QR opens the Padlet
(`https://padlet.app/qr-code/s024w0ml1u3nvkcts58w?source=image`) this way. Padlet may refuse to be shown inside
another site; the new-tab link is the fallback. The script tracks boxes in a WeakSet, not an attribute, because the
design runtime copies rendered nodes with their attributes.

Keep the page light, so switching tabs and opening boxes stays smooth on school laptops and projectors: the tab
slide and the card animate only transform, opacity and clip-path (no `filter: blur`); the boxes, pills and name labels
have no `backdrop-filter` (they sit on white, so it showed nothing and cost every frame); the open card's grid drifts
as its own transformed layer (not `background-position`); and tabs that aren't on screen pause their looping
animations. Don't add blur filters or backdrop blurs back to anything on the tabs.

Section 09 (Role-Play) holds the owner's program document ("The Genesis Program", one-page PDF) **redesigned as native
content** that **opens in a window** from the section's "Open the Genesis Program" button (the owner asked for it to open in
a window, not sit on the page): the Gap
and Solution, the program, outcomes, team (Muhammad Saqib left out; photos are the team-card cut-outs), The Formula
manual (Stages 1–7 with its tables and worksheets), deliverables, assessment, roadmap and the answer / skills sheets.
The HTML sits between the `<!-- wt:start -->` and `<!-- wt:end -->` comments in the design source; styles, the sticky
chapter bar (`[data-wt-jump]`), the window and its behaviour are in `tools/snippets/ignite-walkthrough.js`. The content
stays hidden in the section and is copied into the window on opening. No close button with a mouse (like the other
windows): Esc or a click outside closes it, Arrow Left / Right step through the chapters and close it past either end,
up / down and Page keys scroll; touch screens get a back arrow. Edit the wording there when the document changes.

Tea break: the Break tab's "Start 15-minute timer" button (`[data-ig-break-start]`) opens the timer full screen: the
time in the centre inside an animated ring that runs down, with Pause / Resume (also Space), Restart and Minimise
(also Esc; it becomes a floating "Break mm:ss" pill that reopens it). At zero a warning screen takes over
(vibrant coral red, hazard stripes, a bobbing warning sign, "Teachers, you're being late!", "Please join us back.",
and a "Late by +mm:ss" count); "We're back" closes it and moves on to Section 05, "Another 15 minutes" restarts.

Internal sales booklet: `/genesis-booklet` (`genesis-booklet.html`) is The Genesis Program sales booklet as a slide
deck, built from our design source `tools/pages/Genesis Booklet.dc.html` (rebuild alone with
`python3 -I tools/build-from-design.py --page "Genesis Booklet"`). Internal like Genesis Ignite: `noindex`, not linked,
no nav or footer (anyone with the link can open it). It reuses the Ignite deck and zoom boxes (same background
animation). One tab per subject, in the order the owner asked for: cover, the booklet's three content pages (Gap,
Solution, real PBL, Who We Are, Program, Why it works, Outcomes, Why Genesis, Team), then The Formula **project manual
as it is** (the owner asked for a wide vertical scroll: page images one under another, `data-ig-scroll`; up / down and
Page keys scroll it, Page at either end and left / right change tabs), then Deliverables, Assessment and Roadmap (after
the project, the owner's order), then the back cover. The Roadmap tab is a **front-seen 3D rotating slider** (the owner's reference): seven cards on a ring on dark teal,
with floor reflections; it turns one step every 3 s, waits under the mouse, and a drag, swipe, card or dot click turns
it (`[data-bk-ring]`, in `booklet.js`). The team tab uses the Home page's poster cards
(`team-cards.js`), and `tools/snippets/booklet.js` replays their entrance on every visit. Muhammad Saqib is left out.
Slide changes **zoom in with a blur** (the owner asked): `__gesDeckTransition` in `booklet.js`, used by the deck if a
page defines it (Genesis Ignite keeps its slide); without a graphics chip the blur is skipped and only the zoom plays. The Solution tab shows the Projects page hero's stack of four manuals (`manual-stack.webp`, a copy of
`project-manual-stack`) floating on the right of the text (the owner asked for it). The cover has no single photo: a **collage of instant-photo prints** (the owner's reference) covers the right side from
top to bottom, mixing certificate-day, training and home-project photos from the site (`[data-bk-collage]`; copies in
`assets/images/genesis-booklet/collage/`, cropped only, never altered; `training-04` is not used).
Each box on the Program Deliverables tab has a relevant photo (`deliver/*.webp`). Images are in `assets/images/genesis-booklet/` (outside `assets/img/`). The student's book is called the **Project Manual** here, not "Student Booklet" (the owner's wording, though their PDF says Booklet).

Internal Grade 4 page: `/genesis-grade-4` (`genesis-grade-4.html`) is the Grade 4 PBL Projects Summary as a
**hand-written scrolling page** (not built; edit the file directly), designed to the owner's reference: a rounded hero
panel with "Projects are Structured and Composed by", a line on the production protocols, and Muhammad Adil's and
Hasnain Murad's animated team cards (the Home page's `team-cards.js`, inlined: copy it again if the snippet changes);
a feature row; the five production stages (from the About page) beside a photo; the six projects as cards, each
opening a window (`<dialog>`: Esc, click outside, or the back arrow on touch) with the driving question, full summary
and topics; and a subject strip. Internal (`noindex`, not linked). The project wording is the owner's PDF's,
unchanged. The Urdu passages of Hamari Kahaniyan are **images cut from the PDF**
(`assets/images/genesis-grade-4/urdu-*.webp`), because text extracted from it comes out scrambled; don't retype them.

The Home page's school-logo strip gets hover cards from
`tools/snippets/school-cards.js` (added by `patch_page('Home')` via
`add_head_script`): hovering a logo (mouse only; the design's strip already
pauses) pops it up in a card with the school's name, from the logo's alt text,
and its city (`CITY` map in the snippet, default "Karachi"). The card is a
fixed layer at z-index 1001, above the page's z-index 1000 wrappers, and closes
on scroll, resize or drag.

The Home page's "The Gap" question ("Can your students explain…") slides into
view when it scrolls into view: each word rises out of its own mask, line by
line, and the caption fades up after it (`tools/snippets/gap-slide.js`, added
by `patch_page('Home')`). The motion is an overlay over the design's own
(transparent) text, so line wrapping and screen readers are unchanged; with
reduced motion it is skipped.

The Home hero (`tools/snippets/hero-slide.js`, added by `patch_page('Home')`)
animates once the intro video fades out or the page curtain lifts: its text
(eyebrow, headline lines, "through structured" via its inner h1, paragraph,
both buttons, the three ticks) and the photo collage slide into view piece by
piece, each rising out of a mask at the bottom of its own slot. It is driven by
style rules the snippet owns, removed once it has played, so hovers and layout
stay the design's; with reduced motion it is skipped.

Right under the Home logo strip, `tools/snippets/home-statements.js` adds a
teal statements band (our own `<section data-ges-statements>`, inserted after
the design's *rendered* "Partner Schools" section, the one with
`data-dc-tpl`; inserting into the raw template made the runtime render a
second, frozen copy). Its #0F6B66 background gets the design's moving teal
grid from `site-motion.js`, like every teal block, so it has no grid of its
own. It loops through seven statements (`CARDS`: Structured Project-Based
Learning for Grades 4–8; Nurturing 21st-Century Leaders; Sits inside your
curriculum; No extra classroom needed; Designed around National Curriculum of
Pakistan SLOs; Real-world application of what students learn in their class;
Tarbiyah with Learning). Each enters from its own side in turn (left, bottom,
right, top, then round again; `data-dir`), holds 0.5 s (`HOLD`) and leaves
out the opposite side. The background colour changes with each statement
(stormy teal #0F6B66, Pacific blue #3BC0D5, vibrant coral #F16356, in turn;
`BG`): a colour layer wipes in (0.55 s, quicker than the text) from the statement's entry side, below the moving
grid. Its height is the tallest statement at the current
width plus equal space above and below (`fit()`). It plays while on screen
and pauses when scrolled away. Screen readers get the statements as text; with
reduced motion they are shown stacked.

The Partners page's "Genesis Ignite" training photos are a glass carousel
(`patch_partners_carousel` in the build script; `tools/snippets/partners-carousel.css`
and `.js`) instead of the design's pop-up mosaic with "Show all photos": every
photo (the design's 8 plus `restN`) sits in a frosted-glass card (no colour glow
behind the strip: the owner found it odd) shaped to the
photo's own aspect ratio (the build reads each optimised `assets/img/training-*`
file, so nothing is cropped; the owner asked for this), with frame heights
varying in turn (`GC_HEIGHTS`; very wide photos kept shorter). The list is rendered twice so the strip loops without a seam; it glides
right to left, stops while the mouse is over it, follows a mouse or finger drag
(then coasts and carries on), moves with the arrow keys when focused, and rests
offscreen. With reduced motion it doesn't glide but can still be dragged.
**The owner calls the old mosaic "the design style with image pop-up".** If
they ask for it back, set `PARTNERS_GALLERY = 'mosaic'` in the build script and
rebuild (or, without the handoff, restore `partners.html` from before PR #59's
carousel commit); nothing else needs changing.

Genesis Ignite has a stormy teal background (#0F6B66) on its full-width wrapper
with the section itself transparent, as in the page's hero, so the moving teal
grid covers the whole band
and less space above and below than the design (`patch_partners_ignite_style`:
the design doubles the padding; both photo sections now use only the section's
`clamp(40px, 5vw, 72px)`). Right under Genesis Ignite, the Partners page has a "Genesis Certification
Days" section (`patch_partners_cert`, `CERT_SECTION`), on the Pacific blue
background: the same heading layout
and the same glass carousel, with the owner's photos from the certificate
ceremonies. Genesis Ignite (teacher training) and the certification days are
separate programmes, so keep their photos apart. The photos are
`tools/extra-media/cert-NN.jpg` (encoded by the optimiser with `CERT_BOX`,
looked up as `cert-NN`), shown in the order of `CERT_PHOTOS`; to add one, drop
it in as the next `cert-NN`, add the number to `CERT_PHOTOS`, and rebuild. The
carousel script handles every `[data-gc]` on the page, each on its own. The
section was applied to the built pages directly (same patch and optimiser
code), because the design handoff wasn't available at the time.

The Approach page's "The Difference" comparison is two pricing-style cards
(`patch_approach_compare` in the build script, styles in
`tools/snippets/approach-compare.css`) instead of the design's table: "A typical
activity" on the left (coral ribbon, red crosses), "A Genesis project" on the
right (teal ribbon, green ticks, "See a sample project" button), and the
subjects (`rows[].k`) in the centre between them, outside the cards, under a
"VS" badge. The three columns share one grid (subgrid), so each subject lines
up with its row in both cards. On phones the cards stack and each row shows its
subject as a small label. The rows still come from the design's `rows` data.

Download form leads also go to the owner's WhatsApp: the build patches
DownloadForm (in `patch_component`) to POST the details to `api/lead.js`,
fire-and-forget, next to the FormSubmit email. `api/lead.js` sends them with
CallMeBot using the `CALLMEBOT_PHONE` and `CALLMEBOT_APIKEY` env vars (see
`.env.example`); without them it skips the WhatsApp step.

The download form (DownloadForm, on Program, Thank You and the Sample Project
page) asks for six required fields, in the owner's order: Full name, School
name, City, Phone number, WhatsApp number, Email (`DOWNLOAD_FIELDS` and
`patch_download_fields` in the build script, called from `patch_component`).
Phone and WhatsApp need 10+ digits, the email must look valid, and the first
missing field gets focus. The note under it reads "You can download the sample
project after filling in this form. We'll reach you later on WhatsApp." (the
Company Profile forms say "Fill in this form and we'll send you the Genesis
Company Profile." before the WhatsApp line). City and WhatsApp go to FormSubmit
and `api/lead.js`; the lead stores the city in its `area` column (shown as
"City / Area" in the leads portal) and the WhatsApp number in `whatsapp`
(its own portal column, and the "Reply" link in the WhatsApp alert).

Programmes page: `products.html` (`/products`) is hand-written, not generated by
the build (the build leaves it alone), in Lato only (900 for headings), with a plain
teal hero (no grid). It has the site's own nav bar (search, mobile menu, mobile bottom bar,
cookie notice, page curtain) and footer, borrowed from the built `privacy.html` by
`tools/products_nav.py` into the `<!-- site-nav:head -->` markers and the
`<!-- site-nav:body -->` markers (after `<main>`: the nav is fixed, so it still sits at the top);
the build runs it after every build, or run `python3 -I tools/products_nav.py` by hand. The
page's own content stays outside the design runtime's `<x-dc>`, and the sticky tab bar
docks just under the floating nav. Panels are `#panel-<tab>` so a `#tab` link doesn't make the
browser scroll down to them. The nav's links don't include the page; every public page links to it with a
floating "Explore our programmes" button (`tools/snippets/products-fab.js`, added by
`patch_page` via `add_head_script`): it pops up from the bottom once the intro and
curtain are gone, then stays fixed near the bottom, centred, above the design's
mobile bottom bar and the cookie notice, and steps away while the search or mobile
menu is open. The button was applied to the built pages directly with the same
helper, because the design handoff wasn't available at the time. Switching tabs is
animated: a teal highlight slides to the new tab, the old content slides out and the
new slides in from the side you moved towards, its cards rising in one after another
(instant with reduced motion; a direct `#tab` link opens without animation). Four tabs, each with its own
link (`/products#genesis-program`, `#home-schooling`, `#madaris`,
`#teacher-training`): the Genesis Program (summary of the site's program content;
"Project walkthrough" goes to the existing download form at
`/projects/sample#download`), Home Schooling (one child, the parent as instructor;
order form with Habitat Hero ages 4–6, Seed Keeper 6–8, Orbi and the Signals 8–10,
each with a quantity), Madaris Training and Teacher Training (school training apart
from the Genesis Program's PBL training), each with a meeting-request form. The forms
post to `api/lead.js` as `form: 'order' | 'madaris' | 'training'` (saved for the
leads portal, sent to WhatsApp) and email `hello@` through FormSubmit; either one
getting through counts as sent. In the portal an order keeps the address in "City /
Area", the ages in "Grades" and the projects × quantity in "Notes"; the training
requests keep the madrasa / school in "School" and the preferred meeting in "Notes".

Leads portal: both the download forms and the Contact ("Book a walkthrough")
form POST their details to `api/lead.js` (the Contact patch is
`patch_contact_lead` in the build script), which saves each one as a private
JSON file under `leads/` in the Vercel Blob store (`api/_leads.js`; it falls
back to an unlisted public file if the store refuses private files). The
password-gated page `team-leads.html` (same team password as team uploads)
lists them from `GET /api/leads`, with search and a CSV download
(`?format=csv`). `/api/leads` also accepts `Authorization: Bearer
<LEADS_API_TOKEN>` so Claude can read the leads to update the owner's leads
sheet artifact.

How it works, so it stays pixel-identical to the design:
- Pages run the design tool's **own runtime** (`dc/support.js` + React 18.3.1,
  self-hosted, matching the runtime's integrity hashes). So every layout,
  animation and interaction (nav search, intro video, page curtain, scroll
  reveals, ring carousel, roadmap, forms…) is the design's exact code.
- Shared components (SiteNav, SiteFooter, CtaBand, DownloadForm) are bundled
  into each page (`window.__resourceBlobs`), so nothing is fetched at load
  time. Scripts, styles, fonts and hero images are preloaded.
- Performance-only patches, listed in the script's `patch_*` functions:
  - The curtain recognises clean URLs.
  - Poppins is self-hosted instead of a Google `@import`.
  - The teal-grid drift uses a GPU transform instead of repainting `mask-position`.
  - A SiteNav `componentDidUpdate` guard stops a console error the design throws.
- Verify a rebuild against the design: screenshot both at 1280px and 390px
  and diff them. Page heights must match, and differences should be limited
  to image re-encoding and animation timing.

## Images, video and fonts (keeping it fast)

`tools/optimize-design-media.py` (run by the build) writes `assets/img/`:
- **Sizing:** each image is sized to the largest it is ever drawn, from
  desktop at 2× retina to phone at 3×, including hover pop-outs. Sizes are in
  `DISPLAY`; re-measure if a layout changes.
- **Photos:** WebP quality 90, or the untouched original JPEG when that's smaller.
- **Logos and graphics:** lossless WebP, or WebP q95 with full-quality alpha
  when over 40 KB.
- **Duplicates:** byte-identical photos (the design reuses photos across the
  Home reel, Program ring and Approach hero) become one cached file.
- **Code-built paths:** paths the page code builds at runtime go through
  `window.__gesImg(name)`.
- **Intro video:** H.264 re-encode at 1080p. Since December 2026 the intro is the owner's own
  logo animation (icon fills in piece by piece, then the text slides out from behind it), from
  `tools/extra-media/genesis-intro.mp4`, which the optimiser uses instead of the handoff's video.
  The site enlarges the intro to cover the screen and crops its sides (a phone shows only the
  middle ~60%), so the logo in that file is only 1050 of 1920 px wide; keep any replacement's
  content inside that middle area.
- **Fonts:** Lato 300/400/700/900 + italics and Poppins 700 are self-hosted
  in `assets/fonts/`. Lato uses the hinted builds Google serves to Windows,
  so text renders as with Google Fonts everywhere. Don't add Google Fonts back.
- **Caching:** `vercel.json` caches `assets/img/` for 30 days, `assets/fonts/`
  for a year and React for 30 days. Every file in `assets/img/` has a hash
  of its bytes in its name (`team-adil.89226e12.webp`), so a changed image
  automatically gets a new URL and nobody sees a stale copy. Code that builds
  image paths at runtime looks them up by the unhashed name via `__gesImg`.
- **New images:** the optimiser only processes images listed in it (`DISPLAY`,
  the team list, training photos, `SCHOOLS`). When a handoff adds an image,
  such as a new team member's photo, add it there, then check that the built
  pages don't request any missing `/assets/img/` file.
- **Photos from outside the handoff:** training photos the owner sends
  separately go in `tools/extra-media/` as `training-NN.<ext>`. The optimiser
  uses them for any number the handoff doesn't include (a handoff photo with
  the same number wins). Partners photos 23–37 come from there; 35–37 aren't
  in the design's list at all and are appended by `EXTRA_GALLERY` in the build
  script. The build leaves any gallery photo with no image out of the Partners
  "Show all photos" list instead of showing a broken image (none at the moment);
  add the photo to `tools/extra-media/` to bring it back. Photos 31 and 34–37
  were applied to the built pages directly with the same patch and optimiser
  code, because the design handoff wasn't available at the time.

Old URLs (`/why-pbl`, `/case-studies`, `/sample-project`, `/team`, `/terms`,
`/education-solutions`, `/projects/the-formula`) permanently redirect to their
new pages in `vercel.json`, and `cleanUrls` redirects any `*.html` link.

## Deploying

Vercel project `genesis-site` (team "ultrafay's projects"). Pushes to `main`
*should* deploy to production (genesiseducation.solutions), but its GitHub
link has been unreliable. If a merge doesn't appear in Vercel's Deployments
list, trigger the project's deploy hook (Settings → Git → Deploy Hooks) with a
POST, or check the Git connection and the account's GitHub login under
Account Settings → Authentication.

## QR codes

QR codes for this project (business card, feedback form, etc.) are
generated with **[QR Code Monkey](https://www.qrcode-monkey.com)**'s custom
PNG endpoint — no account or API key needed, it's a plain GET request.

### Where they live

`assets/images/qr-code-<purpose>.png`, e.g.:
- `qr-code-business-card.png` — encodes `https://genesiseducation.solutions/assets/files/business-card.pdf`
  (printed on business cards). That old path now forwards to the main link,
  `/assets/files/company-profile.pdf`, so both always serve the same PDF.
- `qr-code-feedback-form.png` — encodes the old feedback Google Form URL
  directly (already printed; leave it as is)
- `qr-code-feedback.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/feedback`, which `vercel.json`
  redirects to the current feedback Google Form. To switch forms, change
  that redirect's `destination`; the printed code stays valid. The redirect
  is `"permanent": false` on purpose: browsers cache permanent redirects,
  so a phone that scanned it once would keep going to the old form.
- `qr-code-heavy-backpack.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/heavy-backpack`, which `vercel.json`
  redirects (temporarily) to the "Heavy Bagpack" video on Google Drive.
- `qr-code-youtube.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/youtube`, which `vercel.json`
  redirects (temporarily) to a Genesis YouTube video.
- `qr-code-genesis-product.png` — encodes the website's home page,
  `https://www.genesiseducation.solutions/` (named "genesis product" at the
  owner's request; a stable site URL, so no redirect is needed).
- `qr-code-partners.png` — encodes the site's own Partners page,
  `https://www.genesiseducation.solutions/partners` (a stable site URL, so no
  redirect is needed).
- `qr-code-hs-p1-meet-bhulan.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p1-meet-bhulan`, redirected to the
  Home Schooling Project 1 video "Meet Bhulan" on Google Drive. Home Schooling
  videos live under `/hs/` (e.g. `/hs/p<project>-<short-title>`).
- `qr-code-hs-p1-animal-groups.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p1-animal-groups`, redirected to
  the Home Schooling Project 1 video "Animal Groups" on Google Drive.
- `qr-code-hs-p1-fly-over-pakistan.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p1-fly-over-pakistan`, redirected
  to the Home Schooling Project 1 video "Fly Over Pakistan" on Google Drive.
- `qr-code-hs-p1-secret-superpowers.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p1-secret-superpowers`, redirected
  to the Home Schooling Project 1 video "Secret Superpowers" on Google Drive.
- `qr-code-hs-p1-bhulans-river-today.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p1-bhulans-river-today`, redirected
  to the Home Schooling Project 1 video "Bhulan's River Today" on Google Drive.
- `qr-code-hs-p1-the-mother-bird.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p1-the-mother-bird`, redirected
  to the Home Schooling Project 1 video "The Mother Bird" on Google Drive.
- `qr-code-hs-p1-build-a-shoebox.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p1-build-a-shoebox`, redirected
  to the Home Schooling Project 1 video "Build a Shoebox" on Google Drive.
- `qr-code-hs-p1-my-animal-poem.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p1-my-animal-poem`, redirected
  to the Home Schooling Project 1 video "My Animal Poem" on Google Drive.
- `qr-code-hs-p1-museum-guide.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p1-museum-guide`, redirected
  to the Home Schooling Project 1 video "How to Be a Museum Guide" on Google Drive.
- `qr-code-hs-p2-danas-big-test.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p2-danas-big-test`, redirected
  to the Home Schooling Project 2 video 2 "Dana's Big Test" on Google Drive.
- `qr-code-hs-p2-seed-in-the-kitchen.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p2-seed-in-the-kitchen`, redirected
  to the Home Schooling Project 2 video 1 "Seed in the Kitchen Area" on Google Drive.
- `qr-code-hs-p2-dana-feeds-the-family.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p2-dana-feeds-the-family`, redirected
  to the Home Schooling Project 2 video 5 "Dana Feeds the Family" on Google Drive.
- `qr-code-hs-p2-dana-gets-a-home.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p2-dana-gets-a-home`, redirected
  to the Home Schooling Project 2 video 3 "Dana Gets a Home" on Google Drive.
- `qr-code-hs-p2-patience-dana.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p2-patience-dana`, redirected
  to the Home Schooling Project 2 video 4 "Patience Dana" on Google Drive.
- `qr-code-hs-p2-how-to-draw-a-bar-graph.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p2-how-to-draw-a-bar-graph`, redirected
  to the Home Schooling Project 2 video 2(B) "How to Draw a Bar Graph" on Google Drive.
- `qr-code-hs-p3-meet-orbi.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p3-meet-orbi`, redirected
  to the Home Schooling Project 3 video 1 "Meet Orbi" on Google Drive.
- `qr-code-hs-p3-orbi-meets-zoomi.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p3-orbi-meets-zoomi`, redirected
  to the Home Schooling Project 3 video 2 "Orbi Meets Zoomi" on Google Drive.
- `qr-code-hs-p3-dishu-finds-orbi.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p3-dishu-finds-orbi`, redirected
  to the Home Schooling Project 3 video 3 "Dishu Finds Orbi" on Google Drive.
- `qr-code-hs-p3-orbi-and-the-monsoon.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p3-orbi-and-the-monsoon`, redirected
  to the Home Schooling Project 3 video 4 "Orbi and the Monsoon" on Google Drive.
- `qr-code-hs-p3-orbis-promise.png` — dynamic: encodes
  `https://www.genesiseducation.solutions/hs/p3-orbis-promise`, redirected
  to the Home Schooling Project 3 video 5 "Orbi's Promise" on Google Drive.

### Generating a new one

If qrcode-monkey.com is unreachable (it is blocked in Claude's cloud sandbox),
generate the same plain style locally with the Python `qrcode` package:
square modules, black on white, 4-module quiet zone, error correction H,
about 1150px square. `qr-code-feedback.png` was made this way.

```bash
curl -sS -o assets/images/qr-code-<purpose>.png \
  "https://api.qrcode-monkey.com//qr/custom?download=true&file=png&data=<URL_ENCODED_TARGET_URL>&size=1000&config=%7B%22body%22%3A%22square%22%2C%22eye%22%3A%22frame0%22%2C%22eyeBall%22%3A%22ball0%22%2C%22erf1%22%3A%5B%5D%2C%22erf2%22%3A%5B%5D%2C%22erf3%22%3A%5B%5D%2C%22brf1%22%3A%5B%5D%2C%22brf2%22%3A%5B%5D%2C%22brf3%22%3A%5B%5D%2C%22bodyColor%22%3A%22%23000000%22%2C%22bgColor%22%3A%22%23FFFFFF%22%2C%22eye1Color%22%3A%22%23000000%22%2C%22eye2Color%22%3A%22%23000000%22%2C%22eye3Color%22%3A%22%23000000%22%2C%22eyeBall1Color%22%3A%22%23000000%22%2C%22eyeBall2Color%22%3A%22%23000000%22%2C%22eyeBall3Color%22%3A%22%23000000%22%2C%22gradientColor1%22%3A%22%22%2C%22gradientColor2%22%3A%22%22%2C%22gradientType%22%3A%22linear%22%2C%22gradientOnEyes%22%3A%22true%22%2C%22logo%22%3A%22%22%2C%22logoMode%22%3A%22default%22%7D"
```

Replace `<URL_ENCODED_TARGET_URL>` with the destination URL, URL-encoded
(e.g. `python3 -c "import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1], safe=''))" "https://example.com/path"`).
The `config` param is the brand style — reuse it verbatim so every QR code
on this site looks the same: square body, solid black on white, no logo,
`frame0`/`ball0` eyes. Decoded, it's:

```json
{
  "body": "square",
  "eye": "frame0",
  "eyeBall": "ball0",
  "bodyColor": "#000000",
  "bgColor": "#FFFFFF",
  "eye1Color": "#000000", "eye2Color": "#000000", "eye3Color": "#000000",
  "eyeBall1Color": "#000000", "eyeBall2Color": "#000000", "eyeBall3Color": "#000000",
  "gradientColor1": "", "gradientColor2": "", "gradientType": "linear", "gradientOnEyes": "true",
  "logo": "", "logoMode": "default"
}
```

To tweak the look instead of reusing this config, build one visually at
qrcode-monkey.com and copy the `config` value out of the download URL it
gives you.

### Verify before committing

Don't trust that the request succeeded just because curl got a 200 — QR
Code Monkey can return a valid-looking PNG that doesn't decode cleanly at
small sizes or with certain configs. Actually decode it and check the
content matches:

```bash
pip install --quiet opencv-python-headless
python3 -c "
import cv2
data, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread('assets/images/qr-code-<purpose>.png'))
print(repr(data))
"
```

### Important: point QR codes at stable URLs, not files directly

`qr-code-business-card.png` encodes `/assets/files/business-card.pdf`, a
short path that `vercel.json` redirects to `/assets/files/company-profile.pdf`,
which in turn redirects to the actual PDF filename. To swap the PDF, change
only the `company-profile.pdf` redirect. Both redirects are temporary
(`"permanent": false`) so browsers never cache the old destination. It does **not** encode the PDF's filename directly. This means
swapping the PDF's content (see the redirect + `Content-Disposition` rules
in `vercel.json`) never requires regenerating or reprinting the QR code —
only the destination behind the stable path changes. Follow this same
pattern for any new printed QR code: give it a stable `/assets/...` (or
similar) path to encode, and make that path redirect to wherever the real
content currently lives.

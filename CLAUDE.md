# biblestorying.com (was storying.app)

The worker-facing site for **biblestorying.com**. It was storying.app until 16 December 2026, when Brett and Todd moved it to
biblestorying.com (a .com fits a resource site better than a .app, since Biblify is now how people listen). The folder and GitHub
repo are still named `storying-app`. `storying.app` and `storying.net` should redirect, path for path, to the new domain
(a Cloudflare redirect rule, not code). `OG_URL` in `build-site.mjs` is the one place the domain lives in code. Since 14 December 2026 its main purpose is to share
the vision for **Biblify** (the listening app at biblify.app) and send people there. Audience:
potential contributors (graphic designers, language coordinators, native-speaker reviewers),
advisors, and the missionaries and church planters who will use the stories.

**Pages (restructured 15 December 2026).** The tagline is "Resources for Bible storying" (changed again 15 December 2026; `TAGLINE` in
`build-site.mjs`, used in the home page title and description only: since 16 December 2026 the header shows just the logo and
the biblestorying.com wordmark, and the footer line reads "Resources for story crafting, sharing stories, and story groups."): biblestorying.com is a resource site for people doing Bible storying, with Biblify as the digital
version. Nav: **Biblify**, **Library**, **Story Groups**, **For Crafters**, **About**, then the Open Biblify call to action.
- **Home:** Biblify hero ("Introducing Biblify", kept as the announcement), The Need ("739 million people still cannot read
  it, and 5.7 billion people would rather listen to the Bible than read it"), The Solution (Bible storying, with three links
  down the page), teaser sections for Story Groups and For Crafters, "Biblify is Bible storying on your phone" (the digital
  version, home screenshot plus three features), a closing Open Biblify call to action. Notes and sources sit in the footer.
- **`/biblify/`** (was Features, Pricing and Languages): Biblify hero, Build your own DBS app (Bible Stories + Group Mode +
  Playlists), Features (each tagged Free or Paid; every screenshot links to its Biblify screen via `SHOT_LINK`), Pricing
  (paid features table only, credits sold in packs of 10 for $10), and a closing call to action whose second button goes to
  Languages.
- **`/biblify/languages/`** (a subpage of Biblify, with a "Back to Biblify" crumb): "40 Languages", the map, Every
  language, The Process, Become a language rep.
- **`/story-groups/`** ("How a Story Group Works": the process wheel, the eight steps, Discussion Questions (purple numbers) and
  Application Questions (teal), mirroring Biblify's Group Mode, then a call to action) and **`/for-crafters/`** (Four things that
  make a good story, Five things that kill a good story, the Bible Text vs Crafted Story comparison for Jesus Heals the Paralytic,
  the Don't Memorize. Internalize! box, then a call to action). Since 15 December 2026 the wording, the wheel image and the
  comparison text come from the e3 Storying site, at Brett's request (he and Todd wrote it). The pages still must not
  name e3 Storying. The comparison's Bible text is NIV, copied as it is on that site.
- **`/about/`** (VMX Media and e3 Storying, team, tech stack) and **`/stories/`** (the library, now titled Library).
- **Old addresses:** `/features/`, `/pricing/` and `/languages/` are small redirect pages written by the build (they keep a
  `#hash`), and the home page's old `#section` script points at the new homes.
biblestorying.com may link to Biblify; Biblify never links back. Contact is **hello@biblify.app**, shown as text with a
Copy button, never a mailto button. The set domains (creationtochrist.app and the rest) are no longer promoted here; the plan
is to redirect them to Biblify set pages.

## How this builds

`node build-site.mjs` reads the data and assets and writes Home (`dist/index.html`), `dist/biblify/`, `dist/biblify/languages/`, `dist/story-groups/`,
`dist/for-crafters/`, `dist/about/` (all from `PAGES` and `pageHtml()` in `build-site.mjs`), the old-address redirects, and
the story library at `dist/stories/index.html`. Real Biblify screenshots live in `assets/biblify/`. There is no bundler,
no framework. Images are referenced by path (see `ap()` in `build-site.mjs`), not inlined
as base64: this lets the browser paint text immediately and fetch images afterward, which
matters a lot for first paint on the throttled mobile connections a Lighthouse/PageSpeed
audit simulates. The whole `assets/` folder is copied to `dist/assets/` to match.

```
npm install
npm run build      # -> dist/index.html + dist/stories/index.html + dist/assets/
npm run serve      # preview at localhost:3000
```

`dist/` is the Cloudflare Pages output directory. It is gitignored; Pages builds it.

## Where things live

| Path | What it is |
|---|---|
| `build-site.mjs` | The pitch page. Content, CSS and markup all live here, and it owns the shared CSS both pages use. **Edit this, never `dist/index.html`.** |
| `build-stories.mjs` | The `/stories` library page: book groupings, its own CSS block, and all the browse, filter and story-detail behaviour. It is handed the shared CSS and nav by `build-site.mjs` so the two pages cannot drift on palette or typography. |
| `data/stories.json` | Every story: book, reference, parallel references, story sets, tags. **Originally generated from `Misc/Story-Sets.xlsx` (the "Master List" tab)**, but no script that rebuilds it from the spreadsheet is checked into this repo, so it is maintained by hand now. If a generator ever gets written, sync the "Sermon on the Mount" and "Creation to Revelation" story sets, the one hand-added story below, and the three renamed/merged stories (see below), into the spreadsheet first, or a regenerate will silently drop or split them. One story, **Satan's Rebellion** (id `B100`, in the "Creation to Revelation" set only), has no Master List row at all -- it is Brett's own composite of Isaiah 14:12-15, Ezekiel 28:12-19, Luke 10:18 and Revelation 12:7-9, added because Creation to Revelation otherwise never explains where the snake in Genesis 3 came from. Filed under `b: "Revelation"` (the only one of the four texts that is an actual narrated event, so it is the least-misleading single home for it) with the other three as `par`, even though its narrative POSITION is meant to sit right before The First Sin -- that position comes from where it sits in this file's own array (read by `BASE_IDX`) and in `SET_ORDER`'s `'Creation to Revelation'` list, both independent of `b`, so Grid/List order it correctly while Books view correctly files it under Revelation instead. As of when this was added, Brett had not yet reviewed the story with Todd -- worth confirming it is still wanted before trusting it too far. **Every story also has a `slug`**: a lowercase hyphenated id that is its folder name in `storying-content/stories/`, the key for its text, audio and storyboard files, and its provisional page address (`/stories/#slug`). Slugs are NOT the spreadsheet ids (`B4`, `F33`), which must never reach a URL or a filename. They may be changed by hand until the story-title review is done, after which they freeze; keep a story's folder and generated files in step with its slug. |
| `data/story-text.json` | The crafted English text of each story that has any (reviewed or locked), keyed by slug, so search can match story bodies. **Generated by `npm run story-data`**, see the next row. |
| `gen-story-data.mjs` | Builds everything the story pages need that lives outside this repo and writes it inside: `data/story-text.json`, one `assets/story-data/{slug}.json` per story (Bible text, crafted text, audio, storyboard), `assets/story-audio/{slug}.mp3` and `assets/story-boards/{slug}.webp`. **The sources are `storying-content/`, `story-audio/` (English audio made by `storying-content/scripts/generate-audio.mjs`) and `C2C Stories - Original/`, all outside this repo**, and Cloudflare only checks out this repo, so the build must read the committed output, never the sources. Run it locally and commit the result; it clears and rewrites those folders each time. |
| `data/languages.json` | The 40 languages: name, native speakers, country, ISO code, `w1040` (10/40 Window), `sr` (StoryRunners covers it, retained but currently unused) |
| `data/a-world.json` | Pre-projected world map paths, per-language map points, top-10 country shapes, `crop10` viewBox. Generated. |
| `data/a-cellpaths.json` | Per-country silhouette paths fitted to a 200x150 tile, for the language grid. Generated. |
| `gen-assets.mjs` | Regenerates the two generated files above from `world-atlas`. Only needed if the language list or map framing changes. |
| `shoot-site.mjs` | Screenshots the page at 1440 / 834 / 390 px into `site-shots/` and reports any horizontal overflow. |
| `assets/` | Logos, story images, storyboard, hero shot, Lucide icons, the OG card. `hero.jpg` is the read-only master photo; `hero-web.jpg` is the display-sized derivative actually used on the page. `stories/thumbs/` holds the cropped-down versions of the story photos used at thumbnail size. |

## Editing rules

**Never hand-edit `dist/index.html`.** It is generated. Every change goes in
`build-site.mjs` and is rebuilt.

Inside `build-site.mjs` the structure is:

1. Asset loaders and helpers (`ap` for image paths, `ic` for icon SVGs, `fmt` / `fmtWord`
   for populations)
2. Derived data: Venn geometry, language grid cells, map dots, story sets, process steps
3. `NOTES` and the footnote helpers
4. `CSS` — one template string, commented by section
5. `S` — an object of section HTML strings, one key per page section
6. The final `html` template that assembles head, nav, sections, footer

To change a section's copy, find its key in `S`. To change its styling, find the matching
`/* ---- name ---- */` block in `CSS`.

## House rules, which the owner cares about

- **No em dashes or en dashes anywhere.** Use commas, colons or full stops.
- **No mention of MobilizeGO or e3 Partners.** Since 14 December 2026 the About page does name **VMX Media** (the builder, Technology coordinator) and **e3 Storying** (the storying partner, Storying Specialist) with their logos and links, at Brett's request. Nothing else changes: still no e3 Partners, no MobilizeGO, no national partners.
- **No personal names** except the contact address, hello@biblify.app. VMX Media and e3 Storying are organizations, named on the About page only.
- Palette: navy `#1C3144`, teal `#1A9DB8`, lavender `#8681B7`, pink `#B23F72`, sand
  `#D7CEB2`. Lightened tints (`#63CBE0`, `#B0ACD9`, `#E8799F`, `#E6E0CB`) are for **text on
  navy only** — pink on navy is about 1.7:1 and fails contrast. StoryRunners orange is
  `#F04420`; small orange text uses `#C4350F` for contrast.

## Numbers that must stay consistent

Changing one of these usually means changing several. They are cross-checked:

- `languages.json` has **40** records; 32 carry `w1040: true`, and the copy claims the
  other 8 are trade languages. The map legend and the "of 40" counts are derived from the
  data, but that 32/8 split is asserted in prose, so check it if the list changes.
- The ten-country list sums to **441M**
- Story and set counts come from the data and files, not typed in: stories = `data/stories.json`
  (194), sets = `SETS` in `build-site.mjs` (10, Biblify's own list), translations = stories x 40,
  audio = files in `assets/story-audio`, storyboards = files in `assets/story-boards`. Since 14 Dec
  2026 they follow Biblify's counts. The per-set story counts in `SETS` are typed and must be
  updated by hand.
- Sources for all figures are in the `NOTES` array, rendered as the "Notes and sources"
  section. If you change a figure, check its note.

The `sr` field (StoryRunners coverage) is still on all 40 language records but is no longer
read by the build. The comparison section that used it is archived at
`Misc/ARCHIVED-storyrunners-comparison-section.md`. Keep the field: it is deliberately
retained in case that section comes back, and it is not identifying information, just a
record of where coverage overlapped.

## Responsive behaviour worth knowing before you touch it

The page has to work on a phone; that was the whole reason it exists rather than a slide
deck. Nothing may scroll horizontally.

- The ten-country map swaps its `viewBox` to `crop10` below 900px and hides its leader
  labels in favour of `.t10list`. That swap is done by a small script at the end of the page.
- The forty-languages map hides its three ring labels below 900px and explains them in the
  legend instead.
- The process snake (an SVG path behind a 4x3 grid) is replaced below 1000px by a stack
  with step numbers in the left gutter.
- After any layout change run `npm run shots` and check it reports `OVERFLOW: none` at all
  three widths.

## The /stories library page

`build-stories.mjs` renders every story four ways off one dataset: **grid**, **list**, and
books either **side by side** or **stacked**.

**The page opens on the grid with every story showing, no filter on.** It used to open filtered to
Creation to Christ, to avoid opening on 200 stories at once; that default was dropped on 24 October
2026 so the whole library is what people see first. The stacked Books view still opens with both
testaments open and every section inside them closed, so it starts as a short outline.

Both books views share their data prep (`bookData`) and their column contents
(`bookColumn`), so a change to how a book's stories are ordered or drawn lands in both.

**Side by side** is a single horizontal rail, all 66 books in canonical order, with two levels
of collapsible grouping: testament (Old / New) wrapping section (Pentateuch, Historical,
Wisdom, Prophets / Gospels, Acts, Epistles, Revelation). Collapsing either turns it into a
narrow vertical spine rather than hiding it, so you can always get it back. Group headers keep
their label pinned to the left edge of the scrollport (`.thead .hin` is `position:sticky`),
because the rail is about 10,000px wide and an unpinned label scrolls out of sight almost at
once. Re-rendering preserves `scrollLeft` for the same reason.

That rail runs to the right edge of the window rather than stopping at the 1180px wrap, so it
reads as content continuing off the page. The negative margin is computed against `--vw`, a
custom property the nav script sets to `document.documentElement.clientWidth`: plain `100vw`
includes the vertical scrollbar and overshoots by its width. Its scrollbar sits **above** the
group headers, not at the bottom of a very tall rail, and `mountHscroll` draws the thumb
rather than using a real one. That is deliberate: a native scrollbar is positioned by the
platform, and on macOS it renders as an overlay pinned to the bottom edge of its box whatever
`::-webkit-scrollbar` says, which put the thumb under the hairline instead of on it. Drawing
it keeps the thumb centred on the line everywhere, at the cost of about 25 lines handling drag
and click-on-track. The rail itself still scrolls natively; the bar only mirrors it and drives
it. `mountHscrolls` (plural) wires up every `.btop` bar found on the page this way — today
that is only this one, but nothing about it assumes there is exactly one.

**Stacked** is the same content as an outline: navy testament bars over teal section bars,
sections closed on first load, and an open section lists its books down the page with each
book's stories running right on a connected hairline. Sections stay horizontal headings in
both states here; the vertical spine exists in the side-by-side view because a closed group
has to fit in a narrow column, and that reason does not apply to a full width bar. Its
collapse state (`state.shutV`) is deliberately separate from the rail's: a rail of eight
narrow spines is not a useful first impression, whereas a stack of headings is.

Each open section is one native horizontal scroller (`.vbooks`) with the book name frozen at
the left, so a section's books line up, but it carries **no visible scrollbar** — review
called the drawn one here one too many bars on screen when several sections are open at once.
A story tile cropped at the right edge is the cue that there is more to scroll to instead.

Both `.vhead` levels are capped at 440px, the same as the search bar, rather than stretching
across the full 1180px wrap: full width read as a slab of colour with the label lost at the
left edge, where a heading-sized bar over the full-width rows below it reads more like a
table of contents entry. The level 2 (teal) bar is indented 20px to show it is nested under
level 1, and is capped 20px narrower (420px) for exactly that reason — indented on the left
but the same width would run 20px past level 1's right edge instead of lining up with it.
Both levels use a plain plus/minus for their own expand toggle (`vtog`, distinct from the
side-by-side view's `tog`), since a stacked bar is never squeezed into a narrow spine the way
a closed side-by-side column is, so the "expand" icon's spine metaphor does not apply here.

A testament bar also carries an **Expand all / Collapse all** pill (`expandAllPill`), styled
like the Gospels-only parallels pill below it. Its label and icon reflect the aggregate state
of every section under that testament, not a state of their own: "Expand all" with a plus
while anything underneath is shut, "Collapse all" with a minus once everything is open.

The **Show parallel stories** pill on the Gospels section only appears once that section is
actually open — it has nothing to do until then, so it does not clutter the closed bar.

Parallel references are not printed after the reference on list and grid tiles. They are
already visible as their own dimmed tiles in the books views, and in a list they read as
clutter on every Gospel row.

The books views show gospel-parallel duplicates as dimmed, non-clickable tiles so the
coverage picture from the spreadsheet survives; list and grid show only the main account,
with the parallels in parentheses after the reference. Two duplicates have no main story to
point at (Be Ready, Mark 13:32-37 and A Tree and Its Fruit, Luke 6:43-45): those are coverage
notes rather than stories, so they are shown only when nothing is filtered.

Two maps in `build-stories.mjs` hang extra information off the generated data without
editing it: `STORY_IMG` (cover art) and `ALT_NAMES` (alternate titles). Both are keyed by
`"Book|Title"` rather than by the spreadsheet's row id, because those ids move when the sheet
is regenerated. Every key is checked against the data at build time, and every image file
through `ap()`, so a retitled story fails the build instead of quietly losing its picture.
The crafted text in `data/story-text.json` is keyed by the story's `slug` instead, so it keeps
resolving across a retitle. `assets/stories/lib/`
holds every cover, all resized to 560px WebP; raw source images Brett drops in
`assets/stories/` are converted from there and left in place rather than deleted, so the
originals stay available if a cover needs a redo. Two generations of art exist side by side:
the original 13 creationtochrist.app covers (numbered filenames, e.g. `5-jesus-calms-the-storm.webp`,
a pink/gray "stained-glass" medallion style) and a newer flat-illustration style with a shape
motif behind the circle (descriptive filenames, e.g. `exodus-ten-commandments.webp`), which
Brett is gradually using to both add new covers and replace old ones — three of the original
13 (`Luke|The Paralyzed Man`, `Mark|Jairus' Daughter and the Bleeding Woman`,
`John|Man Born Blind`) have already been swapped to the new style, freeing up their old
numbered files, which were deleted since nothing referenced them (check before deleting one:
`build-site.mjs`'s pitch-page thumbnails pull from the separate `assets/stories/thumbs/`
folder, keyed by different, capitalized filenames — a numbered `lib/` file and a same-numbered
`thumbs/` file are unrelated and only one may be safe to remove). Stories without art fall
back to the book icon.

A third generation covers all of Sermon on the Mount (18) and Paul's Journeys (27): rather
than one bespoke scene per story, each set shares one fixed backdrop and palette (matching
those sets' own icon colors — maroon hillside-teaching for SOTM, navy Mediterranean-map for
Paul's Journeys) with a small, text-free, passage-grounded symbol per story swapped in on top
(birds and lilies for Do Not Worry, Lydia's purple-dye vat, etc.). Paul's Journeys covers
also carry a plain numeral for which missionary journey (1/2/3) the story belongs to —
deliberately a digit, not a word, so nothing there needs translation. Source files arrived
in `assets/stories/SOTM/` and `assets/stories/Paul's Journeys/`, numbered to match each
set's own read order; `lib/` filenames drop the number and add a `-som`/`-pj` suffix only
where the same title already exists as an unrelated story elsewhere (e.g. Luke's own "Love
Your Enemies"), purely for human legibility — lookup is by `"Book|Title"`, not filename, so
the suffix has no functional effect. Both sets originally also got a tinted tile outline
(`.tile.issom`, `.tile.ispj` — maroon and navy, matching this same art) so a tile read as
"belongs to that set" before the art itself existed; once the shared backdrops shipped, the
border became redundant signal and was removed (the classes and their CSS are gone, not
just hidden) — the consistent cover art carries that signal on its own now. The three
consecutive Matthew 6 stories on money, prayer and fasting are named **How To Give**, **How
To Pray** and **How To Fast** (not their sheet titles, Giving to the Needy / The Lord's
Prayer / Fasting) specifically so the shared "How To" prefix reads as a matched set when
they sit next to each other in Grid/List — "The Lord's Prayer" survives as an `ALT_NAMES`
entry on How To Pray since it is likely to be searched by that name.

**All 50 Creation to Revelation stories now have cover art**, finished with one more one-off bespoke batch
(own background/color per story, not a shared family the way SOTM/Paul's Journeys are) for
the 31 members that had none plus a replacement for Lazarus Raised from the Dead's older
sunburst-themed cover. A few of these titles are also told from a different book that is not
a Creation to Revelation member (Mark has its own "The Great Commission" and "Jesus Enters Jerusalem",
Mark and Luke both have "Baptism of Jesus" and "Temptation of Jesus"); those four filenames
get a `-c2c` suffix for legibility only, same as the `-som`/`-pj` suffixes above — lookup is
always by `"Book|Title"`, never filename.

**Watch for CSS collisions with the pitch page.** `build-stories.mjs` is handed the pitch
page's whole CSS block, which styles some very generic selectors. `.chips span` there is a
pink pill, and it silently turned every drawer count into one; that is why the filter chips
use `.fchips` and `.cnt` rather than the obvious names; `.tog` is a toggle switch there,
which is why the group expand/collapse affordance is `.gtog`. Check a new class name against the
`CSS` string in `build-site.mjs` before using it. Note too that `.fbtn` sets `display`, so it
needs its own `[hidden]` rule to stay hidden.

`data/stories.json`'s `sets` array holds ten story sets, ordered to match the Story Sets
filter grid (two columns, filled row by row) -- **Creation to Revelation** sits second, right after
**Creation to Christ**, deliberately, so the two related sets land on the same row. Two sets
are hand-added rather than sourced from a spreadsheet tab: **Sermon on the Mount** (the 18
stories already flagged `som: true`, now also a real filterable set rather than only a visual
badge) and **Creation to Revelation** itself (started as the same 13 stories as Creation to Christ — that
set is left alone on those 13, so a story can carry both — and is tracked separately by hand
against the "Stories in Order" tab's own `C2C Full?` column, currently 50 stories; expect this
count to keep moving as Brett and Todd work through it). Icons for both live at
`assets/story-set-icons/sermon-on-the-mount.webp` and `assets/story-set-icons/c2c-full.webp`,
wired into `SET_ICON` in `build-stories.mjs` next to the rest. The Commands of Christ icon is `assets/story-set-icons/commands-of-christ.webp` (160px, made from the master `story-set-images/Final/commands-of-christ.jpg`); it replaced `7-commands.webp` on 5 November 2026, which is kept but unused.

Three stories got renamed/merged by hand to sync with decisions Brett already made in that
spreadsheet tab, not from anything visible in the app's own data: **The Passover** (`B19`)
absorbed **Crossing the Red Sea** (`B20`, deleted, its own set memberships and theme tags
folded into B19) to become "The Passover + Escape Through the Sea", `12:1-30, 13:17–14:31`;
**The Holy Spirit** (`R4`) became "Jesus Ascends to Heaven" (briefly "The Holy Spirit +
Ascension" in between), extended to `1:4-11` so it actually covers the ascension (Acts
1:9-11), not just the promise of it -- Luke has its own separate "Jesus Ascends to Heaven"
(`L68`, 24:50-53), so the title is shared across two books on purpose, disambiguated by
`b`/`r` same as any other title collision in this file; and **Satan Bound**
(`T5`) absorbed **The 1,000 Year Reign** (`T6`, deleted) to become "The 1,000 Year Reign +
Satan Crushed", extended to `20:1-10`. If the spreadsheet ever regains a real generator script,
these three merges need to happen on that side too, or a regenerate will split them back apart.

The controls are three labelled groups: search, filter, view. The result count rides on the
SEARCH eyebrow in parentheses rather than rewriting the library total underneath the heading,
and the clear control is a small pill on the FILTER eyebrow rather than a fourth button in
the filter row, so Languages (and whatever comes after it) can join that row without the row
growing something extra to scan past. The Languages filter is wired up for real but `LANGS`
holds only English today: adding the other 39 is a data change, not a code change.

Search covers titles, alternate names, book, reference, parallel references, sets, tags and
story text. A tag pill whose name overlaps the search term is highlighted in pale cyan,
which is deliberately NOT the teal used for a tag being filtered on: one means "your search
hit this", the other means "this is narrowing the list". When a hit is in the body text and *not* in the title or an alternate name, the
tile grows a context row showing the sentence around it, with the term marked. Only the 13
stories with text can produce one; everything else in the library is still `not-started`.

All three views share one card idiom: story art, then the title with its set icons inline
after it like emoji, then the reference. Tag rows are hidden by default and revealed by a
single **Show tags on stories** switch at the top of the Tags drawer. It is a switch rather
than another chip on purpose: everything else in that drawer is a filter you pick from a set,
and this is one persistent on/off that changes the whole page. That control used to be
a tag button on every card; at 202 cards it was noise for something with one global effect,
and in the book columns it cost enough width to push the set icons onto a second line.
`showingTags()` is the only thing that decides, `#view` carries the `showtags` class, and
filtering by a tag forces the rows open regardless, since hiding what you are filtering on
would be perverse.

A second switch, **Has story image**, sits on the same line as Show tags on stories (`.swrowset`
lays the two out in a row, wrapping on a narrow drawer) but behaves differently: it is a real
filter (`state.hasImg`, checked in `match()` against `D.art[key(s)]`), not a display toggle, so
it counts toward `filtering()`/`anyFilter()` and rides on the Tags button's own badge count
alongside any selected tags (`tagN = state.tags.size + (state.hasImg ? 1 : 0)`, since it isn't a
`Set` the generic `badge()` helper can drive). "Clear tags" and "Clear filters" both reset it too.
Its icon (`assets/icons/image.svg`) skips the tag icon's solid-fill-when-checked trick — scoped
to `.tagwrap` now for exactly that reason — since filling a picture-frame glyph solid teal
reads as a broken icon rather than an active one; it just recolors on check like every other
outline icon in the controls.

The list view is one row of markup laid out two ways: a seven column table on desktop (the
image column is deliberately unlabelled), and below 860px the same compact card as the other
views, with the row number added in the top right corner.

The grid uses `repeat(auto-fill, minmax(175px, 1fr))` rather than a ladder of fixed column
counts. The tile wants about 175px, the wrap caps at 1180px, and the result is 6 columns at
full width then 5, 4, 3, 2 on the way down with the tile never straying outside 180-253px.
A fixed ladder leaves widths where tiles balloon to fill a column that is not there. The one
media query holds it at two columns below 440px, where auto-fill would otherwise drop to one
and spend a whole phone screen on a square image.

Sermon on the Mount stories are marked by a teal tile outline in the books and grid views
rather than a badge: 18 of them sit consecutively in Matthew, and a badge on each was more
noise than signal. The list view, one story per line, keeps the word in a light teal pill.

The book columns have no tray behind their tiles. At 212px a column has no width to spare,
so the tiles run the full column width and the book name sits above them as its own pill,
carrying its count beside it the way a group header does. A hairline runs down the middle of
each column behind the tiles, so a column reads as one thread rather than loose cards.

Each column is ordered by reference, with the parallel passages interleaved among the main
stories rather than dumped at the end: `refKey()` pulls the first chapter and verse out of a
reference, and the original index breaks ties so equal references keep the spreadsheet's
order. Note that `refKey`'s regex uses `[0-9]` rather than `\d` on purpose. The whole client
script lives inside a template literal, which eats a lone backslash before it ever reaches
the browser; `\d` silently became `d`, every key came back as the not-found fallback, and
the sort quietly did nothing. Anything regex-shaped in this file needs the same care.

The **Parallels** pill on the Gospels group header toggles the duplicate tiles. Every
duplicate in the data is a Gospel parallel, so the control sits on the one group it affects
rather than taking a line in the controls bar. It is sticky to the right of the scrollport,
because the Gospels bar is about 900px wide and its right end would otherwise scroll away,
and it hides when the group is collapsed. Like the other in-card controls it is a `<span>`
inside the header button, caught by the click handler before the header.

**List and Grid have a display order layered on top of filtering**, in `orderedForDisplay()`.
When exactly one Story Set filter is active and that set has a curated sequence in
`SET_ORDER` (Creation to Christ, Commands of Christ, Stories of Hope today), the stories
show in that sequence rather than book order -- these are sets someone actually reads or
tells start to finish, and the library's book/reference order cannot express that. Otherwise,
the library's default order applies, except inside the Gospels: `GOSPEL_ORDER` gives every
Matthew/Mark/Luke/John story a harmonized chronological position, spaced by 10 so a newly
added Gospel story can be slotted in without renumbering the rest (a tighter insertion can
fall back to a decimal). Without it, the Death and Resurrection (told from Matthew) sorted
ahead of any Mark, Luke or John story that happened earlier in Jesus's ministry, purely
because Matthew's block precedes theirs in the book order -- `defaultKey()` anchors the whole
harmonized block at the index the Gospels already occupy (they are contiguous there, since
the data is sorted by book), so it reorders the block internally without moving Matthew
through John relative to Genesis before them or Acts after. The Books views are unaffected:
they already order each book's own column by reference (`bookColumn`/`refKey`), which does
not have this problem since it never mixes stories from different books.

Both maps are validated at build time in both directions: a `SET_ORDER` list and a set's
actual membership must be the exact same ids, and every Gospel story needs a `GOSPEL_ORDER`
entry while every entry needs a real Gospel story. A story added to or dropped from one of
these four sets, or a Gospel story added to the library, fails the build immediately instead
of silently sorting into an undefined position.

`SET_ORDER`'s Creation to Christ, Commands of Christ and Stories of Hope come straight from
`Misc/Story-Sets.xlsx`'s "Stories By Set" tab, an exact match for each set's current
membership, in the sheet's row order. Creation to Revelation has no entry and uses the chronological default.

**Commands of Christ** (called 7 Commands until 5 November 2026; the spreadsheet tab still says 7 Commands) is the sheet's 10 command rows, except that on 6 November 2026 "Abide" (John 15:4, The Vine and the Branches) became "Read God's Word" (John 15:7, Daniel Reads God's Word and Prays, id `B101`) (command in column D, its verse in E, story in F,
the story's own reference in G), held in the `COMMANDS` list in `build-stories.mjs`; the set's
order is built from that list. That is 10 stories, one per command. Column G is what ties a row
to a library story, since the sheet's story names are looser than ours ("The Lord's Prayer" is
How To Pray). One of the 10, How To Pray, is a Sermon on the Mount story and so belongs to both
sets. An earlier version of the set left it out to avoid that overlap and carried three members
the sheet doesn't list (Jesus Sends Out His Disciples, the Greatest Commandment, the Great
Commission); it now follows the sheet. While Commands of Christ is one
of the active set filters, Grid and List show each story's command above its title: the
command in teal, its verse in gray (`cmdLine()`). The grid tile stacks the two lines, since it
is about 140px wide and a line that wrapped for only the longer commands would misalign the
titles in a row; the list row has room for "Command - Verse" on one line. The Books views
don't show it. It's keyed to the set filter because a story illustrates a command only when
read through this set: Zacchaeus carries "Repent and Believe" under Commands of Christ and nothing
under Stories of Hope. That matches the content repo's design (`storying-content/commands/
README.md`). A story can't sit under two commands, which the build checks.

**The Paralyzed Man (id F33) had its primary account changed from Matthew to Luke**, per
Brett: the sheet's own Stories of Hope reference for this event is Luke 5:17-26, and the
site's chosen main had been Matthew 9:1-8. Matthew and Mark are now its `par` entries and
dimmed duplicate tiles; the story kept its id, its `s` membership and its cover art (the
file didn't change, only `STORY_IMG`'s key), and its old title lives on as an `ALT_NAMES`
entry so a search for "paralytic" still finds it. This is the pattern for any future
main-account swap: change `b`/`r`/`t` on the story, move the old book+reference into `par`,
add or update the `dups` entry pointing `of` back at the same id, and update every
`"Book|Title"`-keyed map (`STORY_IMG`, `ALT_NAMES`) to the new key.
The id-keyed maps (`SET_ORDER`, `GOSPEL_ORDER`) need no change, which is the reason those
two are keyed by id rather than by book and title in the first place.

**Opening a story shows its own detail page**, inside this same page (`showDetail()` in
`build-stories.mjs`). The list is hidden, never rebuilt, so the filters, the view and the scroll
position are exactly as they were when you come back; Back (the browser's, the page's own button,
or Escape) restores them and puts focus back on the story you opened. The address is `#slug`,
so a story can be linked to, and **every slug is provisional until the story-title review is
done.** When a slug changes, the new one must match the story's folder name in `storying-content`
(`npm run story-data` stops otherwise), and the old one goes into `OLD_SLUGS` in `build-stories.mjs`
so links already shared keep working. The layout borrows from the story pages on creationtochrist.app: on screens wider than a
phone the square cover sits beside the title, the reference with a Crafted pill, "also see"
passages, the story sets (pills with the set's icon) and the tags (each pill links back to the
library filtered by it); below that it is one column of white cards: Listen, Storyboard (eyebrow
and download button inside the card) and Read (clamped, with a Read more pill), then Details
(audio, storyboard, which of the 40 languages exist) and Previous and Next story buttons that
carry the cover and a chevron, in two equal columns (a lone one keeps its column). On a phone everything stacks. The audio player is our own (`initPlayer()`: a
navy play and pause button, a teal progress bar with a dot, times) over a hidden audio element,
because the browser's own control looks different in every browser. The Commands of Christ command shows above the title only while that set is the
active filter, the same rule as on the tiles.

Only the Bible text and these details are fetched, per story, from `assets/story-data/{slug}.json`
when a story is opened, so the library page itself stays small. **Every story shows text:** the
crafted English story once it has been reviewed, otherwise the Berean Standard Bible passage it
will be drawn from, labelled as such, truncated with Read more. The audio player is always
there; with no audio it is a greyed-out player and the words "Audio is not available for this
story yet." A story counts as **Crafted** when `storying-content` holds English text for it
with status `reviewed` or `locked`; an unreviewed draft is never shown and does not count. That
is what the green check in the list view's **Crafted** column means, and the column is the
project's checklist. Today it is 25: the 13 Creation to Christ stories plus twelve more reviewed in November 2026.

Sets, tags, titles and references are changed in `data/stories.json`, not in the browser. An
earlier version had an editor and an Export button for this, with edits kept in `localStorage`;
that is gone, and Brett now passes changes to Claude Code directly. For review by others there is
a spreadsheet of every story, with its tags and sets, that can be shared and commented on.

Not on the story page, deliberately: the Story Group discussion questions. They are the same for
every story and will be customisable in the listening app, so they belong on one Story Group
Process page on this site, not repeated on 183 stories. And no licence line yet, until the open
decision on the content licence is closed.

## Performance, worth keeping in mind when adding images

The hero image is the page's LCP element: it's preloaded (`<link rel="preload" ... fetchpriority="high">`
in `<head>`) and its `<img>` also carries `fetchpriority="high"`. Every other image should
carry `loading="lazy"` so it doesn't compete with the hero for bandwidth. Size source
images to their actual display size before adding them (check the CSS, not just the
original file) — the story thumbnails and hero were originally full-resolution photos
shown at a fraction of that size, which was most of the page's weight for zero visual
benefit. If a source file is read-only (a protected master asset), save a resized copy
alongside it (e.g. `hero-web.jpg`) rather than overwriting the original.

## Deploying

Cloudflare Workers (static assets), connected to this repo via GitHub. Build command
`npm run build`, output directory `dist`. Pushing to the default branch deploys. See
`DEPLOY.md` (written for Cloudflare Pages; the underlying build/output settings are the
same, but the Cloudflare dashboard now defaults new static sites to Workers).

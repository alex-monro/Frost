# Frost — design notes

**Status:** pre-build · **Written:** 27 Aug 2026 · **Revised:** 28 Aug 2026

An upgraded screenshot. Point a CLI at a page on localhost, capture it in several states, and get a
link that still works after the dev server is off — behind a passcode and an expiry, owned by an
account.

*Two cuts on 28 Aug: comments and the viewport toggle. Everything else stays in V1 — the goal is a
fully interactive captured page, published behind a link. Reasoning in the V1 scope section below.*

---

## Where Frost sits

The neighbourhood is developer tools you run yourself. Each solves part of it, and the gap is the
same every time: something has to be running somewhere.

| Tool | What it costs |
| --- | --- |
| Preview deploy | Repo access, CI, and a deploy per look |
| ngrok / tunnel | Your machine stays on, and the whole app is live |
| Screenshot | Loses every interaction — no hover, no menu, no modal |
| SingleFile | Captures a page, but no sharing and no feedback |
| Chromatic | Storybook only, component-level, paid |
| Percy | Visual regression for CI, not human feedback |
| Loom | They watch you use it instead of using it |

Nothing there does capture **plus** share. The capture tools don't share, the sharing tools need a
live site, and the review tools are tied to a framework or a CI pipeline. Add comments after V1 and
nothing does all three.

**Licensing note on SingleFile.** It solves a large part of the serialization problem and is the
obvious thing to reach for, but it is **AGPL-3.0** — copyleft with a network clause, meaning a hosted
service built on it must release its source to users. Fine if Frost is open source anyway, but that
has to be a decision rather than something discovered after the code depends on it.

### The adjacent category, and why it isn't the comparison

There is a mature market of visual feedback SaaS — BugHerd, Pastel, MarkUp.io, Usersnap,
Marker.io — doing pinned element-level comments, several with no-login guest links. Same job: get
someone to look at a UI and say what's wrong.

They are a different shape. Each needs a live, reachable site plus a script tag or proxy,
configured once at the org level, and is sold to whoever owns the client relationship. Frost is a
command the developer runs against localhost with nothing installed anywhere. Same job, different
entry point — and a team already paying for one of those will use it rather than add a second tool.

### What Frost does that none of them can

The site doesn't have to be running. No deploy, no tunnel, no staging, no script in your app — and
the link still works in three weeks when the branch is gone.

That's true of V1 and it's the whole differentiator today.

### What V1 claims, and what it doesn't

Two different pitches, and only one of them is currently true. Keep them apart — a demo that
promises the second and shows the first is worse than one that promises less.

**V1 — "Frost. More than a screenshot."**

Interactive states, one link, nothing running. Every word of that is true the day capture works:
menus open, modals appear, hover fires against the reviewer's real mouse, the page reflows at their
window width. No deploy, no tunnel, no repo access, and it survives the branch being deleted.

**The word to never use is "all."** *"Test all the interactions"* is false and always will be. Links
and forms are inert, anything hitting an API does nothing, and only captured states are clickable —
that is the direct price of decision 01, and no amount of polish removes it.

So the copy says *"click through it — open the menu, trigger the modal, hover things"*, which is
true, and states the limit plainly rather than letting a reviewer discover it by clicking a dead
link and assuming the page is broken. The README carries the same limit under its own heading.

This is the same rule as the download claim in decision 07: describe what it does, never what it
prevents, and never reach for a word like *all* or *any* to make a sentence land better.

**Eventually — "...and the feedback stays attached to the version they saw."**

This is the sharpest argument in the whole document and it is the one that beats BugHerd and Pastel:
on a live site the page changes under a comment, so Tuesday's feedback refers to a layout that no
longer exists. A snapshot is frozen, so the note and the thing it's about can't drift apart.

It needs comments to be true, and comments are After V1. Don't lead with it until they land.

---

## V1 scope

Framed as "an upgraded screenshot" rather than "a staging replacement." That framing settles the
scope on its own: a screenshot needs hover states and an open menu, not a working checkout.

**V1**

- Capture one page
- Capture a small number of UI states
- Produce a self-contained file
- Publish it behind a token, with a passcode and an expiry
- Accounts — magic links on the web, device flow for the CLI
- Anonymous capture on first run, migrating to an account on signup
- PII scanning before publish — regex tier plus NER for names
- `frost export` — the snapshot back as a local file

**Never in V1**

- Following links to other routes
- Working form submissions
- Network recording and replay
- iframes, canvas, video
- Animations and arbitrary JS behaviour

**After V1** — comments and notes, the dashboard, client-facing version history, teams. Decisions
06–09 settle how the account-side ones should work when they arrive; they are recorded now so the V1
data model doesn't preclude them.

### The 28 Aug cuts, and why each holds

**Comments and notes, entirely.** Already in After V1, so not a new decision — but making it explicit
for V1 has two knock-on effects. **Open question B disappears**, because there is nothing to anchor
across versions, which takes all pressure off the capture format. And the `postMessage` bridge goes,
since it only existed to get comment coordinates out of the iframe. Decision 10 collapses to "an
iframe so their CSS doesn't fight ours," which is worth doing regardless.

**The viewport toggle.** A correctness fix rather than a scope cut. A toggle implies you are testing
responsive layouts, and that claim breaks on any page using a JS media query hook or a resize
observer, since whichever branch was live at capture is baked into the markup permanently.

Without the toggle, the snapshot sits in an iframe at the reviewer's window width and real CSS media
queries fire live against it — reflow, container queries, hover, flex wrapping, all free and all
honest.

> **One constraint this depends on:** the iframe must fill the viewport. A `max-width` wrapper or
> viewer chrome eating 300px means the page responds to a narrower number than the reviewer thinks
> they are testing, and every breakpoint silently shifts.

The claim becomes *"the snapshot reflows like the real page does,"* which survives scrutiny.
*"Test your responsive layouts"* does not.

**Kept, and not up for trimming: accounts.** They are the only reason V1 has a server at all, and
ownership plus authorization is the specific gap this project exists to close.

### One schema decision that has to be made now

The share token points at a **page**, which has many snapshots — not at a single snapshot. Nothing
in V1 uses versions. But retrofitting it means migrating every live link, and that is the one
migration you cannot do quietly. It costs a foreign key today.

### Sequencing rule

Capture is the interesting half and contains no database, no auth, and no deployment — which are
exactly the gaps this project exists to close. If Frost stalls after capture, the result is a good
writeup and an unchanged resume.

So: **the hosted slice starts the week after the prototype clears, whether or not capture feels
finished.** Capture will never feel finished. That is not a reason to keep polishing it.

### What V1 now rests on

With comments gone, V1 rests entirely on whether interactive capture feels good rather than tedious.
That is the right thing for it to rest on, and it is exactly what the weekend prototype answers.
**Open question C is now the only one that matters.**

### Build order

Capture is the only part that might not work, and none of it needs a server. Get it producing a
correct local file first; hosting is then just "serve the file behind a check," and every later
decision stays open.

*Revised 28 Aug. This section previously said the hard part was the state graph and selector
matching, and that "DOM serialization is solved and libraries do it." Both halves were wrong.*

**Selector matching isn't needed at all.** During interactive capture you have the live DOM and the
click's `event.target`. Stamp a `data-frost-id` on that node *before* serializing the state, and the
identifier is baked into the HTML you ship. At replay, a delegated listener walks up from
`event.target` to the nearest ancestor carrying an id with a registered transition.

That dissolves the problems the old version was worried about:

```
generated class names       irrelevant — you never write a selector
two elements, one selector  irrelevant — forty rows get forty distinct ids
elements moving between     irrelevant — an id only has to be unique within one
states                      state's snapshot, not stable across states
```

**Serialization is the actual hard part**, and it is not solved for the cases that matter here:

```
CSS-in-JS              Emotion and styled-components insert rules via
                       CSSStyleSheet.insertRule. The rules live in the CSSOM;
                       the <style> tag in the DOM is empty. Serialize from
                       markup and you ship a page with no styles.
cross-origin CSS       reading .cssRules on a Google Fonts or CDN <link> throws
                       SecurityError. Has to be refetched and reparsed.
shadow DOM             outerHTML doesn't include shadow roots, so any web
                       component serializes empty.
lazy images and fonts  anything below the fold hasn't loaded at capture time.
                       Needs a scroll-through pass and document.fonts.ready
                       before serializing.
```

None are fatal. Together they are most of the "weekend," and they are what step 6 of the prototype
actually tests.

---

## Decisions

### 01 — Never upload the user's JavaScript. Capture states, not code.

Shipping the bundle to make interactions work is the obvious approach, and it drags the entire
security problem with it — `NEXT_PUBLIC_*` vars, embedded tokens, config objects, all on someone
else's server. It also forces network recording and replay, since any `fetch()` in the page hits
nothing.

Capturing the DOM in several states and replaying them with a small runtime of your own removes
both problems at once. Their code never leaves the machine, and there's no network to replay. The
cost is that capture stops being point-and-shoot — something has to open the menu before you can
capture it open.

**Interactive capture must record edges, not a tape.** Clicking through states in sequence produces
a linear list, and that is wrong the first time someone closes a modal: closing should return to
state 1, not create a state 3 that happens to look like state 1. Duplicate states mean a comment
left on the header in state 1 is invisible in state 3.

So interactive mode needs a "go back to state N" key from the start. It changes the transition
record from an append-only list into edges with explicit targets, which is a small addition now and
an awkward retrofit later.

State identity beyond that goes combinatorial fast — menu open, then modal open, then close the
modal back to menu-open rather than to initial. Model transitions explicitly and let the user reuse
states by hand. Do not try to infer identity.

**Preserve scroll position across state swaps.** Replacing the document body resets `scrollTop`, so
a reviewer clicking a button 2000px down watches the page jump to the top and reads it as broken.
Trivial to fix, and exactly the kind of thing that makes a prototype feel tedious rather than fail.

### 02 — Block everything that navigates, but don't style it as disabled

The reviewer is giving feedback on how the page looks. Greying out links means they're commenting
on a page that doesn't match the real one. Keep the visual identical and intercept only on
interaction:

```
hover  →  cursor: not-allowed  +  title="Not part of this snapshot"
click  →  prevented, nothing moves
```

Silently doing nothing reads as "the page is broken," which produces exactly the wrong feedback.

The rule is **anything that navigates**, not anchor tags — form submits, `router.push` in a click
handler, `window.location` assignments buried in bundled code. Easiest catch-all is intercepting at
the browser level: `beforeunload` plus overriding `history.pushState` and `replaceState`.

### 03 — PII detection suggests. It never auto-redacts.

Tested `compromise`, a local NER library, against realistic page text:

```
"Mahtab Ahmed · manager · Toronto"       people: ["Ahmed ·"]      missed the first name
"Invoice inv-1002 issued to Sarah Chen"  people: ["Sarah Chen"]   correct
"Order placed by Mike Reyes, Calgary"    people: ["Mike Reyes,"]  correct
"Mechanical Keyboard x5 $80.99"          people: []               correctly ignored
"Wireless Mouse — Vancouver warehouse"   places: ["Vancouver"]    false positive
```

It catches common Anglo names and misses others. Auto-redaction would redact Sarah, miss Mahtab,
and hand the dev false confidence — worse than doing nothing, because they'd stop checking.

Two tiers were planned: regex for anything with a shape (emails, phone numbers, card-like digits,
`sk_live`, JWTs) flagged automatically, and NER for names surfaced as suggestions requiring a click.

Accuracy stops mattering once a human confirms. The model only has to be useful.

**The scan runs over the serialized output, not the rendered page** — see the security posture
section. Visible text is a smaller surface than what actually ships.

**Remembering redaction choices between captures is an open question, not a given.** Remembering by
string hash fails the moment a different customer name appears in the same table; remembering by
selector breaks on the next build. Container-level — *"this table column is always redacted"* — is
more likely to work, and it changes what capture has to store. See open question D.

### 04 — Generate the passcode. Don't ask them to invent one.

The friction isn't typing a passcode, it's thinking one up.

```
$ frost http://localhost:3000/reorder

  ✓ Snapshot published

    Link      https://frost.sh/s/a8f3c21b9e
    Passcode  7K2M9Q
    Expires   in 7 days

  Copied both to clipboard.
```

Both go in the same message. A random six-character code beats anything a human picks in two
seconds. `--no-passcode` for throwaways.

Rate-limit it, and enforce it server-side: serving the snapshot and gating it in JavaScript means
the HTML already arrived, and view-source walks straight past it.

On the arithmetic, since this doc's whole register is being accurate about what things buy: six
characters from a 32-symbol alphabet is ~10⁹ combinations, which is days of sustained requests, not
minutes. Six *digits* would be a million and genuinely minutes. Rate-limiting is right either way —
lock after ten failures per link per hour — but the alphabet has to be stated for the claim to mean
anything.

**Be accurate about what it buys.** Sent in the same message as the link, a passcode protects
against crawlers, link previews, referrer logs, and a URL pasted somewhere public. It does nothing
against someone forwarding the original message, which is the most likely way a link escapes.

### 05 — Seven-day expiry, and expiring the link isn't deleting the snapshot

Twelve hours breaks the normal case: send it at 5pm Friday and the reviewer opens it Monday to a
dead link. Timezone-split teams hit the same wall.

It also fights version history — keeping feedback connected to the UI the reviewer saw means
nothing if v1 is gone by the time v2 exists. So they're two rules on one record:

```ts
// reviewer
if (Date.now() > snapshot.publicUntil) return 410;

// owner, logged in
if (session.userId === snapshot.ownerId) return snapshot;   // no expiry check
```

Same model as a Dropbox share link. The file stays, the share expires.

### 06 — A share link points at a page, not a single snapshot

The first sketch had an owner dashboard for browsing versions — close to useless, because
developers already have git. The value is the **client** seeing history. Their alternative today is
a Slack thread of screenshots with no way to answer "what did this look like last week."

```
/s/<token>  →  "Reorder"
                 v3   today        ← opens here
                 v2   Aug 24
                 v1   Aug 19
```

One link that stays useful across the whole review cycle instead of a new one every time something
changes. Comments stay pinned to the version they were left on. Expiry gets simpler too — one
token, one expiry, covering the page and its history.

### 07 — Reviewers can't download. Devs keep everything, forever.

A download button for reviewers would make expiry meaningless — anyone who opened the link before
it lapsed keeps a permanent copy. Routing that through the dev keeps expiry a real control and
removes a flag and a mode from the product.

The dev side has no liability at all. It's their page, their machine, their data.

```
$ frost export reorder-v3

  ✓ reorder-v3.html        the snapshot
```

*The notes half of this waits for comments. With them cut from V1, export hands back the snapshot
only — still useful for archiving a version or sending a file directly, and the command shape is
settled so notes drop in later without changing it.*

**Honest caveat:** no download button doesn't mean can't download. It's HTML in a browser, and
Ctrl+S exists. The claim has to be worded as what you do, not what you prevent — *"snapshots aren't
downloadable by reviewers and expire after 7 days"* is true; *"reviewers can't keep a copy"* gets
picked apart in four seconds.

### 08 — Anonymous capture works on first run. Accounts are for history.

A devtool people try once before deciding shouldn't open with a signup form. Capture and share need
nothing but an unguessable link and a local config file.

```
no account   capture + share a link, works immediately
account      history, versions, the client-facing timeline
```

Store an anonymous device ID at first run, attach snapshots to it, and transfer anything matching on
signup. Cheap to plan for, annoying to bolt on.

**Anonymous snapshots get deleted at expiry, not kept.** Decision 05 keeps the snapshot after the
link lapses so the owner still has their history — but an anonymous capture has no owner to have a
history. Keeping it forever means accumulating someone's customer data with nobody able to find or
remove it. Creating an account is what preserves them.

### 09 — CLI auth via OAuth device flow

Same flow `gh`, `vercel`, and `stripe` use, and building it teaches more about auth than any
tutorial.

```
$ frost login

  Opening browser to confirm...
  Code: WDJB-MJHT

  ✓ Logged in as alex@example.com
```

CLI generates a code, opens the browser, user confirms while logged in, CLI polls until approved,
stores a token in `~/.frost/config.json`.

For the web side, magic links rather than passwords — nothing to hash, no reset flow, a couple of
tables and an email provider.

### 10 — Render snapshots in an iframe, never injected into the app

Captured pages carry a full stylesheet — resets, global selectors, `body` rules. Injecting that into
the viewer means their CSS fights yours and every snapshot renders slightly wrong, which defeats the
entire purpose.

An iframe is a real document boundary.

*Simplified 28 Aug by the comments cut. This decision used to carry a cost — the comment layer
sitting outside and talking over `postMessage` — which was the only awkward part of the iframe
boundary. With comments out of V1 there is nothing to bridge, and the iframe is unambiguously the
right call. It also has to be full-width, per the viewport-toggle cut.*

### 11 — Build the viewer in Vue, the capture engine in something familiar

*Revised 28 Aug. Originally decided as React, on the grounds that the viewer is the least
interesting surface in the project and the learning budget was better spent on the capture engine.*

That reasoning was answering the wrong question. Vue is a **named skill gap**, not framework breadth
for its own sake — which makes the viewer the right place to close it rather than the wrong place to
spend effort. It's small, self-contained, has no algorithmic risk, and stalling on it leaves the
interesting half of the project working.

The original concern still holds and becomes the condition:

```
capture engine   whatever is already familiar   ← DOM serialization is hard enough alone
viewer           Vue                            ← starts only once capture works
```

Debugging selector matching and learning Vue reactivity simultaneously is what turns a two-weekend
prototype into a month. Sequencing them removes that risk while still closing the gap.

### 12 — Allow exactly one script: Frost's own runtime

*Revised 28 Aug. The first version said `<iframe sandbox>` plus `default-src 'none'`, described as
"a snapshot that cannot execute or phone home." That was self-contradictory and would have blocked
the product: `sandbox` without `allow-scripts` blocks every script including Frost's own runtime,
and the runtime is required — it drives state transitions and it is what overrides
`history.pushState` for decision 02. A comment layer also cannot get click coordinates out of a
scriptless cross-origin frame.*

Decision 01 says the user's bundle is never uploaded. On its own that is a promise about the capture
process — if an inline handler or stray `<script>` survives serialization, nothing stops it running.
So the viewer enforces it too, as an allowlist of exactly one script:

```
capture      strip <script>, on* attributes, javascript: URLs
sandbox      allow-scripts          never alongside allow-same-origin
script-src   'sha256-<frost runtime>'   inline the runtime, hash it
font-src     data:
img-src      data:
style-src    'unsafe-inline'
connect-src  'none'
form-action  'none'
frame-src    'none'
```

`script-src 'self'` does not work here. With `allow-scripts` and no `allow-same-origin` the document
has an opaque origin, and `'self'` then matches nothing.

**`font-src` is not optional.** `default-src 'none'` kills every webfont, so text falls back, metrics
change, and line wrapping changes. On a visual review tool that is a correctness bug, not a nicety.
Fonts get inlined as data URIs.

The defensible claim becomes: *cannot execute anything but the Frost runtime, and cannot make network
requests.* Still strong, and unlike the original it is true.

Serve snapshots from a separate origin with their own response headers rather than relying on
`srcdoc` — CSP inheritance for `srcdoc` frames is subtle and this avoids the question entirely.

Canvas fails silently as a blank box under this policy. Warn in the CLI when a capture contains one;
`toDataURL()` rescues untainted canvases in about five lines.

### 13 — Preserve the CSSOM. Never flatten to computed styles.

Many serializers flatten every element to its computed styles, because that survives a missing
stylesheet. Doing that here would break the two things V1 gets for free:

```
:hover, :focus, :active   gone — and these fire against the reviewer's real mouse
media queries             gone — and reflow at the reviewer's width depends on them
```

So read `document.styleSheets` and `adoptedStyleSheets` and ship real rules, not resolved values.
That also happens to be the fix for CSS-in-JS: Emotion and styled-components insert via
`CSSStyleSheet.insertRule`, so the rules exist in the CSSOM while the `<style>` tag in the DOM is
empty. Serializing from markup gives you an unstyled page.

This decision is what makes the viewport-toggle cut possible. With real rules preserved and the
snapshot in a full-width iframe, the page reflows against the reviewer's actual window — no toggle,
no per-width captures, and nothing claimed that isn't true. Hover needs no capture at all.

**What still doesn't survive:** anything responsive driven by JavaScript rather than CSS. A
`useMediaQuery` hook, a resize observer, or a component rendering a different tree below 768px is
frozen at whatever branch was live at capture, because JS is dead in replay. That is why the claim
is *"the snapshot reflows like the real page does"* and not *"test your responsive layouts."*

### 14 — Full DOM per state, with a content-addressed asset pool

The argument against diffing states is not size, it is that a patch needs stable node identity across
states, and identity across a framework re-render is the one thing you genuinely cannot get. Stamping
works *within* a state precisely because it does not have to survive React replacing the node.
Diffing would put the hardest unsolved problem on the critical path to save bytes.

The bytes are not in the markup anyway. Assets dominate. Dedupe them by content hash into one pool
shared across states, and the marginal cost of state N+1 is markup only.

The failure case to avoid is naive re-inlining: a 400KB hero image as a data URI in five states is
2MB of the same picture.

**One tension to settle deliberately.** "Produce a self-contained file" plus `img-src data:` commits
to data URIs, which are ~33% larger than the bytes they encode and cannot be cached per asset. If the
hosted product serves assets separately from its own origin, the downloadable artifact and the hosted
artifact become different formats. Better decided now than discovered when `frost export` has to
reassemble one from the other.

### 15 — Normalize properties to attributes before serializing

`outerHTML` captures attributes, not properties. So a naive capture loses every input value, every
checkbox state, the selected `<option>`, `<textarea>` content, and whether a `<details>` is open —
all of which are state a reviewer needs to see.

That normalization pass has a security consequence, which is why it is a decision and not an
implementation detail: **`input[type=password]` is the wrong rule.** A show-password toggle switches
the field to `type="text"`, so a pass that copies properties to attributes will happily capture the
password. The rule is *any field that is or ever was a credential field* — track it at capture time,
not by reading `type` at serialization time.

### 16 — Capture only accepts addresses on your own network

Playwright can navigate anywhere, so nothing technically stops someone capturing a bank's login page
and hosting it at `frost.sh/s/abc123`. A real-looking page, on a real domain, behind a link they
control. That is the standard abuse of any tool that rehosts other people's pages, and it would be
Frost's problem, not the capturer's, because the hosting is ours.

Secondary version of the same thing: capturing a competitor's live site puts a copy of their site on
our server.

So capture refuses anything that isn't local:

```
localhost, 127.0.0.1, ::1
192.168.*, 10.*, 172.16-31.*     private network ranges
*.local, *.test
```

**Resolve the hostname first, then check the resolved address.** A domain can point anywhere, so
checking the string in the URL proves nothing. `dev.mycompany.com` resolving to a public IP has to
fail, and the check has to happen on what the request will actually reach.

**What it costs:** a team whose staging site lives on a real domain can't use Frost, and that is a
genuine use case being turned away. Accepted deliberately.

**What it buys:** the abuse becomes structurally impossible rather than policed. You cannot capture
a bank because you cannot reach one. That is a sentence that can be said out loud and verified by
anyone reading the source, where *"we moderate abuse"* is a promise that would have to be kept.

It also happens to be exactly the product's stated purpose. A developer previewing something that
isn't deployed. Anything outside that is scope creep with a liability attached.

---

### 17 — Chromium only. Other engines are a later feature, not a flag.

Playwright ships three engines and you choose by which one you import: `chromium` (Blink, the engine
in Chrome and Edge), `firefox` (Gecko), and `webkit` (Safari's). Capture happens inside whichever one
launches, so a snapshot is that engine's rendering of the page, not a neutral one.

V1 uses Chromium only. It is what most people browse in, so a snapshot taken in it already matches
what most reviewers would see.

**What it costs:** a layout bug that only shows up in Safari cannot be captured and shared, which is
one of the more useful things a reviewer might want to send. Anyone debugging a WebKit-specific
problem is not served by V1.

**What it buys:** one browser download instead of three. Playwright fetches each engine separately,
and Frost is distributed via npx, so every engine added is weight every user pulls whether they use
it or not. The local install right now holds Chromium and nothing else.

Deferred, not rejected. `frost --engine webkit` is worth building once there is a reason to, and it
is a real feature with an install cost attached rather than a flag that comes for free.

---

## Security posture

This can't be made 100% safe, because publishing what's on screen is the product. What it can be is
bounded, deliberate, and better than the thing it replaces.

| Category | Handling |
| --- | --- |
| JS bundle, env vars, tokens | Never captured — eliminated, not mitigated |
| localStorage, cookies, session | Stripped at capture |
| Credential fields | Never captured — see decision 15, the rule is not `type="password"` |
| Rendered page content | Inherent. Scan, warn, human confirms |
| **Non-rendered** DOM content | Inherent, and larger than the rendered surface — see below |
| Anything that survives capture | Sandboxed iframe + CSP allowing only the Frost runtime |
| URLs in `href` attributes | Preserved by design (decision 02) — mitigated, not eliminated |
| Link escaping to the wrong people | Unguessable ID + passcode + expiry |
| Abandoned anonymous captures | Purged at expiry; an account is what preserves them |

### A DOM snapshot is not a screenshot

*Added 28 Aug. The original posture leaned on "the comparison that matters is a screenshot." That
comparison is too generous and the doc was wrong to rest on it.*

A screenshot contains what was on screen. A DOM snapshot contains the **entire document**, including
every subtree the developer never saw:

```
closed dropdown contents      inactive tab panels
unopened modals               display:none templates
HTML comments                 data-* attributes
hidden input values           aria-label text
```

Stripping `<script>` (decision 12) does handle the worst of it — `__NEXT_DATA__`, RSC flight data,
dehydrated query caches — and that is worth more than the doc originally credited. But the residue
is real.

**This changes what the PII scan has to cover.** Decision 03's scan is implicitly a scan of visible
text. If it does not also walk hidden subtrees, input values, and attributes, the confirm step gives
the developer confidence about a smaller surface than they are actually publishing. That is the same
"worse than nothing" argument decision 03 makes about auto-redaction, one level up — and it would be
inconsistent to make that argument and then ship a scan with a blind spot.

So the scan runs over the serialized output, not the rendered page.

**The screenshot comparison still holds directionally** — sending a screenshot of real customer data
into Slack is the current workflow, stored forever, searchable, no expiry, no revocation. Frost is
replacing an unmanaged risk with a managed one. It just is not true that the two contain the same
thing.

Against a tunnel it's also narrower. ngrok exposes every route, hits the real backend, and makes
form submits do real work, for as long as the machine is on. Frost exposes one page with no backend
behind it. The one place a tunnel wins is persistence — close it and it's genuinely gone — which is
exactly why expiry is load-bearing rather than a nice-to-have.

> **Defensible claim:** a tunnel exposes your whole running app for as long as it's open; Frost
> exposes one page with no backend, and it expires. Narrower surface, bounded lifetime — but unlike
> a tunnel it does persist, so expiry and unguessable links are doing real work.
>
> "It's safer than ngrok" on its own doesn't survive contact with anyone technical.

---

## The make-or-break prototype

Build this before anything else. It answers the only question that decides whether Frost is worth
building, and it needs no server, no account, and no database.

1. Capture one real localhost page
2. Open a modal and capture that second state
3. Produce one offline HTML file
4. Let the reviewer click the original button to move between the two states
5. Confirm the file makes no network requests
6. Try the whole thing on three unrelated projects

If capturing those transitions feels natural, the rest is plumbing that's already designed. If it
feels like manually recreating the application one click at a time, **stop there** — before auth,
hosting, Postgres, or comments. That is the honest kill criterion, and it is reachable in a weekend.

Step 6 is the one that's tempting to skip and shouldn't be. Frost will always work on the page it was
developed against. Three unrelated projects is what tells you whether **serialization** survives
contact with CSS-in-JS, cross-origin stylesheets, web components, and lazy-loaded images — the four
things listed in the build-order section, and the actual content of the weekend.

Pick the three deliberately so they cover different failure modes. Something Tailwind-based, something
using Emotion or styled-components, and something with a component library that ships web components
will between them hit most of it.

**Add a step 7:** confirm the reviewer can leave the snapshot open, hit refresh, and get the same
thing. A capture that only works on first load is a capture that hasn't really serialized.

---

## Still open

**A. Does a new capture auto-publish to an existing share link? — RESOLVED 28 Aug.**
Explicit. `frost capture` is separate from `frost publish`. Fewer surprises, less code, and no
pushing a half-finished state to a client mid-edit.

**B. Comment anchoring across versions — GONE, with the comments cut.**
Kept here because it explains why the capture format is now unconstrained. A comment points at an
element; the next snapshot has different markup, so anchoring needs selector-or-coordinate matching
that survives a rebuild. That was the only open question putting pressure on what capture stores.
With no comments in V1, capture is free to store whatever is simplest.

Worth knowing when comments return: the stamping approach in the build-order section does **not**
solve this. Stamps make transitions work *within* one capture; v1 and v2 are separate captures with
unrelated ids. Two different problems that look alike.

**C. Whether interactive capture feels good or tedious.**
Decision 01 means something has to open the menu before it can be captured open:

```
frost <url>                  # point and shoot, one state
frost --interactive <url>    # real browser, click around, keypress per state
```

Less magical than one command. This is what the prototype exists to answer.

**D. Redaction memory between captures.**
Split out of decision 03. Per-string fails on new data, per-selector fails on the next build,
container-level probably works. Changes what capture stores, so it can't stay unexamined for long.

---

**C is the one that gates everything.** V1 rests entirely on whether interactive capture feels good
rather than tedious — which is exactly what the weekend prototype exists to answer. A and B are
settled; D can wait until the NER tier is wired up.

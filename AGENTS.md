# Frost

An upgraded screenshot. A CLI captures a page from localhost and produces a self-contained
HTML file that keeps the UI states you captured — an open menu, a modal — and works after the
dev server is off. It publishes behind a token with a passcode and an expiry, owned by an
account. Comments come after V1.

**Status: pre-build.** Nothing is implemented. The immediate goal is the prototype below.

Full reasoning for every decision lives in `DESIGN.md`. Read it before proposing changes to
scope or architecture — most questions are already answered there with the why.

## The one question that matters right now

Does capturing UI states feel natural, or does it feel like rebuilding the app by hand?

Build this and nothing else until it is answered:

1. Capture one real localhost page
2. Open a modal and capture that second state
3. Produce one offline HTML file
4. Let the reviewer click the original button to move between the two states
5. Confirm the file makes no network requests
6. Try the whole thing on three unrelated projects

If step 6 feels tedious, stop. Do not build auth, hosting, a database, or comments.

**Sequencing rule.** If it clears, the hosted slice starts the week after — whether or not capture
feels finished. Capture will never feel finished, and it contains none of the database, auth, or
deployment work this project exists to do.

**Schema decision that can't wait.** The share token points at a *page* with many snapshots, not at
a single snapshot. Nothing in V1 uses versions, but retrofitting it means migrating every live link.

## V1 scope

In:

- Capture one page
- Capture a small number of UI states
- Produce a self-contained file
- Publish it behind a token, with a passcode and an expiry
- Accounts — magic links on the web, device flow for the CLI
- Anonymous capture on first run, migrating to an account on signup
- PII scanning before publish — regex tier plus NER for names
- `frost export` — the snapshot back as a local file

Never in V1 — do not add these, do not design around them:

- Following links to other routes
- Working form submissions
- Network recording and replay
- iframes, canvas, video
- Animations and arbitrary JS behaviour

After V1, decided but not built: comments and notes, the dashboard, client-facing version history,
teams. `DESIGN.md` decisions 06–09 cover the account-side ones.

Cut from V1 on 28 Aug — two things only. Do not reintroduce without reading the reasoning in `DESIGN.md`:

- **Comments.** Removes the only pressure on the capture format, and the postMessage bridge with it.
- **The viewport toggle.** A correctness fix. The snapshot sits in a **full-width** iframe and real
  CSS reflows against the reviewer's window. The claim is "reflows like the real page does," never
  "test your responsive layouts."

## Hard constraints

These are not preferences. Breaking one is a bug.

- **Never upload the user's JavaScript.** Capture DOM states, not code. No bundle, no
  `<script>`, no inline `on*` handlers, no `javascript:` URLs.
- **Never capture** `localStorage`, `sessionStorage`, or cookies.
- **Credential fields are tracked at capture time, not read at serialization time.** The rule is
  not `input[type=password]` — a show-password toggle makes it `type="text"`. See `DESIGN.md`
  decision 15.
- **The viewer allows exactly one script: Frost's own runtime.** `sandbox="allow-scripts"` — never
  alongside `allow-same-origin` — plus `script-src 'sha256-...'` and `connect-src 'none'`. The
  runtime is required for state transitions, so a blanket `default-src 'none'` breaks the product.
  See `DESIGN.md` decision 12.
- **Preserve the CSSOM. Never flatten to computed styles.** Flattening kills `:hover`, `:focus`,
  and media queries — hover fires against the reviewer's real mouse, and media queries are what
  make the page reflow at their window width now that the viewport toggle is cut.
- **PII detection suggests, never auto-redacts**, and scans the *serialized output*, not the
  rendered page. Local detection only — never send page content to a third-party API to find
  secrets in it.
- **Blocked navigation must not look disabled.** Reviewers are giving feedback on how the page
  looks; restyling links changes what they are reviewing. Intercept on interaction only.
- **Transitions use stamped ids, never selectors.** Stamp `data-frost-id` on `event.target` during
  capture; walk up from `event.target` at replay.
- **Capture refuses anything that isn't a local address.** localhost, 127.0.0.1, private ranges,
  `.local`, `.test`. Resolve the hostname first and check the resolved IP, not the string. Without
  this, Frost is a phishing page host. See `DESIGN.md` decision 16.

## Stack

Forced by the design:

- Node — it's a CLI distributed via npx
- Playwright or Puppeteer — something has to drive a real browser

Decided:

- Vue for the viewer, when it exists — see `DESIGN.md` decision 11. Build the capture engine
  first in something already familiar; Vue starts when the viewer does.

Open:

- TypeScript vs plain JS
- Hosting, database, everything on the server side

No framework or dependency added without a reason recorded in `DESIGN.md`.

## Conventions

- The capture engine must run with no server, no account, and no network.
- Prefer projection over redaction: build the object with the fields you want rather than
  taking everything and blanking some. Never spread a full record into a narrower shape.
- Every claim in user-facing copy must be literally true. "Snapshots aren't downloadable by
  reviewers" is true. "Reviewers can't keep a copy" is not, because Ctrl+S exists.
- Never use "all" or "any" to make a claim land better. "Click through it" is true. "Test all the
  interactions" is not.
- **No em dashes anywhere.** Not in docs, not in the README, not in commit messages, not in code
  comments. Use a comma, a colon, or a full stop.

## Working agreements

- Record design decisions in `DESIGN.md` with the reasoning, not just the conclusion.
- When a decision changes, revise it in place with a dated note saying what it used to be. Someone
  reading later should be able to see what changed and why.
- Ask before adding a dependency, and record the reason in `DESIGN.md`.

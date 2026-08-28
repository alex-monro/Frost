# Frost

Share a working copy of your web page with a link. No deploy needed.

Point a CLI at a page running on localhost and you get a link. Whoever opens it sees the page as it
normally looks and can click through it, opening the menu, triggering the modal, hovering things,
long after your dev server is off.

## What it doesn't do

Links and forms are inert, and anything that would hit an API does nothing. Only the states that
were captured are clickable. That's the price of never uploading your JavaScript: your bundle, your
environment variables and your tokens stay on your machine.

**Status: pre-build.** Nothing is implemented yet. Scope, decisions and reasoning live in
[`DESIGN.md`](./DESIGN.md).

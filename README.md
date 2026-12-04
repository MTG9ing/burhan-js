# برهان (Burhan)

**Burhan is an Arabic site for learning JavaScript from scratch: every example runs on the page and its output is copied from the run.** The output is copied from a real execution on a pinned Node version, not typed by hand. If a proof fails or prints something unstable, the build stops and nothing ships.

**Live: <https://mtg9ing.github.io/burhan-js/>**

![برهان](https://mtg9ing.github.io/burhan-js/og/home.png)

## What is inside

- 66 lessons, from values and types to the event loop, generators and the ES2025/2026 additions.
- 213 reference pages for the language surface (Array, Object, String, Number, Math, Date, Map, Set, Promise, RegExp), each with a signature, the wrong mental model corrected, a proof that ran, and an MDN link.
- 8 start-from-zero steps for a first program on your own machine.
- 4 comparison pages (map vs forEach, Promise.all vs allSettled vs race, let vs var vs const, JavaScript vs TypeScript).
- 101 quiz questions with per-option reasoning, plus a timed interview mode and a code challenge mode.
- An in-page runner (Web Worker, no DOM), an engine animation, a JS history timeline with sources, a glossary and a search.
- Public API: <https://burhan-api.mtg9ing.workers.dev>
- Feeds: [`/atom.xml`](https://mtg9ing.github.io/burhan-js/atom.xml) · [`/feed.json`](https://mtg9ing.github.io/burhan-js/feed.json)

## How the proofs work

Lesson, reference, comparison and quiz content is authored as text files, then generated: the generator executes every code block on a pinned Node version and stores the real output next to the code. The site is a static Next export, so the pages are plain HTML with the answer, the code and its output already in them.

The build fails on: a proof that throws, a proof with empty output, a page whose answer block is missing, and a description that drifts from the answer text.

## Stack

Next.js static export, TypeScript, a Cloudflare Worker + Postgres for the API, GitHub Pages for hosting. Arabic-first RTL, Egyptian dialect prose, Latin technical terms.

## Status

Active. Reference coverage and practice depth keep growing; the JavaScript track comes before Node, Bun and TypeScript.

## Author

Created by Mohammed Talaat Ghazy (https://github.com/MTG9ing).

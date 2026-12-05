# Design contract: curtisjlee.vercel.app

Every page is built from this file. If a page needs something that isn't here, add it here first.

## The idea

A recruiter should understand how Curtis thinks after one scroll: **Listen. Reflect. React.**
The home page tells that as one story on a night sky. A single constellation line draws itself as
you scroll, splits at *React* into a data path and a solutions path, braids through every job
(each role needed both), and joins again at "Hire the framework."

## Color

Dark sky, white stars, nothing else. No accent color and no colored backgrounds.

| Token | Hex | Job |
|---|---|---|
| sky | `#07090f` | page background |
| sky-2 | `#0e111a` | cards, code blocks |
| star | `#f2f3f7` | text, stars, lit marks, primary button |
| dim | `#9ca2b4` | secondary text (7.6:1) |
| faint | `#5b6175` | unlit stars and tertiary marks only, never body text |
| rule | `#1b1f2c` | hairlines and borders |
| line | white at 55% | the constellation line |

Data vs. solutions is shown with words ("Data", "Solutions") and position (up/down on the
branch, above/below a role star), never with color.

## Type

- **Climate Crisis** (self-hosted) for the big one-word story screens only: Listen., Reflect., React., Where they meet., Hire the framework. Never for full sentences.
- **Unbounded** (self-hosted, variable) for every other title: round, wide, heavy. Sizes run about 20% smaller than a normal sans because it is wide.
- **Unbounded light (300)** for short lines: kickers, sublines, proof lines, summaries, captions. **Inter** only for long paragraphs and small UI text.
- **Inter** (self-hosted, variable) for body text, labels and numbers. Chosen by Curtis.
- Sentence case everywhere. No all-caps labels, no decorative numbering.
- Keep copy to one line per story screen: a headline, one sentence, one proof number.

## Layout

- Home: the sideways story (pinned, vertical scroll drives it), then a normal vertical "details"
  section: all work, experience, toolkit, contact.
- Phones, short screens and reduced motion get the same story stacked vertically with the line
  running down the left. Each branch stays together.
- Max width 1160px for the details. Rows are separated by hairlines. No shadows.

## Signature details

1. **The constellation line.** Stars stay dim until the line reaches them, then light up and keep
   a slow pulse. Background stars are static, with a few twinkling.
2. **The orbit.** Scroll progress is a satellite circling a planet in the bottom-right corner
   (top of the page = 12 o'clock, one lap = the bottom). Inside the story it names the chapter.

Nothing else moves. Every animation is off under `prefers-reduced-motion`.

## Charts

Embedded charts (data projects) draw for the dark page (`#theme=night`), use Inter, keep text in
the ink colors, and give every mark a hover tooltip. See the dataviz rules in the chart files.

## Motion

Motion only shows something that is true about the work. Everything holds still with reduced motion.

- Sky: a sparse star canvas behind every page twinkles and drifts with the pointer (`Sky.tsx`).
- Story: a light rides the front of each line as it draws. The split, each role and the meeting point flash once when the line reaches them. Nearer dust drifts with the pointer.
- Numbers count up when they come into view. In "A → B" figures, A holds and B moves from A (`Motion.tsx`).
- Before/after bars: the after bar starts at the before length and shrinks into place.
- Clicking a project star zooms into it, then the case study fades in.
- Widgets: markdown can mount an interactive piece with `<div data-widget="name"></div>` (registry in `Widgets.tsx`). Plak uses `plak-game`.

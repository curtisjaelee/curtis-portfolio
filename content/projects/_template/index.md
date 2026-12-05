---
# 1. Copy this whole _template folder and rename it (e.g. "my-new-project").
#    The folder name becomes the URL: /projects/my-new-project
# 2. Fill in the fields below. Only title and summary are required.
# 3. Drop images into the same folder and reference them as ./image.png
# 4. Commit / upload to GitHub. Vercel rebuilds the site in ~1 minute.
title: Project Name
short_title: Short name     # optional: label in the home-page constellation
year: 2026
summary: One or two sentences — what it is and why it matters. Shown on cards.
role: Solo / Team of 3 — what you owned          # optional
# The big number on the left of the project list. Real numbers only.
outcome: $32 → $0.30
outcome_label: monthly AWS cost
# Optional before/after bars (real numbers only)
# chart:
#   before: 32
#   after: 0.30
#   prefix: $
#   before_label: Before
#   after_label: After
# Optional: % of the work that was data (rest = systems). Defaults to the tag split.
# mix: 40
# Optional interactive chart: export from Python and drop the .html in this folder.
#   Plotly:  fig.write_html("chart.html", include_plotlyjs="cdn")
#   Altair:  chart.save("chart.html")
# embed:
#   src: ./chart.html
#   height: 480
#   caption: What the reader should notice
# Optional: force which filter this shows under (data | systems). Defaults to the tag split.
# lead: data
# One line each — shown as Problem / Approach / Result
problem: What was broken, and for whom?
approach: What you did about it.
result: What changed — a number if you have one.
# Tags: blue = data work, purple = systems / delivery work
data: [Python, SQL, pandas]
systems: [AWS, React]
featured: false        # true = show on the home page
order: 10              # lower numbers show first (optional)
cover: ./cover.png     # optional image shown at the top of the page
draft: true            # remove this line (or set false) to publish
links:
  repo: https://github.com/curtisjaelee/your-repo
  demo: https://your-demo-link.com
---

## Context

Anything a reader needs to know that didn't fit in one line above.

## What I built

- Key piece 1
- Key piece 2

## Results / what I learned

Numbers beat adjectives: cost, speed, accuracy, users, time saved.

![Screenshot](./screenshot.png)

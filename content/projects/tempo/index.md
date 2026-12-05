---
title: Tempo
year: 2026
summary: Adaptive task scheduler that ranks your day by energy, difficulty and deadlines, then learns from what you actually finish.
outcome: 4 signals
outcome_label: energy, difficulty, duration, deadline
problem: Static to-do lists ignore how much energy you actually have.
approach: Weighted scoring over four signals, tuned with behavioral data on planned vs. actual time.
result: A daily plan that reorders itself and explains why.
data: [Python, pandas, Behavioral data, Scoring model]
systems: [React]
featured: true
order: 3
links: {}
---

## What it does

Tempo orders a day's tasks using a weighted score built from energy level, task difficulty,
duration and deadline proximity, and shows a "why this order" explanation for each task.

## The data side

- Processed behavioral data with pandas (planned vs. actual duration, completion outcomes)
  to find temporal productivity patterns
- Feedback-driven rescheduling that adjusts ordering based on past completion behavior
- A web UI with a drag-to-reorder daily plan

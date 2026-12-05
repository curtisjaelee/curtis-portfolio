---
title: Photo AI
short_title: Photo AI
year: 2026
summary: A personal image search engine that learns which photos you like and ranks a whole library by your taste, without sending your photos anywhere.
outcome: Your taste
outcome_label: learned from your own picks, then used to rank the whole library
problem: Big photo libraries bury the shots people care about, and generic "best photo" filters don't know your taste.
approach: Vision embeddings with cosine similarity, plus a learned aesthetic model trained on held-out preference data.
result: Ranked against heuristic and nearest-neighbor baselines with Precision@K and NDCG, in a privacy-first pipeline.
data: [Python, PyTorch, OpenCLIP, NumPy, Ranking metrics]
systems: [Core ML, Incremental indexing]
lanes: [data]
featured: true
order: 0
links: {}
---

## The problem

Photo libraries get huge, and the shots you care about end up buried. Generic filters can guess what a "good" photo
looks like, but they don't know what *you* like.

## What I built

- An image retrieval engine that turns photos into vision embeddings (OpenCLIP) and finds related shots with cosine similarity
- An aesthetic ranking model that learns your preferences from the photos you pick
- A privacy-first indexing pipeline with incremental processing, duplicate detection and feedback that adapts as you use it

## How I checked it

I trained and evaluated the ranking models against simple heuristic and nearest-neighbor baselines, using Precision@K
and NDCG on held-out preference data. Beating a baseline matters more than a big number on its own.

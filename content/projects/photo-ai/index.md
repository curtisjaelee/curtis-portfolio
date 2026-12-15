---
title: Photo AI
short_title: Photo AI
year: 2026
summary: Point it at a folder of thousands of photos and get back the 20 you'd actually post, ranked by your own taste. Everything runs on your laptop, and no photo leaves it.
role: Solo. Design doc, ML, pipeline and app
outcome: Top 20
outcome_label: photos you'd post, picked from thousands on your own laptop
problem: People take thousands of photos and post a handful. "Best photo" features judge sharpness, not taste.
approach: A frozen CLIP encoder sees each photo. A small taste model, trained on a few hundred of your picks, judges it.
result: In progress. The bar is beating the best baseline by 15+ points of Precision@20 on events the model never saw.
data: [Python, PyTorch, OpenCLIP, NumPy, Ranking metrics, Bradley–Terry]
systems: [SQLite, FastAPI, Streamlit, OpenCV, Core ML]
lanes: [data]
featured: true
order: 0
links: {}
---

<p class="status">In progress · design done, building the first version</p>

## The problem

People take thousands of photos and post a handful. Finding those few means scrolling past bursts, duplicates
and screenshots by hand.

Phones already have "best photo" features, but they judge technical quality: sharp, well exposed, nicely lit.
That isn't taste. A slightly blurry photo of friends laughing often beats a perfect sunset. So the system has
to learn what one person posts, not what looks good on average.

**The goal in one line:** given a folder of N photos, return the top 20 this person would post, ranked, with
near-duplicates removed and variety enforced.

## The rules I set

- Rank a library of up to 50,000 photos
- Learn taste from a few hundred picks, and keep improving from feedback
- Run fully on the user's machine. Photos, metadata and labels never leave it
- Show useful results within seconds, and index 10,000 photos in under 30 minutes on a laptop CPU

## How it works

A library goes through a funnel. Each stage throws out what clearly isn't worth posting, so the expensive
judging only happens on what's left.

<ol class="funnel">
<li><b>Add a folder</b><span>Scanned in place, nothing copied. A content hash skips photos it has already seen.</span></li>
<li><b>Clean up</b><span>Drop screenshots, receipts and documents. Group bursts and near-copies, keep the best of each.</span></li>
<li><b>See</b><span>One CLIP embedding per photo, plus sharpness, exposure, contrast and color stats.</span></li>
<li><b>Judge</b><span>The taste model scores every photo by how likely you are to post it.</span></li>
<li><b>Pick</b><span>Take the top scores, skipping anything too similar to a photo already picked, until there are 20.</span></li>
</ol>

Say you add an 800-photo trip folder. You get back 20 photos spread across the trip, ready for a carousel. And
while a big library is still indexing, a provisional ranking shows up right away.

## The model

A frozen CLIP encoder does the seeing. A small model on top of its embeddings does the judging. That split keeps
training down to seconds and the labels needed down to hundreds.

I don't trust a fancy model until it beats simple ones, so the scorers form a ladder. Each one has to beat every
rung below it:

| Scorer | How it scores | Labels needed |
|---|---|---|
| Heuristic | Weighted mix of sharpness, exposure and color | None |
| Zero-shot CLIP | Closer to "a stunning, well-composed photo" than to "a blurry, boring snapshot" | None |
| Taste vector | Similarity to the average of photos you liked | A few likes |
| Taste model | Logistic regression, then a small MLP, on embedding + stats. Pairwise picks train with a Bradley–Terry loss | 200+ |
| Taste model + prior | Pretrained on your Pinterest boards or past posts, then tuned on your own picks | 100+ of yours |

The first two need no labels, so the app is useful on day one. Labeling is fast: five minutes of "post" or
"skip" on the keyboard, and the next ranking gets better.

A few details that matter more than they look:

- "Post" is likely under 10% of photos, so the classes get weighted
- Recent picks count more, because taste drifts
- Every trained model is saved with its version and its scores, so I can always tell which model made a ranking

## How I'll know it works

The headline result is how far the taste model beats the baselines on photos it never saw, confirmed by people
in a blind test.

- **Split by event, not at random:** Hold out whole days and trips. A random split puts shots from the same burst
  on both sides and makes every model look better than it is
- **Offline metrics:** Precision@10, Precision@20 and NDCG@20 for every scorer on the same held-out set, with
  95% confidence intervals
- **Real posts:** Check where my past Instagram posts land in their own camera roll
- **Blind test:** 5 to 10 people see two photos from the same event, the model's pick and the runner-up, and
  choose which they'd post
- **Look at the top 20:** Read the actual photos for patterns, like too many sunsets or too few people

| Metric | What it measures | Target |
|---|---|---|
| Precision@20 | Share of the top 20 you'd actually post | Best baseline + 15 points |
| NDCG@20 | Whether the best photos sit at the very top | Beats best baseline |
| Blind preference | How often people pick the model's photo | Above 60% |
| Real-post hit rate | Past posts landing in the top 10% of their camera roll | Above 50% |
| Indexing speed | Photos embedded per minute on a laptop CPU | 300+ |

These targets are starting guesses. I'll reset them once the baselines are measured.

## What could go wrong

- **Postable isn't pretty:** The model could rank perfect but meaningless shots first. A people signal and the
  real-post test guard against that
- **Too few labels:** A few hundred examples can overfit. The no-label scorers stay as fallbacks, and pairwise
  picks get more out of each label
- **Pinterest teaches the wrong lesson:** Pro photos can teach "pro vs. amateur" and sink every phone shot, so they're
  only a starting point, and all testing happens on your own library
- **A leaky test:** Burst shots on both sides would inflate the scores. The event split, plus a check on duplicate
  groups, stops it

## The plan

At a few hours a day, the core result lands in week 3 and a usable app in week 5. Week 3 is the gate that
matters: if the taste model doesn't beat the best baseline on held-out events, I fix the labels and features
before building any more interface.

**Later:** search by description ("beach at dusk", ranked by taste), picks spread across days and places,
a people signal, and an on-device iPhone version with Core ML.

**Stack:** Python, PyTorch and OpenCLIP for embeddings, NumPy for everything after, OpenCV and Pillow for images,
SQLite for the index, FastAPI and Streamlit for the app.

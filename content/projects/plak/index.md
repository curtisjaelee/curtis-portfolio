---
title: Plak
year: 2026
summary: Full-stack activity-ranking app where couples compare options head-to-head. React/TypeScript on serverless AWS, architected to run under $0.30/month.
role: Solo. Design, frontend, backend and infrastructure
outcome: $32 → $0.30
outcome_label: monthly AWS cost
chart:
  before: 32
  after: 0.30
  prefix: $
  before_label: NAT Gateway
  after_label: VPC endpoint
problem: Couples can't decide what to do together.
approach: Head-to-head comparisons ranked with binary-search insertion, on a fully serverless AWS stack.
result: Shipped on AWS, architected to run under $0.30/month.
data: [PostgreSQL, Ranking algorithm, Data modeling]
systems: [AWS CDK, Lambda, API Gateway, Cognito, CloudFront, GitHub Actions, React]
featured: true
order: 1
links:
  repo: https://github.com/curtisjaelee/plak
---

## The problem

Couples are bad at deciding what to do. Plak turns "I don't know, what do you want?" into a
quick series of head-to-head comparisons and builds a ranked list from the answers.

## How it works

The live demo is offline for now. Here is the app, start to finish.

<div class="shots">
<figure><img loading="lazy" src="./screens/1-sign-up.jpg" alt="Plak sign-up screen with name, email, password and an optional invite code"><figcaption>Sign up, or join with your partner's code</figcaption></figure>
<figure><img loading="lazy" src="./screens/2-invite.jpg" alt="Empty list with a six-character invite code to share with a partner"><figcaption>Share one code. You both see the same list</figcaption></figure>
<figure><img loading="lazy" src="./screens/3-new-date.jpg" alt="New date form: name, date, category, how it was, photo and notes"><figcaption>Log a date in a few taps</figcaption></figure>
<figure><img loading="lazy" src="./screens/4-compare.jpg" alt="Head-to-head screen asking which was the better date, Rooftop Ramen Night or movie"><figcaption>Pick the better one. Binary search finds its rank</figcaption></figure>
<figure><img loading="lazy" src="./screens/5-ranked.jpg" alt="Ranked list of 20 dates with photos, categories and dates"><figcaption>The ranked list, filterable by category</figcaption></figure>
<figure><img loading="lazy" src="./screens/6-detail.jpg" alt="Date detail page with photo, times-done counter and notes"><figcaption>Photos, notes and a repeat counter on every date</figcaption></figure>
</div>

## The ranking, in ten seconds

<div data-widget="plak-game"></div>

## What I built

- A React/TypeScript frontend served from S3 + CloudFront
- A serverless backend on Lambda and API Gateway with JWT-authorized routes via Cognito
- A multi-tenant Postgres data model on RDS, with S3 presigned-URL uploads
- A binary-search insertion ranking algorithm, so each new item takes O(log n) comparisons
- All infrastructure defined as code in AWS CDK

## Cutting the bill from $32 to $0.30

The first version needed a NAT Gateway so Lambdas in the VPC could reach S3, at about
$32/month on its own. Replacing it with a VPC Gateway Endpoint, choosing serverless compute
over EC2 and staying inside free-tier coverage brought the whole app under **$0.30/month**.
Along the way I traced a Lambda timeout back to the missing S3 network path.

## Shipping

A GitHub Actions pipeline runs lint → unit tests → `cdk diff` → staged deploy, with smoke
tests and rollback on failed health checks.

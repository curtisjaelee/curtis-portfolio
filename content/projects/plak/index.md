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
result: Live app on AWS, architected to run under $0.30/month.
data: [PostgreSQL, Ranking algorithm, Data modeling]
systems: [AWS CDK, Lambda, API Gateway, Cognito, CloudFront, GitHub Actions, React]
featured: true
order: 1
links:
  repo: https://github.com/curtisjaelee/plak
  demo: https://d1f1ffj966e44z.cloudfront.net/
---

## The problem

Couples are bad at deciding what to do. Plak turns "I don't know, what do you want?" into a
quick series of head-to-head comparisons and builds a ranked list from the answers.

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

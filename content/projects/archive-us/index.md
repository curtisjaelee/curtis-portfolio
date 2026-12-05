---
title: Archive Us
year: 2026
summary: Private shared media archive. Migrated from Supabase to AWS (RDS, S3, Cognito) with CDK.
outcome: Supabase → AWS
outcome_label: platform migration
problem: A private shared archive needed scoped access to large video files.
approach: Relational schema for time-based entries, S3 presigned uploads, least-privilege IAM.
result: Migrated off Supabase to RDS, S3 and Cognito, all deployed with CDK.
data: [PostgreSQL, Schema design]
systems: [AWS S3, RDS, Cognito, AWS CDK, IAM]
featured: true
order: 2
links:
  repo: https://github.com/curtisjaelee/archive-us
---

## What it is

A private, shared archive of photos and videos organized over time, with object-level
access control so each person only sees what they should.

## What I built

- A relational Postgres schema modeling time-based entries and user relationships
- An upload-and-retrieval pipeline for large video files using S3 presigned URLs, with
  structured metadata in the database
- A migration from Supabase to AWS (RDS, S3, Cognito) deployed via CDK, covering schema export,
  cutover and least-privilege IAM policies

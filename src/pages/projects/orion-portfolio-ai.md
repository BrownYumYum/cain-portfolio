---
layout: ../../layouts/ProjectLayout.astro
title: "ORION Jr. — Portfolio Assistant"
description: "A recruiter-facing portfolio AI with build-time knowledge synchronization, Role Explorer, controlled access and usage monitoring."
category: "Full-stack AI · Serverless"
---

# ORION Jr. — Portfolio Assistant

ORION Jr. is the interactive guide I developed for this website. It helps recruiters explore my public engineering projects, experience and qualifications through conversation. ORION Jr. is the friendly, smaller companion in the ORION application family. It uses its own provider-hosted inference engine, separate from ORION Desktop — Starforge Edition.

[Launch Ask ORION Jr. →](/orion/) — access code required.

## Architecture and implementation

An Astro interface sends authenticated requests to Netlify Functions. The server uses the Anthropic SDK through Netlify AI Gateway with public portfolio context. The underlying model is provider-hosted, not a custom-trained ORION foundation model or a connection to my desktop computer.

## Keeping portfolio knowledge synchronized

**December 8, 2026 · Build-time knowledge pipeline**

The original assistant relied on a manually maintained knowledge snapshot. Adding a project or credential to the website did not automatically update its answers. That created a risk of stale evidence, particularly when recruiters used Role Explorer to compare job requirements against my latest work.

I replaced that workflow with a deterministic build-time pipeline:

1. Netlify runs the regression tests and Astro builds the public website.
2. A Node.js generator uses parse5 to extract text from the rendered public pages, including professional About sections, recent milestones, the Learning Hub, Gear, the project index and automatically discovered top-level project case studies.
3. The generator validates required pages and sections, checks the context size, and writes a server-only knowledge module with a SHA-256 fingerprint of the generated public evidence.
4. Both authenticated chat and Role Explorer receive the same generated evidence through the existing Netlify Function and AI Gateway. Dated supplemental notes preserve important audit qualifications.

The pipeline excludes administrative routes, personal journey sections, hidden controls and scripts. It fails the build if a required source is missing or the public context exceeds its configured 100,000-character budget, rather than silently dropping information. Regression tests cover extraction, privacy exclusions, new-project discovery, missing sources and deterministic fingerprints.

This means new supported portfolio content, such as Salesforce training and the home NAS case study, can become available to the assistant on the next successful deployment without manually duplicating project descriptions. It is a build-time synchronization design, not live web browsing, model retraining or a vector database. No additional inference calls are needed to generate the knowledge module. The assistant still distinguishes completed credentials, planned exams, planned education and measured versus projected outcomes.

The implementation and regression checks passed the Netlify deploy preview before the changes were merged. Production behavior and authenticated end-to-end answers have not yet been independently verified.

## Access management

Individual recruiter codes are randomly generated, stored as hashes, and subject to expiration and question quotas. Signed sessions and a separately authenticated administrator dashboard support personalized welcome templates, code revocation, additional question allowances and time extensions.

The visitor interface is designed to show remaining questions and expiration information. Quota reservation occurs before inference; failed AI attempts count toward the allowance. Aggregate provider usage reporting tracks response outcomes and tokens without storing chat text in the access registry. Provider data policies still apply.

## Engineering choices

The application supplies public portfolio context and a consistent ORION Jr. identity through system instructions. It distinguishes the application developer, Cain Macias, from the underlying model developer and identifies the configured inference model when asked. This is application-level identity and attribution, not foundation-model training. It is instructed to distinguish implemented work from future plans. It does not have access to private employer records or business-system tools. The interface progressively reveals completed answers rather than claiming live token streaming.

## Current status

The application is available through the website's Ask ORION Jr. navigation. The administrator login and code-generation interface have been exercised. Recent quota extension and usage monitoring changes have source and mock-storage checks; their latest live behavior has not yet been fully verified. Usage reporting is best effort, not authoritative billing data.

[Explore ORION Desktop](/projects/orion-desktop/) for the separate native local-model application.

## Role Explorer and owner interview

Role Explorer compares pasted job requirements or imported documents against documented skills and case studies using the same build-generated public evidence as ordinary chat. It identifies evidence, transferable experience, gaps and questions to clarify, without generating a hiring verdict or personality score. The owner-only interview lets me save private professional reflections and explicitly publish selected answers by leaving other fields blank. Published self-reported preferences inform ordinary portfolio conversation, not role comparison. The implementation extracts selectable PDF, DOCX and TXT text in the browser for review before submission. Only reviewed text is sent to the AI provider. Scanned PDFs require manual text entry; live document compatibility is still being validated.

## Conversational experience

ORION Jr. uses an original assistant persona designed for clear, natural conversation: concise direct answers, context-aware follow-ups, restrained humor, evidence-backed explanations, and uncertainty when information is missing. It uses a bounded recent conversation history and owner-approved professional reflections to make conversation more personal without pretending to be human or making unsupported claims. Its persona is configured through instructions, not a separately trained model.

## Project guide

A small ORION Jr. invitation appears on the Work page and individual case studies. Visitors can dismiss it or open the assistant with a predefined, project-specific question ready to edit after unlocking. The invitation itself makes no inference requests and uses no question allowance. The project guide's latest live behavior remains to be verified.

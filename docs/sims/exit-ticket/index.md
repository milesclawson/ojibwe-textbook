---
title: Chapter Exit Ticket
description: A reusable 90-second reflection and accuracy-feedback widget embedded at the end of every chapter
---

# Chapter Exit Ticket

The exit ticket appears at the bottom of every chapter. It takes under 90 seconds and serves two purposes:

1. **Student reflection** — a quick confidence check so students leave the chapter with a clear sense of where they stand.
2. **Community accuracy feedback** — a structured way for Ojibwe-speaking students, family members, or community members to flag language errors or confirm correct content.

## How It Works

The widget is a single parameterized HTML file (`main.html`) embedded via `<iframe>` with URL query parameters that set the chapter title and teacher email address. No backend is required.

| Parameter | Purpose | Example |
|-----------|---------|---------|
| `chapter` | Chapter key for identifying feedback | `01-aaniin` |
| `title` | Human-readable chapter name shown in the header | `Aaniin` |
| `lang` | Language name shown in the feedback text | `Ojibwe` |
| `obj` | Language objectives, separated by `\|` | `name six foods\|say I am hungry` |
| `ais` | AIS 130 label shown above the objectives | `AIS 130 · Outcome 4` |
| `email` | Pre-fills the mailto: link for feedback submission | `teacher@school.edu` |

## Steps (< 2 minutes)

1. **Confidence rating** — 5-point emoji scale (😕 → 🌟)
2. **Language objectives** — can-do statements tied to AIS 130 (I can / Almost / Not yet). Shown when the page passes `obj` and `ais`.
3. **Accuracy check** — Did anything seem incorrect, unrecognized, or confirmed accurate?
4. **Detail** (if flagging or confirming) — Free-text note + Ojibwe language background
5. **Done** — Pre-filled email link to send feedback directly to the course teacher

## For Teachers

When a student submits feedback, their email app opens with a pre-formatted message including:
- Chapter name
- Confidence level
- Accuracy assessment
- Their specific note (if any)
- Their language background

Feedback from heritage speakers or community members carries the highest weight for accuracy corrections and should be forwarded to the cultural liaison.

## Live Preview (Chapter 1)

<iframe src="main.html?chapter=01-aaniin&title=Aaniin&email=miles.c.lawson%40gmail.com" width="100%" height="420px" scrolling="no" style="border:none;border-radius:8px;box-shadow:0 1px 4px rgba(0,0,0,.12);"></iframe>

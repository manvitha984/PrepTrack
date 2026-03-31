# PrepTrack

Learn, analyze mistakes, and revise intelligently - a lightweight coding-interview prep tracker with analytics + spaced revision.

## Overview

PrepTrack is a **Next.js (App Router) + TypeScript** web app to log solved problems (topic, difficulty, confidence, mistake type, notes) and get a simple **spaced-repetition style revision schedule**. It includes a **dashboard** with charts and actionable insights, plus a **Problems page** with fast filtering and one-click revision ratings.

Everything is stored locally in your browser.

## Features

* **Problem Logging**

  * Add problems with: title, topic, difficulty, confidence, mistake type, notes, and improvement notes.
* **Problems List**

  * Filters, search, and quick access to revision actions.
* **Revision Scheduling**

  * Spaced-repetition style with due dates.
  * Review actions: **Hard / Good / Easy**.
* **Dashboard Analytics (Recharts)**

  * Mistake distribution (pie chart)
  * Difficulty breakdown (donut chart)
  * Problems solved per topic (bar chart)
  * Revision status (done vs due)
  * Weak topics + focus area suggestions

* **Local Persistence**

  * Stores all data in browser LocalStorage
* **Toast Notifications**

  * For add/update/delete/review actions

## Tech Stack

* Next.js (App Router)
* React
* TypeScript
* Tailwind CSS
* Recharts
* Browser LocalStorage (persistence)

## Getting Started

### Prerequisites

* Node.js (LTS recommended)
* npm (or pnpm / yarn / bun)

### Install & Run

```bash
npm install
npm run dev

Open http://localhost:3000
```

## How To Use

### 1) Add Problems

* Go to Problems page
* Click Add Problem
* Fill in fields like Confidence (1–5) and Mistake Type
* Save the problem

### 2) Review Due Problems

You can review problems in two places:

* Dashboard: “Revise Today” section
* Problems page: cards show Due and review buttons

**Ratings Mapping:**

| Button | Rating |
| ------ | ------ |
| Hard   | 3      |
| Good   | 4      |
| Easy   | 5      |

Each review updates the next due date automatically.

### 3) Understand Insights

* Weak Topics: Topics with low average confidence (≤ 2.5)
* Focus Areas: Coaching suggestions based on repeated mistakes and weak topics

## Data Storage (Local Only)

PrepTrack stores everything in your browser’s LocalStorage:

* Problems key: `preptrack-problems-v1`
* Legacy fallback key: `preptrack`
* Theme key: `preptrack-theme-v1`

See implementation in: `src/utils/storage.ts`

## Revision System (How It Works)

Each problem stores spaced-revision fields like:

* Next due date
* Interval (days)
* Repetitions count
* Review history

**Core logic:**

* Due detection & date math → `revision.ts`
* Applying a review (Hard/Good/Easy) → `revision.ts`
* Wired to UI actions → `ProblemsContext.tsx`

## Project Structure (Key Files)

**Routes**

* Dashboard page: `page.tsx`
* Problems page: `page.tsx`

**State / Persistence**

* Problems + theme + toasts context → `ProblemsContext.tsx`
* LocalStorage + migrations → `storage.ts`

**Revision & Analytics**

* Revision scheduling → `revision.ts`
* Dashboard analytics → `analytics.ts`

**UI Components**

* Dashboard charts/cards → `DashboardStats.tsx`
* Add/Edit modal → `AddProblemModal.tsx`
* Problem card → `ProblemCard.tsx`
* Due revision list → `RevisionList.tsx`

<a id="readme-top"></a>

<div align="center">
  <h1 align="center">AutoBidder AI + TinyFish</h1>
  <p align="center">
    A delegated worker system for procurement teams that discovers opportunities,
    extracts requirements, prepares bid responses, and routes human approval
    before submission.
  </p>
  <p align="center">
    <a href="#about-the-project"><strong>About The Project</strong></a>
    ·
    <a href="#screen-gallery"><strong>Screen Gallery</strong></a>
    ·
    <a href="#getting-started"><strong>Getting Started</strong></a>
    ·
    <a href="#usage"><strong>Usage</strong></a>
    ·
    <a href="#11-milestones"><strong>Milestones</strong></a>
  </p>

[![Next.js][next-badge]][next-url]
[![React][react-badge]][react-url]
[![TypeScript][typescript-badge]][typescript-url]
[![Supabase][supabase-badge]][supabase-url]
[![TinyFish][tinyfish-badge]][tinyfish-url]

</div>

## Table of Contents

- [About The Project](#about-the-project)
  - [Built With](#built-with)
- [Screen Gallery](#screen-gallery)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
- [Usage](#usage)
  - [Current Demo Surface](#current-demo-surface)
  - [Backfill CLI](#backfill-cli)
  - [Persisted Data](#persisted-data)
- [Product Strategy](#product-strategy)
- [11. Milestones](#11-milestones)
- [12. Success Metrics](#12-success-metrics)
- [13. Expansion Opportunities](#13-expansion-opportunities)
- [14. Key Product Insight](#14-key-product-insight)
- [Repository Notes](#repository-notes)

## About The Project

AutoBidder AI + TinyFish is designed as a procurement operations system where
specialized agents replace the manual roles that usually slow down the bidding
pipeline.

Instead of making teams click through a stack of disconnected tools, the
product organizes work as delegated execution:

- A discovery agent scans fragmented procurement portals and surfaces
  high-probability opportunities.
- A document agent extracts requirements, deadlines, and compliance signals from
  source materials.
- An analysis agent maps risks, missing information, and historical context.
- A submission agent assembles pre-fills, routes approvals, and prepares the
  final submission package.

This repository currently ships two concrete pieces of that vision:

- A Next.js 16 demo workspace with dashboard, discovery, document analysis, and
  submission pipeline screens.
- A TinyFish-to-Supabase backfill workflow that imports run data so the UI can
  operate without depending on live crawling during demos.

> The product should not behave like a tool.
>
> It should feel like a delegated worker system where each agent replaces a
> human role in the bidding pipeline. If users still feel like they are "using
> software," the product has failed.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

- [Next.js 16](https://nextjs.org/)
- [React 19](https://react.dev/)
- [TypeScript 5](https://www.typescriptlang.org/)
- [Supabase](https://supabase.com/)
- TinyFish API integration via [`src/lib/tinyfish.ts`](src/lib/tinyfish.ts)

## Screen Gallery

| Discovery | Dashboard |
| --- | --- |
| ![Discovery Results](public/readme/discovery-results.png) | ![Dashboard Overview](public/readme/dashboard-overview.png) |
| Opportunity discovery across sam.gov, GSA, and regional portals. | A live operations overview of the multi-agent bidding system. |

| Document Analysis | Submission Pipeline |
| --- | --- |
| ![Document Analysis](public/readme/document-analysis.png) | ![Submission Pipeline](public/readme/submission-pipeline.png) |
| Requirement extraction, compliance mapping, and exception review. | Human approval over AI-generated pre-fills before final submission. |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Getting Started

This setup flow covers what is implemented in the repository today: the demo UI
and the TinyFish backfill pipeline.

### Prerequisites

- Node.js 20+ and npm
- A Supabase project with permission to run SQL migrations
- A TinyFish API key

### Installation

1. Clone the repository.

   ```bash
   git clone https://github.com/chocoHacks33/tinyfish.git
   cd tinyfish
   ```

2. Install dependencies.

   ```bash
   npm install
   ```

3. Copy the example environment file.

   ```bash
   cp .env.example .env
   ```

4. Fill in the environment variables.

   | Variable | Required | Purpose |
   | --- | --- | --- |
   | `TINYFISH_API_KEY` | Yes | Authenticates requests to the TinyFish API. |
   | `TINYFISH_BASE_URL` | No | Overrides the default TinyFish API base URL. |
   | `NEXT_PUBLIC_SUPABASE_URL` | Yes for app usage | Browser-safe project URL used by the Next.js app. |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes for app usage | Browser-safe publishable key for client-side Supabase access. |
   | `SUPABASE_SECRET_KEY` | Yes for writes | Server-only key used by the backfill CLI for elevated writes. |
   | `SUPABASE_URL` | Optional | Legacy CLI alias for the project URL; defaults to `NEXT_PUBLIC_SUPABASE_URL` when present. |
   | `SUPABASE_SERVICE_ROLE_KEY` | Optional | Legacy fallback if you have not switched to `SUPABASE_SECRET_KEY` yet. |
   | `OPENAI_API_KEY` | No | Reserved for future LLM-assisted workflows; not required by the current code path. |

5. Apply the Supabase migration in
   [`supabase/migrations/20260328150000_create_tinyfish_backup_tables.sql`](supabase/migrations/20260328150000_create_tinyfish_backup_tables.sql)
   using the Supabase SQL editor or your normal migration workflow.

6. Start the demo app.

   ```bash
   npm run dev
   ```

7. Load example TinyFish data into Supabase when you want the demo to use
   imported runs instead of live data.

   ```bash
   npm run backfill:tinyfish -- --help
   ```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Usage

The repository intentionally separates what is already shipped from what is
still roadmap. Today, the codebase includes a front-end demo shell and a real
backfill/import workflow.

### Current Demo Surface

| Route | Screen | Status | Purpose |
| --- | --- | --- | --- |
| `/` | Dashboard | Implemented | High-level intelligence overview for active bids and agent activity. |
| `/bids` | Discovery | Implemented | Opportunity discovery across procurement portals. |
| `/documents` | Document Analysis | Implemented | Requirement extraction and compliance review workspace. |
| `/pipeline` | Submission Pipeline | Implemented | Pre-fill validation and approval workflow. |
| `/analytics` | Analytics | Placeholder | Navigation stub only; no live screen is implemented. |

### Backfill CLI

The backfill workflow is implemented in
[`scripts/backfill-tinyfish.ts`](scripts/backfill-tinyfish.ts) and normalizes
TinyFish runs into Supabase for demo use.

Show the CLI help:

```bash
npm run backfill:tinyfish -- --help
```

Import explicit TinyFish run IDs:

```bash
npm run backfill:tinyfish -- --run-id <run-id> --run-id <run-id>
```

Import the most recent completed runs since a timestamp:

```bash
npm run backfill:tinyfish -- --since 2026-03-01T00:00:00Z --limit 25
```

Preview normalization without writing to Supabase:

```bash
npm run backfill:tinyfish -- --dry-run --limit 5
```

Supported flags:

| Flag | Description |
| --- | --- |
| `--run-id <id>` | Import one or more specific TinyFish run IDs. |
| `--since <iso>` | Import recently completed runs created after an ISO 8601 timestamp. |
| `--limit <n>` | Limit the number of runs imported in list mode. |
| `--dry-run` | Fetch and normalize data without writing to Supabase. |
| `--verbose` | Print per-run progress logs. |
| `--help` | Show the built-in help text. |

### Persisted Data

The Supabase migration creates two tables for the current workflow:

- `tinyfish_runs`: one row per TinyFish run, including lifecycle timestamps,
  source metadata, the raw payload, and import metadata.
- `tinyfish_results`: normalized result rows derived from each run payload for
  filtering, display, and downstream bid workflows.

The current implementation does not yet download source documents, upload files
to Supabase Storage, or perform automated bid submission against external
portals.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Product Strategy

The sections below describe the intended operating model for the full platform.
They should be read as product direction, not as features already completed in
this repository.

### 3. Portal Fragmentation

Each procurement portal introduces custom logic, navigation patterns, and
submission rules. A single brittle scraper is not enough.

Solution:

- Use a plugin-based scraper architecture.
- Isolate portal-specific behavior behind stable agent interfaces.
- Allow new procurement sources to be added without rewriting the entire
  pipeline.

### 4. Data Accuracy

Incorrect submissions are costly. The system should never silently push weak or
uncertain output into a live bid.

Mitigation:

- Confidence scoring on extracted fields and generated pre-fills.
- A mandatory approval layer before any final submission action.
- Clear escalation paths when agents detect ambiguity, missing data, or policy
  conflicts.

### 10. Security & Compliance

Security controls are part of the product promise, especially for regulated or
public-sector procurements.

Target controls:

- Secure credential storage through a secret manager.
- Role-based access control (RBAC) for operator, reviewer, and admin actions.
- Audit logs for submission decisions and workflow history.
- Encryption at rest and in transit across the stack.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## 11. Milestones

### Phase 1: Weeks 1-4

- Discovery
- Document pipeline
- Basic parsing

### Phase 2: Weeks 5-8

- Pre-fill
- Dashboard
- Notification system

### Phase 3: Weeks 9-12

- Submission workflow
- Analytics

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## 12. Success Metrics

- Save at least 70% of time per bid.
- Reach at least 80% autofill accuracy.
- Reach at least 90% extraction accuracy.
- Double the number of bids submitted per user.

## 13. Expansion Opportunities

- Auto proposal writing with LLM-generated drafts.
- Bid recommendation engine based on fit, history, and risk.
- A marketplace for subcontractors and specialist delivery partners.
- Integration with ERP systems and downstream operating workflows.

## 14. Key Product Insight

The product should not behave like a tool.

It must behave like a delegated worker system where each agent replaces a human
role in the bidding pipeline.

If users still feel like they are "using software," the product has failed.

## Repository Notes

- This repository is a proprietary demo and internal development workspace.
- The UI currently uses a mix of designed screens and mock data to represent the
  target product experience.
- The implemented backend path in this repo is the TinyFish backfill/import
  flow, not a full production submission engine.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

[next-badge]: https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white
[next-url]: https://nextjs.org/
[react-badge]: https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[react-url]: https://react.dev/
[typescript-badge]: https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[typescript-url]: https://www.typescriptlang.org/
[supabase-badge]: https://img.shields.io/badge/Supabase-Platform-3ECF8E?style=for-the-badge&logo=supabase&logoColor=0F172A
[supabase-url]: https://supabase.com/
[tinyfish-badge]: https://img.shields.io/badge/TinyFish-Orchestration-171C2C?style=for-the-badge&logoColor=44E2CD
[tinyfish-url]: https://agent.tinyfish.ai/

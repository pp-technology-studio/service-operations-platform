# Service Operations Platform

A focused command center for service businesses to manage clients, requests,
work ownership, service levels, and operational outcomes.

Built by **Pablozxch Studios** as the first product in a new portfolio of
practical information systems.

**Live product:** [Open the Cloudflare deployment](https://pablozxch-service-operations.pablozxch.workers.dev)

## Product proof

- Responsive service-operations dashboard.
- Search and operational queue filters.
- Work-order selection and lifecycle progression.
- New-request creation with immediate queue updates.
- Clear priority, ownership, SLA, and activity context.
- Accessible keyboard focus and reduced-motion support.

The workspace uses clearly labeled sample data. It does not represent real
clients or fabricated production history.

## Technology

- Next.js 16 and React 19
- TypeScript and Tailwind CSS 4
- vinext and Cloudflare Workers-compatible output
- Cloudflare Workers hosting

## Run locally

Prerequisite: Node.js 24 LTS or newer.

    npm install
    npm run dev

Open http://localhost:3000.

## Validate

    npm run build
    npm test

## Deploy to Cloudflare Workers

Authenticate once with `npx wrangler login`, then run:

    npm run cf:deploy

## Roadmap

- Add organization-scoped authentication.
- Persist clients, requests, work orders, and audit history.
- Introduce roles, service-level policies, and reporting.
- Add API documentation, automated tests, and deployment observability.

## Integrity

Development activity is recorded when it happens. This project does not
backdate commits, fabricate contribution history, or publish empty placeholders.

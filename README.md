# APISentry

Defensive API security and rate-limiting **operations console**. The dashboard visualizes simulated edge middleware traffic so operators can practice reading live request logs, blocklists, and 429/401 signatures.

This is a **monitoring demo only**. It does not send traffic, scan hosts, or exploit anything. Suspicious paths and scanner user-agents are synthetic labels generated in the browser.

## What it shows

- Live request feed (pause/resume) with method, path, IP, status, latency, country, and flag reason
- Mix of normal traffic and defensive detections: rate-limit 429s, auth bursts, path-traversal signatures, scanner UAs
- KPI strip: RPS, blocked %, p95 latency, unique IPs
- Charts: requests over time, status-code breakdown
- Searchable log table with status / method / flagged filters
- Operator IP blocklist — blocked IPs appear as 403 in subsequent simulated events
- Rate-limit policy slider (requests/min) that changes how often 429s appear in the simulation
- Three middleware nodes with derived health

Blocklist and policy persist in `localStorage`.

## Run

```bash
npm run dev
```

```bash
npm run build
```

## Stack

Vite, React 19, TypeScript (strict), Tailwind CSS v4, Recharts, lucide-react.

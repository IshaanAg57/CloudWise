# CloudWise

## 1. Project overview
- **Project:** CloudWise
- **Name and roll number:** Ishaan Agarwal, 2500320100581
- **Problem chosen:** 2, CloudWise
- **Summary:** Cloud service-model advisor: recommends, prices and simulates scaling for startup workloads.

## 2. System parameters
All values are in one file: `config.ts`.

| Parameter | Value |
| Target utilisation | 70% per instance |
| Minimum instances | 1, at every hour |
| Scale-up delay | 1 hour |

The ABES Cloud rate card is also in `config.ts`. The calculation code is in `lib/engine/`.

## 3. Technical architecture
Diagram: `docs/architecture.png`

| Layer | Service | Runs on | Service model | Why |
| Frontend | Next.js pages | Vercel (Hobby) | PaaS | Vercel builds and serves the app; we manage no servers |
| Backend | Next.js API routes as serverless functions | Vercel | PaaS (serverless) | Code runs on demand and scales by itself |
| Database | Neon Postgres | Neon (Free) | PaaS (managed database) | Neon runs and backs up the database; we only use it |
| Storage | Not needed | n/a | n/a | No files are stored |
| Code | GitHub | GitHub | SaaS | Hosted source control |

**Deployment model:** public cloud. Vercel and Neon are shared infrastructure that anyone can use.

The app is stateless: nothing important lives in server memory or on disk. All saved data is in Neon, so a restart or redeploy loses nothing. There are no secrets in the code. The database URL is an environment variable.

## 4. Proof of zero cost
- Vercel Hobby (free)
- Neon Free
- GitHub (free)

No card was entered and no paid plan was started on any platform.

## 5. Scaling to 800 users
If all 800 students use the app at once:
- **What fails first:** the free Neon database, because of its connection limit and its wake-up delay after 5 idle minutes. Saving and loading scenarios would slow down or briefly error. Estimating costs touches no database, so it keeps working.
- **How elasticity helps:** Vercel runs each API request as a serverless function and starts more copies as traffic grows. Neon's pooled connection string lets many functions share few database connections. The free Vercel plan pauses the project if usage goes over its limit, and it is never billed.
- **With more budget:** a paid database with a higher connection limit, plus caching of repeated estimates.

## 6. Setup and API
**Run locally**
```
git clone https://github.com/IshaanAg57/CloudWise.git
cd CloudWise
npm install
```
Create `.env.local` with the variable below, then run `npm run dev` and open http://localhost:3000.

**Environment variables (`.env.example`)**
- `DATABASE_URL`: the Neon Postgres connection string

**Database table**
```sql
create table scenarios (
  id text primary key,
  name text not null,
  workload jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);
```

**API endpoints**

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | `{ roll_no, problem, commit }` |
| POST | `/api/estimate` | Takes a workload, returns the full cost breakdown |
| POST | `/api/scenarios` | Saves a named scenario, returns `{ id }` |
| GET | `/api/scenarios` | Lists saved scenarios |
| GET | `/api/scenarios/{id}` | Returns one saved scenario |

Pages: `/` (form), `/how-we-decide`, `/scenario/{id}` (shareable link), `/compare`.

**`POST /api/estimate` request**
```json
{
  "users": 500,
  "rps": [5,3,2,2,2,3,10,40,120,260,300,280,200,240,290,250,150,60,30,20,15,10,8,6],
  "storageGb": 100,
  "dataOutGb": 50,
  "needsOsControl": false,
  "dataOnCampus": false
}
```
`rps` must have exactly 24 values, in requests per second, one for each hour.

**Response fields**
- `recommendation`: `service`, `deployment` and `reasons`
- `costs`: `onDemandIaas`, `reservedIaas`, `paas`, `saas` and `onPremise`, each with `compute`, `storage`, `transfer`, `total` and `detail`
- `elasticity`: `needed`, `fixed`, `available`, `breaches`, `wastePct`, `fixedMonthlyCost`, `scaledMonthlyCost` and `monthlySaving`
- `meta`: `peakRps` and `vmSize`

Invalid input returns HTTP 400 with `{ "error": "..." }`.

**Assumptions**
- On-demand cost uses the instances needed each hour.
- The scale-up delay shows up as SLA breach hours, not as extra cost.
- SaaS includes storage and transfer.
- On-premise servers are sized for the peak hour.

**Bonus feature:** break-even chart (month when on-premise becomes cheaper than cloud). It treats on-premise as the full 2,40,000 paid upfront, while the cost table spreads it over 36 months.

## 7. Important links
- Live demo: https://cloud-wise-xi.vercel.app/
- Health: https://cloud-wise-xi.vercel.app/health
- GitHub: https://github.com/IshaanAg57/CloudWise
- Demo video: https://drive.google.com/drive/folders/1Y7OfQXTHzlxipgmee-KIiuDnBuTLTjRD?usp=sharing

## 8. Declaration
This is my own individual work. AI tools used: [Claude (Anthropic), used for guidance, explanations, and help writing and debugging parts of the code and README.]
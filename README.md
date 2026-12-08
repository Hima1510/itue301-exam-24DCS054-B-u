# SwiftParcel Courier Booking & Tracking

A React/Vite client for booking courier pickups and tracking SwiftParcel deliveries.

## Frontend setup

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_URL` in `frontend/.env` to the Express API base URL. The client expects the API routes under `/api/v1/`.

## Task 2: bundle size and lazy loading

Measured with Vite 7.3.8 using `npm run build`. The eager baseline statically imported AgentPanel; the final build loads it with `React.lazy` and `Suspense`.

| Build | Main JS bundle (raw) | Main JS bundle (gzip) | AgentPanel chunk |
|---|---:|---:|---:|
| Before lazy loading (eager baseline) | 278.65 kB | 88.25 kB | Included in main bundle |
| After lazy loading | 279.46 kB | 88.66 kB | 0.61 kB (0.33 kB gzip) |

The current AgentPanel is intentionally small, so the lazy-loading runtime adds a little overhead to the initial bundle. The build now emits a separate AgentPanel chunk, which is requested only when an authorized agent opens `/agent`.

### Required browser evidence to capture

The build measurement above is recorded. Capture and add the two required screenshots to the exam report:

1. Run `npm run build` in `frontend` and capture the terminal output showing the separate `AgentPanel-*.js` chunk.
2. Start the backend and frontend, sign in using an agent account, open DevTools **Network**, enable **Slow 3G**, clear the request list, then navigate to `/agent`. Capture the AgentPanel chunk request appearing only after opening that route.

The Network screenshot must come from a browser session with the API available and an agent account. It cannot be produced by the build command alone.

## Backend setup

The API is in `/backend` and listens on port `5000` by default.

```powershell
cd backend
npm ci
Copy-Item .env.example .env
# Set MONGO_URI and replace JWT_SECRET in .env
npm start
```

The backend requires a running MongoDB instance. Set `MONGO_URI`, `JWT_SECRET`, and optionally `PORT` in `backend/.env`. Never commit the real `.env` file. Public registration always creates a customer account; create agent accounts directly in the database by setting `role` to `agent`.

### Richardson Maturity Model

The API reaches **Level 2**: resources use distinct URIs, HTTP methods, status codes, and JSON representations.
It does not implement hypermedia links or action controls, so it does not reach Level 3.

### MongoDB setup

Start MongoDB locally (the example URI uses `mongodb://127.0.0.1:27017/swiftparcel`) or create an Atlas cluster and place its connection URI in `backend/.env` as `MONGO_URI`. MongoDB creates the database and collections when the first documents are saved. The schemas use the exact collection names `Customer`, `Hub`, and `Parcel`.

### Task 2 evidence artifacts

- [MyParcels screenshot with API-backed cards, statuses, filter, and booked-parcel cancel control](docs/evidence/task2-my-parcels.png)
- [Agent panel screenshot](docs/evidence/task2-agent-panel.png)
- [Network request trace](docs/evidence/task2-agent-network-trace.json) — zero AgentPanel chunk requests on MyParcels, then one chunk request after opening `/agent` with Slow 3G emulation.

For the exam PDF, also capture the **actual DevTools Network tab** under Slow 3G and the terminal's build output. The trace file supports the lazy-loading claim but does not replace a screenshot of the DevTools panel.

For local pickup choices and the exam's three-hub seed, run this once (safe to rerun):

```powershell
cd backend
node seedHubs.js
```

## Task 4: MongoDB schemas and parcel business rules

The Mongoose models use the exact collections `Customer`, `Hub`, and `Parcel`, with timestamps and schema validation. Parcel queries use the `{ customerId: 1, createdAt: -1 }` compound index. `node backend/seedHubs.js` inserts or updates three hubs, including one non-operational hub.

Parcel booking checks for an operational origin hub, ignores any client-supplied charge, calculates the charge on the server, and generates a tracking ID. Customer parcel listings are owner-filtered, newest-first, and populate the origin hub name and city. Cancellation is allowed only while booked; agent status changes must advance exactly one step through the delivery flow. Validation, duplicate-key, and invalid ObjectId errors are mapped to structured JSON responses.

Task 4 checks against the connected MongoDB instance confirmed seeded operational states, the 2 kg express charge of 135 despite a forged client charge, the origin hub population, cancellation and status rules, and the parcel compound index. A real schema validation error response is saved at [task4-validation-error.json](docs/evidence/task4-validation-error.json); check results are at [task4-rule-checks.json](docs/evidence/task4-rule-checks.json). Include the 400 response in the exam report; the JSON artifact records its actual status and validation message.

- [Status-flow checks](docs/evidence/task4-status-flow.json) record accepted next steps and rejected skipped/backward transitions.

## Task 5: cache, asynchronous notifications, and scaling

### Hub cache response-time measurements

The `GET /api/v1/hubs` result is cached in-process under `hubs:all` for 60 seconds. Responses include `X-Cache: MISS` when loaded from MongoDB and `X-Cache: HIT` when served from memory. An agent's successful `PATCH /api/v1/hubs/:id` deletes the key so the next GET is a MISS and reads the updated hub.

The following six timings were measured against the local API with Node's HTTP `fetch` client; Postman desktop was unavailable in this environment. The JSON artifact records the header sequence and values. Repeat these six readings in Postman before final submission if the instructor requires Postman-origin timings.

| Request pair | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 17.05 | 10.62 |
| 2 | 17.66 | 9.63 |
| 3 | 21.24 | 12.65 |
| **Average** | **18.65** | **10.97** |

The measured cache hits averaged about 41% less round-trip time than misses in this local run. [Raw timings and X-Cache sequence](docs/evidence/task5-cache-timings.json).

### Parcel notification evidence

After a parcel is saved, the API emits `parcel-booked` to a shared `EventEmitter`. The listener simulates notification work asynchronously for two seconds; the booking response does not wait for it. [Captured response and console-log order](docs/evidence/task5-notification-order.txt) shows the 201 response and requestLogger line before `[NOTIFY] done`.

### Three-instance scaling analysis

- Each `node-cache` belongs to one process, so other instances can serve stale hub data; use shared Redis or Memcached and invalidate the shared key.
- An in-process EventEmitter reaches only listeners in the instance that received the booking, and its events disappear if that process stops; use a shared durable broker or queue.
- Queue workers can retry notification jobs and handle them independently of the web instance.
- Keeping cache and event state outside the API processes lets any stateless instance serve any request.

The agent-update invalidation check is recorded in [task5-cache-invalidation.json](docs/evidence/task5-cache-invalidation.json): the next GET returned MISS with the changed operational value, followed by HIT.

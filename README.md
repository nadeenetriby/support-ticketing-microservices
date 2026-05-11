# Customer Support Ticketing System

Microservice-style ticketing platform with a React (Vite) frontend, a Ticket API backed by MongoDB, a Support orchestration service, an in-memory Notification service, and optional Reporting. Docker Compose files support **development**, **test**, and **production** stacks on **non-overlapping host ports** so you can run them side by side.

The fully populated application source lives in this directory (nested path `cloud project/cloud project/` under the workspace root).

## Architecture

| Layer | Technology | Responsibility |
|--------|------------|----------------|
| Frontend | React, Vite | Customer and staff portals; calls REST APIs from the browser |
| Ticket Service | Node.js, Express, Mongoose | CRUD tickets, persistence, role-aware queries, staff-only mutations |
| Support Service | Node.js, Express | Assign agents, mock replies, resolve tickets; calls Ticket + Notification APIs |
| Notification Service | Node.js, Express | In-memory notification store; role-based create/list |
| Reporting Service | Node.js, Express | Aggregates ticket metrics from Ticket Service |
| Data | MongoDB 7 | Ticket documents |

**Inter-service flow (simplified)**

1. Customer creates a ticket via Ticket Service → notification to **staff** (`recipientRole: staff`).
2. Staff assigns via Support Service → Ticket Service update → notification to **customer**.
3. Staff resolves via Support Service → status **Closed** → notification to **customer**.

Access control uses HTTP headers (no full auth server):

- `X-User-Role`: `CUSTOMER`, `STAFF`, or `ADMIN`
- `X-User-Id`: stable id (frontend derives from role + email)
- `X-User-Email`: email for matching and notifications

Internal callers (Support, Reporting) send `X-User-Role: ADMIN` automatically.

## Services and ports

### Development (`docker-compose.dev.yml`, project `ticketing-dev`)

| Service | Host port | Container port |
|---------|-----------|----------------|
| MongoDB | 27017 | 27017 |
| Ticket Service | 3000 | 3000 |
| Support Service | 4000 | 4000 |
| Notification Service | 5000 | 5000 |
| Reporting Service | 6000 | 6000 |
| Frontend (Vite) | 5173 | 5173 |

### Test (`docker-compose.test.yml`, project `ticketing-test`)

`NODE_ENV=test`, database `ticketdb_test`, **different host ports**:

| Service | Host port |
|---------|-----------|
| MongoDB | 27018 |
| Ticket Service | 3010 |
| Support Service | 4010 |
| Notification Service | 5010 |
| Reporting Service | 6010 |
| Frontend (Vite) | 5183 |

Frontend container receives `VITE_*` URLs pointing at `http://localhost:30xx/40xx/…` on the host.

### Production Compose (`docker-compose.prod.yml`, project `ticketing-prod`)

| Service | Host port |
|---------|-----------|
| MongoDB | 27019 |
| Ticket Service | 3020 |
| Support Service | 4020 |
| Notification Service | 5020 |
| Reporting Service | 6020 |
| Frontend (nginx) | 8081 |

The production frontend image is built with matching `VITE_*` build args (see `docker-compose.prod.yml`).

### Default `docker-compose.yml` (in this folder)

Convenience “all-in-one” stack using classic ports **3000 / 4000 / 5000 / 6000 / 8080 / 27017** (suitable when only one stack is running).

## Run: development

From this directory:

```bash
docker compose -f docker-compose.dev.yml --project-name ticketing-dev up --build
```

Open `http://localhost:5173`. APIs: `http://localhost:3000` (tickets), `http://localhost:4000` (support), etc.

Local (without Docker): start MongoDB, then each service with `npm run dev` / `npm start` per `package.json`, and `npm run dev` in `frontend/`.

## Run: testing environment

```bash
docker compose -f docker-compose.test.yml --project-name ticketing-test up --build
```

Open `http://localhost:5183`. Ticket API on **3010**, support on **4010**, notifications on **5010**, reporting on **6010**, Mongo on **27018**, DB name `ticketdb_test`, `NODE_ENV=test` in containers.

## Run: production (Compose)

```bash
docker compose -f docker-compose.prod.yml --project-name ticketing-prod up --build
```

Open `http://localhost:8081`. APIs on **3020**, **4020**, **5020**, **6020**, Mongo on **27019**.

## Run multiple environments at once

Use the **different Compose project names** and files above so containers and volumes stay separate:

- Dev: `ticketing-dev` + `docker-compose.dev.yml`
- Test: `ticketing-test` + `docker-compose.test.yml`
- Prod: `ticketing-prod` + `docker-compose.prod.yml`

Host port maps are chosen so **dev + test + prod Compose stacks can run together** without port collisions.

## Docker commands (reference)

```bash
# Build and start (example: dev)
docker compose -f docker-compose.dev.yml --project-name ticketing-dev up --build

# Detached
docker compose -f docker-compose.dev.yml --project-name ticketing-dev up -d --build

# Stop
docker compose -f docker-compose.dev.yml --project-name ticketing-dev down

# Remove volumes (wipe DB) — add -v
docker compose -f docker-compose.dev.yml --project-name ticketing-dev down -v
```

## Kubernetes

Manifests live in `k8s/`. Apply **ConfigMap first**, then workloads and Mongo:

```bash
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/ticket-service.yaml
kubectl apply -f k8s/notification-service.yaml
kubectl apply -f k8s/support-service.yaml
kubectl apply -f k8s/reporting-service.yaml
kubectl apply -f k8s/frontend.yaml
```

**NodePort services** (default range `30000–32767`):

| Service | Service port | NodePort |
|---------|--------------|----------|
| frontend | 80 | 30080 |
| ticket-service | 3000 | 30300 |
| support-service | 4000 | 30400 |
| notification-service | 5000 | 30500 |
| reporting-service | 6000 | 30600 |

Access via `http://<node-ip>:<nodePort>`. Rebuild the frontend image with `VITE_*` URLs pointing at your cluster ingress or Node IPs before expecting browser calls to succeed.

Dry-run validation:

```bash
kubectl apply -f k8s/ --dry-run=client -o yaml > /dev/null
```

## API endpoints

### Ticket Service (`/tickets`)

| Method | Path | Notes |
|--------|------|--------|
| POST | `/tickets` | Create ticket; body: `title`, `description?`, `priority?`, `customerId?` (required if not implied), `customerEmail?`. Headers: `X-User-Role`, `X-User-Id`, `X-User-Email`. |
| GET | `/tickets` | **Customer**: only own tickets. **Staff/Admin**: all. |
| GET | `/tickets/:id` | Customer only if owner; staff/admin any. |
| PUT | `/tickets/:id/status` | Staff/admin only |
| PUT | `/tickets/:id/assign` | Staff/admin only |
| PUT | `/tickets/:id/priority` | Staff/admin only |

### Support Service (`/support`)

| Method | Path |
|--------|------|
| PUT | `/support/:id/assign` — body: `{ "assignedTo": "Agent Name" }` |
| PUT | `/support/:id/resolve` |
| PUT | `/support/resolve-next` |
| POST | `/support/:id/respond` — mock reply store |

### Notification Service

| Method | Path |
|--------|------|
| POST | `/notifications` — body: `ticketId`, `message`, `type` (`created` \| `assigned` \| `resolved`), `recipientRole` (`staff` \| `customer`), `recipientId?`, `recipientEmail?` |
| GET | `/notifications` — optional query: `viewerRole`, `viewerUserId`, `viewerEmail` for filtered feed |
| GET | `/notifications/ticket/:ticketId` |

Notification records include: `recipientRole`, `recipientId`, `recipientEmail`, `message`, `type`, `timestamp` (ISO), `ticketId`, `id`.

### Reporting Service (`/reports`)

| Method | Path |
|--------|------|
| GET | `/reports/summary`, `/reports/detailed`, `/reports/metrics` |

## Frontend behavior

- **Login**: name, email, role (Customer / Staff / Admin), optional “keep signed in” (localStorage vs sessionStorage).
- **Customer dashboard** (`/customer`): create ticket, list **only** tickets returned by API (own tickets), filtered notifications.
- **Staff/Admin**: full ticket list, support ops, notifications page, reports.

## Troubleshooting

| Issue | What to check |
|-------|----------------|
| `403` / empty ticket list | Customer must use same email as when tickets were created (`userId` is derived from role + email). |
| `400 X-User-Role header is required` | Frontend session missing; log in again. |
| Mongo validation errors after upgrade | Older tickets may lack `customerId`. Drop test DB or migrate documents. |
| Notifications empty for customer | Ensure ticket has `customerEmail` / `customerId`; assign/resolve messages target customer recipients. |
| Compose port already allocated | Another stack is using the port; stop it or use dev/test/prod file with distinct ports. |
| K8s frontend cannot reach APIs | Browser calls leave the cluster; set `VITE_*` at image build time to reachable URLs. |

## Environment variables (frontend)

Optional `.env.local` in `frontend/`:

```
VITE_TICKET_SERVICE_URL=http://localhost:3000
VITE_SUPPORT_SERVICE_URL=http://localhost:4000
VITE_NOTIFICATION_SERVICE_URL=http://localhost:5000
VITE_REPORTING_SERVICE_URL=http://localhost:6000
```

## License / academic use

Use and modify per your course or organization policy.

# Storage Policy Configurator

MVP web application for configuring and calculating adaptive storage policies for
geo-distributed object storage.

The project is a decision-support tool: it does not move real data and does not
control cloud or storage infrastructure. A user describes a storage scenario,
the backend validates it, evaluates candidate policies, compares them with
baseline strategies, and returns recommended placement rules. The frontend gives
a typed wizard, demo scenario loader, visual results, charts, and JSON export.

## What It Does

- Configures regions, storage costs, transfer costs, and network latency.
- Describes object classes with data size, load profile, consistency, and SLO.
- Supports compression profiles and optimization weights.
- Validates scenario input before calculation.
- Generates candidate states for replication, deletion, and compression.
- Evaluates candidates with a weighted cost function.
- Calculates baseline strategies for comparison.
- Produces policy rules and an exportable JSON configuration.
- Visualizes results with summary cards, charts, latency matrix, and rule lists.

## Tech Stack

Backend:

- Java 21
- Spring Boot 3
- Maven
- JUnit 5
- Clean/layered architecture

Frontend:

- React
- TypeScript
- Vite
- Recharts
- Lucide React

## Repository Layout

```text
.
+-- app-backend/        # Spring Boot backend and domain calculation engine
+-- app-frontend/       # React + TypeScript + Vite frontend
+-- docs/               # Product, domain, math, API, and testing docs
+-- AGENTS.md           # Project instructions for coding agents
`-- README.md
```

Backend package structure follows the documented layered architecture:

```text
com.diploma.storagepolicy
+-- domain/             # Domain model, validators, cost function, rule engine
+-- application/        # Use cases and application services
+-- interfaces/         # REST controllers, DTOs, mappers, error handling
`-- infrastructure/     # Spring configuration
```

## Requirements

- JDK 21
- Maven 3.9+
- Node.js 20+ recommended
- npm
- Docker and Docker Compose, optional

## Docker Compose

The repository includes a local Docker Compose setup in `docker/`.

Start backend and frontend together:

```bash
cd docker
docker compose up
```

Open `http://localhost:5173`.

The default environment is stored in `docker/.env`. Use
`docker/.env.example` as a template when you need another local configuration.

## Backend

Run tests:

```bash
cd app-backend
mvn test
```

Start the API:

```bash
cd app-backend
mvn spring-boot:run
```

By default Spring Boot starts on `http://localhost:8080`.

Health check:

```bash
curl http://localhost:8080/api/health
```

Expected response:

```json
{
  "status": "UP"
}
```

Calculate a demo scenario:

```bash
cd app-backend
curl -X POST http://localhost:8080/api/scenarios/calculate \
  -H "Content-Type: application/json" \
  --data @src/test/resources/demo-scenario.json
```

## Frontend

Install dependencies:

```bash
cd app-frontend
npm install
```

Start the Vite dev server:

```bash
cd app-frontend
VITE_API_BASE_URL=http://localhost:8080 npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`.

Build production assets:

```bash
cd app-frontend
npm run build
```

## API

Implemented endpoints:

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/scenarios/validate` | Validate scenario configuration |
| `POST` | `/api/scenarios/calculate` | Calculate recommended policy |

`POST /api/scenarios/calculate` returns:

- calculation status and summary;
- recommended object states;
- generated policy rules;
- cost and latency metrics;
- baseline comparison;
- chart series for visualization;
- export configuration;
- validation warnings.

The request/response contract is documented in
[`docs/05-api-contracts.md`](docs/05-api-contracts.md).

## Calculation Flow

1. The frontend sends a typed scenario request.
2. The backend maps DTOs to domain entities.
3. `ScenarioValidator` checks structural and business constraints.
4. `CandidateStateGenerator` builds possible states.
5. Replication, deletion, compression, and cost evaluators score candidates.
6. `BaselineCalculator` evaluates comparison strategies.
7. `RuleGenerator` creates policy rules for the selected states.
8. The API returns visualization-ready data and export JSON.

The formulas and model rules are described in
[`docs/02-math-model.md`](docs/02-math-model.md).

## Demo Scenario

The repository includes a ready-to-use demo scenario:

```text
app-backend/src/test/resources/demo-scenario.json
```

The frontend also includes a demo loader, so the fastest manual path is:

1. Start the backend.
2. Start the frontend with `VITE_API_BASE_URL`.
3. Click the demo scenario loader.
4. Run calculation.
5. Inspect recommended states, charts, rules, and JSON export.

## Testing

Backend unit tests cover:

- scenario validation;
- cost function;
- candidate state generation;
- replication, deletion, and compression evaluators;
- baseline calculation;
- rule generation.

Run backend tests:

```bash
cd app-backend
mvn test
```

Run frontend type-check and build:

```bash
cd app-frontend
npm run build
```

## MVP Boundaries

Included:

- scenario configuration;
- validation;
- adaptive policy calculation;
- baseline comparison;
- rule generation;
- result visualization;
- JSON export.

Not included:

- authentication;
- real S3, AWS, GCS, or object storage integration;
- Kubernetes integration;
- automatic data movement;
- message brokers.

## Documentation

- [`docs/00-project-overview.md`](docs/00-project-overview.md) - project goal and MVP scope.
- [`docs/01-domain-model.md`](docs/01-domain-model.md) - entities and terminology.
- [`docs/02-math-model.md`](docs/02-math-model.md) - formulas and calculation rules.
- [`docs/03-backend-architecture.md`](docs/03-backend-architecture.md) - backend structure.
- [`docs/04-frontend-architecture.md`](docs/04-frontend-architecture.md) - frontend structure.
- [`docs/05-api-contracts.md`](docs/05-api-contracts.md) - REST API contracts.
- [`docs/06-development-plan.md`](docs/06-development-plan.md) - implementation order.
- [`docs/07-testing-strategy.md`](docs/07-testing-strategy.md) - required tests.
- [`docs/08-demo-scenarios.md`](docs/08-demo-scenarios.md) - demo data.

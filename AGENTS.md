# AGENTS.md

## Project

This repository contains an MVP web application for configuring and calculating an adaptive storage policy for geo-distributed object storage.

The application does not control real storage infrastructure. It is a decision-support and configuration tool.

## Tech Stack

Backend:
- Java 21
- Spring Boot 3
- Maven
- JUnit 5
- Clean Architecture / layered architecture

Frontend:
- React
- TypeScript
- Vite
- Recharts or ECharts

## Architecture Rules

- Do not put business logic in REST controllers.
- Domain model must not depend on Spring, HTTP, React, or persistence.
- Calculation logic must live in backend domain/application layers.
- DTOs must not be used as domain entities.
- Use constructor injection.
- Keep controllers thin.
- Keep frontend components typed and reusable.

## Important Documentation

Read these files before implementing related tasks:

- docs/00-project-overview.md — project goal and MVP scope.
- docs/01-domain-model.md — entities and terminology.
- docs/02-math-model.md — formulas and calculation rules.
- docs/03-backend-architecture.md — backend package structure.
- docs/04-frontend-architecture.md — frontend structure.
- docs/05-api-contracts.md — REST API contracts.
- docs/06-development-plan.md — implementation order.
- docs/07-testing-strategy.md — required tests.
- docs/08-demo-scenarios.md — demo data.

## MVP Boundaries

Do not implement:
- authentication;
- real S3/AWS/GCS integration;
- Kubernetes integration;
- automatic data movement;
- message brokers;

Implement:
- scenario configuration;
- validation;
- adaptive policy calculation;
- baseline comparison;
- rule generation;
- result visualization;
- export.

## Development Workflow

When implementing a task:
1. Inspect the relevant docs.
2. Update backend/domain first if the task affects the model.
3. Keep API contracts consistent.
4. Add or update tests.
5. Ensure backend builds.
6. Ensure frontend builds.
7. Update documentation if behavior changes.
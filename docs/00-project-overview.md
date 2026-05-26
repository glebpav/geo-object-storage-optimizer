# Project Overview

## Goal

Build an MVP web application for configuring and calculating adaptive policy rules for geo-distributed object storage.

The user can define:
- regions;
- network latency matrix;
- transfer costs;
- storage costs;
- object classes;
- read/write load profiles;
- compression profiles;
- optimization weights;
- constraints.

The system calculates:
- recommended placement;
- replica count;
- compression profile;
- policy rules;
- cost breakdown;
- comparison with baseline strategies;
- JSON export configuration.

## Non-goals

The MVP does not:
- move real data;
- connect to cloud storage;
- manage real servers;
- perform production-grade orchestration.

## Main Flow

1. User configures scenario.
2. Backend validates scenario.
3. Backend normalizes input.
4. Backend generates candidate states.
5. Backend evaluates cost function.
6. Backend selects best state.
7. Backend compares baselines.
8. Backend generates policy rules.
9. Frontend visualizes result.
10. User exports configuration.
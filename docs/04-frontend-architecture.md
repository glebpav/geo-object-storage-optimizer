# Frontend Architecture

## Stack

- React
- TypeScript
- Vite
- Recharts or ECharts

## UI Structure

Use a step-by-step wizard:

1. Scenario metadata
2. Regions
3. Network topology
4. Object classes and load
5. Compression profiles
6. Model parameters
7. Calculation result

## Required Components

- ScenarioWizard
- RegionEditor
- LatencyMatrixEditor
- ObjectClassTable
- LoadProfileEditor
- CompressionProfileEditor
- ModelParametersPanel
- ValidationSummary
- ResultSummaryCards
- PolicyRuleList
- BaselineComparisonChart
- CostBreakdownChart
- LatencyHeatmap
- ExportJsonButton

## UX Requirements

- User must be able to load demo scenario.
- User must see validation errors before calculation.
- Result must show both metrics and explanation.
- Charts must be clear and useful for diploma demonstration.
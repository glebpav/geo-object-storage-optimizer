# API Contracts

## GET /api/health

Response:
{
  "status": "UP"
}

## POST /api/scenarios/validate

Request:
ScenarioRequest

Response:
{
  "valid": true,
  "errors": []
}

## POST /api/scenarios/calculate

Request:
ScenarioRequest

Response:
CalculationResponse

## ScenarioRequest

Fields:
- meta
- regions
- networkLinks
- objectClasses
- compressionProfiles
- modelParameters
- baselines

## CalculationResponse

Fields:
- status
- summary
- recommendedStates
- rules
- metrics
- baselineComparison
- chartSeries
- exportConfig
- validationWarnings

## ErrorResponse

Fields:
- code
- message
- details
- fieldErrors
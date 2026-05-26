# Backend Architecture

## Stack

- Java 21
- Spring Boot 3
- Maven
- JUnit 5

## Package Structure

com.diploma.storagepolicy

interfaces
  rest
  dto
  error

application
  usecase
  service

domain
  model
  calculation
  validation
  rule

infrastructure
  storage
  export
  config

## Rules

- REST controllers must be thin.
- Domain must not depend on Spring.
- DTOs must not be used as domain models.
- Calculation logic belongs to domain/calculation.
- Scenario validation belongs to domain/validation.
- Use constructor injection only.
- Use immutable value objects where practical.
- Log important data.

## Main Pipeline

validate -> normalize -> generate candidates -> evaluate costs -> select best state -> calculate baselines -> generate rules -> assemble response
# Domain Model

## Core Entities

### Scenario

A scenario is a complete configuration for calculating adaptive storage policy.

Fields:
- meta
- regions
- network links
- object classes
- compression profiles
- model parameters
- baselines

### Region

Represents a storage region.

Fields:
- code
- name
- capacityGb
- storageCostPerGb
- cpuCostUnit
- availability

### NetworkLink

Represents network characteristics between two regions.

Fields:
- sourceRegion
- targetRegion
- latencyMs
- transferCostPerGb

### ObjectClassProfile

Represents a class of objects.

Fields:
- name
- dataType
- sizeGb
- compressibility
- minReplicas
- maxReplicas
- writeRate
- latencySlaMs
- availabilityRequirement
- load profiles

### LoadProfile

Represents read load from a region.

Fields:
- regionCode
- readRate
- currentReadRate
- previousSmoothedReadRate

### CompressionProfile

Represents one compression mode.

Fields:
- code
- ratio
- compressionCpuCost
- decompressionCpuCost
- decompressionLatencyMs
- complexity

### ObjectState

Represents a candidate or selected state.

Fields:
- placedRegions
- routeByRequestRegion
- compressionProfile
- consistencyMode
- costBreakdown

### PolicyRule

Represents an interpretable rule.

Fields:
- action
- targetObjectClass
- targetRegion
- targetCompressionProfile
- condition
- reason
- expectedGain
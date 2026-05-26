# Demo Scenarios

## Default Demo Scenario

Regions:

EU:
- capacityGb = 1000
- storageCostPerGb = 0.03
- cpuCostUnit = 1.1
- availability = 0.999

US:
- capacityGb = 1500
- storageCostPerGb = 0.02
- cpuCostUnit = 1.0
- availability = 0.998

ASIA:
- capacityGb = 1200
- storageCostPerGb = 0.025
- cpuCostUnit = 1.2
- availability = 0.997

Latency matrix:
- EU -> EU = 0
- EU -> US = 90
- EU -> ASIA = 170
- US -> EU = 90
- US -> US = 0
- US -> ASIA = 140
- ASIA -> EU = 170
- ASIA -> US = 140
- ASIA -> ASIA = 0

Transfer cost:
- same region = 0
- EU-US = 0.02
- EU-ASIA = 0.04
- US-ASIA = 0.03
- symmetric

Object classes:

HOT_MEDIA:
- sizeGb = 5
- dataType = MEDIA
- compressibility = 1.2
- minReplicas = 1
- maxReplicas = 3
- read EU = 300
- read US = 120
- read ASIA = 50
- writeRate = 5
- latencySlaMs = 100
- availabilityRequirement = 0.99

ARCHIVE_LOG:
- sizeGb = 20
- dataType = LOG
- compressibility = 3.0
- minReplicas = 1
- maxReplicas = 2
- read EU = 2
- read US = 1
- read ASIA = 1
- writeRate = 0.2
- latencySlaMs = 500
- availabilityRequirement = 0.95

DOCUMENT:
- sizeGb = 0.1
- dataType = DOCUMENT
- compressibility = 2.0
- minReplicas = 1
- maxReplicas = 2
- read EU = 50
- read US = 20
- read ASIA = 10
- writeRate = 2
- latencySlaMs = 150
- availabilityRequirement = 0.99

Compression profiles:
- NONE: ratio 1, compressionCpuCost 0, decompressionCpuCost 0, decompressionLatencyMs 0, complexity 0
- FAST: ratio 1.3, compressionCpuCost 0.2, decompressionCpuCost 0.05, decompressionLatencyMs 2, complexity 1
- BALANCED: ratio 2.0, compressionCpuCost 0.6, decompressionCpuCost 0.15, decompressionLatencyMs 6, complexity 2
- STRONG: ratio 3.0, compressionCpuCost 1.2, decompressionCpuCost 0.4, decompressionLatencyMs 15, complexity 4

Model parameters:
- latencyWeight = 0.3
- storageWeight = 0.25
- networkWeight = 0.2
- syncWeight = 0.1
- cpuWeight = 0.05
- migrationWeight = 0.1
- availabilityWeight = 1.0
- budgetWeight = 1.0
- riskCoefficient = 1.0
- smoothingFactor = 0.7
- addReplicaThreshold = 0.05
- deleteReplicaThreshold = 0.1
- compressionChangeThreshold = 0.05
- minimumCompressionRatio = 1.2
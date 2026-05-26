package com.diploma.storagepolicy.interfaces.dto;

public record CalculationMetricsResponse(
        double totalCost,
        double totalStorageCost,
        double totalNetworkReadCost,
        double totalSyncCost,
        double totalCpuCost,
        double totalMigrationCost,
        double averageRiskAdjustedLatencyMs,
        double averageAvailability
) {
}

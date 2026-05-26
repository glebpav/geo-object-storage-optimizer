package com.diploma.storagepolicy.interfaces.dto;

public record CalculationSummaryResponse(
        int objectClassCount,
        int recommendedChangeCount,
        double totalRecommendedCost,
        double bestBaselineCost,
        double estimatedSavings
) {
}

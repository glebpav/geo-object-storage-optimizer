package com.diploma.storagepolicy.interfaces.dto;

import java.util.List;
import java.util.Map;

public record CalculationResponse(
        String status,
        CalculationSummaryResponse summary,
        List<RecommendedStateResponse> recommendedStates,
        List<PolicyRuleResponse> rules,
        CalculationMetricsResponse metrics,
        List<BaselineComparisonResponse> baselineComparison,
        List<ChartSeriesResponse> chartSeries,
        Map<String, Object> exportConfig,
        List<ValidationErrorResponse> validationWarnings
) {
}

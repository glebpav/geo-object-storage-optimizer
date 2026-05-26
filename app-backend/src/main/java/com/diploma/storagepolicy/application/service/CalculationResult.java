package com.diploma.storagepolicy.application.service;

import com.diploma.storagepolicy.domain.model.PolicyRule;
import com.diploma.storagepolicy.domain.validation.ValidationError;

import java.util.List;
import java.util.Map;

public record CalculationResult(
        String status,
        CalculationSummary summary,
        List<RecommendedStateResult> recommendedStates,
        List<PolicyRule> rules,
        CalculationMetrics metrics,
        List<BaselineComparisonResult> baselineComparison,
        List<ChartSeriesResult> chartSeries,
        Map<String, Object> exportConfig,
        List<ValidationError> validationWarnings
) {

    public CalculationResult {
        recommendedStates = recommendedStates == null ? List.of() : List.copyOf(recommendedStates);
        rules = rules == null ? List.of() : List.copyOf(rules);
        baselineComparison = baselineComparison == null ? List.of() : List.copyOf(baselineComparison);
        chartSeries = chartSeries == null ? List.of() : List.copyOf(chartSeries);
        exportConfig = exportConfig == null ? Map.of() : Map.copyOf(exportConfig);
        validationWarnings = validationWarnings == null ? List.of() : List.copyOf(validationWarnings);
    }
}

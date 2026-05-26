package com.diploma.storagepolicy.interfaces.dto;

import com.diploma.storagepolicy.application.service.BaselineComparisonResult;
import com.diploma.storagepolicy.application.service.CalculationMetrics;
import com.diploma.storagepolicy.application.service.CalculationResult;
import com.diploma.storagepolicy.application.service.CalculationSummary;
import com.diploma.storagepolicy.application.service.ChartPointResult;
import com.diploma.storagepolicy.application.service.ChartSeriesResult;
import com.diploma.storagepolicy.application.service.RecommendedStateResult;
import com.diploma.storagepolicy.domain.model.BaselineType;
import com.diploma.storagepolicy.domain.model.CompressionProfile;
import com.diploma.storagepolicy.domain.model.CostBreakdown;
import com.diploma.storagepolicy.domain.model.DataType;
import com.diploma.storagepolicy.domain.model.LoadProfile;
import com.diploma.storagepolicy.domain.model.ModelParameters;
import com.diploma.storagepolicy.domain.model.NetworkLink;
import com.diploma.storagepolicy.domain.model.ObjectClassProfile;
import com.diploma.storagepolicy.domain.model.ObjectState;
import com.diploma.storagepolicy.domain.model.PolicyRule;
import com.diploma.storagepolicy.domain.model.Region;
import com.diploma.storagepolicy.domain.model.Scenario;
import com.diploma.storagepolicy.domain.model.ScenarioMeta;
import com.diploma.storagepolicy.domain.validation.ValidationError;

import java.util.List;
import java.util.Locale;

public class ScenarioMapper {

    public Scenario toDomain(ScenarioRequest request) {
        if (request == null) {
            return null;
        }

        return new Scenario(
                toDomain(request.meta()),
                mapList(request.regions(), this::toDomain),
                mapList(request.networkLinks(), this::toDomain),
                mapList(request.objectClasses(), this::toDomain),
                mapList(request.compressionProfiles(), this::toDomain),
                toDomain(request.modelParameters()),
                mapList(request.baselines(), this::toBaselineType)
        );
    }

    public ValidationResponse toResponse(List<ValidationError> errors) {
        List<ValidationErrorResponse> responseErrors = errors.stream()
                .map(error -> new ValidationErrorResponse(error.field(), error.message()))
                .toList();
        return new ValidationResponse(responseErrors.isEmpty(), responseErrors);
    }

    public CalculationResponse toResponse(CalculationResult result) {
        return new CalculationResponse(
                result.status(),
                toResponse(result.summary()),
                mapList(result.recommendedStates(), this::toResponse),
                mapList(result.rules(), this::toResponse),
                toResponse(result.metrics()),
                mapList(result.baselineComparison(), this::toResponse),
                mapList(result.chartSeries(), this::toResponse),
                result.exportConfig(),
                mapList(result.validationWarnings(), this::toResponse)
        );
    }

    private ScenarioMeta toDomain(ScenarioMetaRequest request) {
        if (request == null) {
            return null;
        }
        return new ScenarioMeta(request.name(), request.description(), request.version());
    }

    private Region toDomain(RegionRequest request) {
        return new Region(
                request.code(),
                request.name(),
                request.capacityGb(),
                request.storageCostPerGb(),
                request.cpuCostUnit(),
                request.availability()
        );
    }

    private NetworkLink toDomain(NetworkLinkRequest request) {
        return new NetworkLink(
                request.sourceRegion(),
                request.targetRegion(),
                request.latencyMs(),
                request.transferCostPerGb()
        );
    }

    private ObjectClassProfile toDomain(ObjectClassProfileRequest request) {
        return new ObjectClassProfile(
                request.name(),
                toDataType(request.dataType()),
                request.sizeGb(),
                request.compressibility(),
                request.minReplicas(),
                request.maxReplicas(),
                request.writeRate(),
                request.latencySlaMs(),
                request.availabilityRequirement(),
                mapList(request.loadProfiles(), this::toDomain)
        );
    }

    private LoadProfile toDomain(LoadProfileRequest request) {
        return new LoadProfile(
                request.regionCode(),
                request.readRate(),
                request.currentReadRate(),
                request.previousSmoothedReadRate()
        );
    }

    private CompressionProfile toDomain(CompressionProfileRequest request) {
        return new CompressionProfile(
                request.code(),
                request.ratio(),
                request.compressionCpuCost(),
                request.decompressionCpuCost(),
                request.decompressionLatencyMs(),
                request.complexity()
        );
    }

    private ModelParameters toDomain(ModelParametersRequest request) {
        ModelParameters defaults = ModelParameters.defaults();
        if (request == null) {
            return defaults;
        }
        return new ModelParameters(
                valueOrDefault(request.latencyWeight(), defaults.latencyWeight()),
                valueOrDefault(request.storageWeight(), defaults.storageWeight()),
                valueOrDefault(request.networkWeight(), defaults.networkWeight()),
                valueOrDefault(request.syncWeight(), defaults.syncWeight()),
                valueOrDefault(request.cpuWeight(), defaults.cpuWeight()),
                valueOrDefault(request.migrationWeight(), defaults.migrationWeight()),
                valueOrDefault(request.availabilityWeight(), defaults.availabilityWeight()),
                valueOrDefault(request.budgetWeight(), defaults.budgetWeight()),
                valueOrDefault(request.riskCoefficient(), defaults.riskCoefficient()),
                valueOrDefault(request.smoothingFactor(), defaults.smoothingFactor()),
                valueOrDefault(request.addReplicaThreshold(), defaults.addReplicaThreshold()),
                valueOrDefault(request.deleteReplicaThreshold(), defaults.deleteReplicaThreshold()),
                valueOrDefault(request.compressionChangeThreshold(), defaults.compressionChangeThreshold()),
                valueOrDefault(request.minimumCompressionRatio(), defaults.minimumCompressionRatio()),
                valueOrDefault(request.latencyBeta(), defaults.latencyBeta()),
                valueOrDefault(request.storageBeta(), defaults.storageBeta()),
                valueOrDefault(request.networkBeta(), defaults.networkBeta()),
                valueOrDefault(request.syncBeta(), defaults.syncBeta()),
                valueOrDefault(request.cpuBeta(), defaults.cpuBeta()),
                valueOrDefault(request.migrationBeta(), defaults.migrationBeta()),
                valueOrDefault(request.robustLatencyEnabled(), defaults.robustLatencyEnabled()),
                valueOrDefault(request.useAvailabilityPenalty(), defaults.useAvailabilityPenalty()),
                valueOrDefault(request.useBudgetPenalty(), defaults.useBudgetPenalty()),
                request.budgetLimit(),
                valueOrDefault(request.hotK(), defaults.hotK()),
                valueOrDefault(request.hotThreshold(), defaults.hotThreshold())
        );
    }

    private DataType toDataType(String value) {
        if (value == null || value.isBlank()) {
            return DataType.OTHER;
        }
        try {
            return DataType.valueOf(value.toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ignored) {
            return DataType.OTHER;
        }
    }

    private BaselineType toBaselineType(String value) {
        if (value == null || value.isBlank()) {
            return BaselineType.STATIC_PLACEMENT;
        }
        try {
            return BaselineType.valueOf(value.toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ignored) {
            return BaselineType.STATIC_PLACEMENT;
        }
    }

    private CalculationSummaryResponse toResponse(CalculationSummary summary) {
        return new CalculationSummaryResponse(
                summary.objectClassCount(),
                summary.recommendedChangeCount(),
                summary.totalRecommendedCost(),
                summary.bestBaselineCost(),
                summary.estimatedSavings()
        );
    }

    private RecommendedStateResponse toResponse(RecommendedStateResult result) {
        ObjectState recommendedState = result.recommendedState();
        double currentCost = result.currentState().costBreakdown() == null
                ? 0
                : result.currentState().costBreakdown().totalCost();
        double recommendedCost = recommendedState.costBreakdown() == null
                ? 0
                : recommendedState.costBreakdown().totalCost();

        return new RecommendedStateResponse(
                result.objectClassName(),
                recommendedState.placedRegions(),
                recommendedState.routeByRequestRegion(),
                recommendedState.compressionProfileCode(),
                recommendedState.consistencyMode().name(),
                toResponse(recommendedState.costBreakdown()),
                currentCost,
                recommendedCost - currentCost
        );
    }

    private CostBreakdownResponse toResponse(CostBreakdown costBreakdown) {
        if (costBreakdown == null) {
            return new CostBreakdownResponse(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
        }
        return new CostBreakdownResponse(
                costBreakdown.effectiveSizeGb(),
                costBreakdown.meanLatencyMs(),
                costBreakdown.latencyDeviationMs(),
                costBreakdown.riskAdjustedLatencyMs(),
                costBreakdown.availability(),
                costBreakdown.storageCost(),
                costBreakdown.networkReadCost(),
                costBreakdown.syncCost(),
                costBreakdown.cpuCost(),
                costBreakdown.migrationCost(),
                costBreakdown.slaPenalty(),
                costBreakdown.availabilityPenalty(),
                costBreakdown.budgetPenalty(),
                costBreakdown.hotCompressionPenalty(),
                costBreakdown.totalCost()
        );
    }

    private PolicyRuleResponse toResponse(PolicyRule rule) {
        return new PolicyRuleResponse(
                rule.action().name(),
                rule.targetObjectClass(),
                rule.targetRegion(),
                rule.targetCompressionProfile(),
                rule.condition(),
                rule.reason(),
                rule.expectedGain()
        );
    }

    private CalculationMetricsResponse toResponse(CalculationMetrics metrics) {
        return new CalculationMetricsResponse(
                metrics.totalCost(),
                metrics.totalStorageCost(),
                metrics.totalNetworkReadCost(),
                metrics.totalSyncCost(),
                metrics.totalCpuCost(),
                metrics.totalMigrationCost(),
                metrics.averageRiskAdjustedLatencyMs(),
                metrics.averageAvailability()
        );
    }

    private BaselineComparisonResponse toResponse(BaselineComparisonResult result) {
        return new BaselineComparisonResponse(
                result.objectClassName(),
                result.baselineType().name(),
                result.state().placedRegions(),
                result.state().compressionProfileCode(),
                result.totalCost(),
                result.deltaToRecommended()
        );
    }

    private ChartSeriesResponse toResponse(ChartSeriesResult result) {
        return new ChartSeriesResponse(
                result.name(),
                mapList(result.points(), this::toResponse)
        );
    }

    private ChartPointResponse toResponse(ChartPointResult result) {
        return new ChartPointResponse(result.label(), result.value());
    }

    private ValidationErrorResponse toResponse(ValidationError error) {
        return new ValidationErrorResponse(error.field(), error.message());
    }

    private double valueOrDefault(Double value, double defaultValue) {
        return value == null ? defaultValue : value;
    }

    private boolean valueOrDefault(Boolean value, boolean defaultValue) {
        return value == null ? defaultValue : value;
    }

    private <T, R> List<R> mapList(List<T> source, Mapper<T, R> mapper) {
        if (source == null) {
            return List.of();
        }
        return source.stream().map(mapper::map).toList();
    }

    @FunctionalInterface
    private interface Mapper<T, R> {
        R map(T value);
    }
}

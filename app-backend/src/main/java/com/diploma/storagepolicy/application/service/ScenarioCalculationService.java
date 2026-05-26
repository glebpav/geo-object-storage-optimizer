package com.diploma.storagepolicy.application.service;

import com.diploma.storagepolicy.application.usecase.CalculationUseCase;
import com.diploma.storagepolicy.domain.calculation.BaselineCalculator;
import com.diploma.storagepolicy.domain.calculation.BaselineResult;
import com.diploma.storagepolicy.domain.calculation.CandidateStateGenerator;
import com.diploma.storagepolicy.domain.calculation.CompressionEvaluator;
import com.diploma.storagepolicy.domain.calculation.CostFunction;
import com.diploma.storagepolicy.domain.calculation.DeletionEvaluator;
import com.diploma.storagepolicy.domain.calculation.EvaluationResult;
import com.diploma.storagepolicy.domain.calculation.ReplicationEvaluator;
import com.diploma.storagepolicy.domain.model.ConsistencyMode;
import com.diploma.storagepolicy.domain.model.CostBreakdown;
import com.diploma.storagepolicy.domain.model.ObjectClassProfile;
import com.diploma.storagepolicy.domain.model.ObjectState;
import com.diploma.storagepolicy.domain.model.PolicyRule;
import com.diploma.storagepolicy.domain.model.Region;
import com.diploma.storagepolicy.domain.model.RuleAction;
import com.diploma.storagepolicy.domain.model.Scenario;
import com.diploma.storagepolicy.domain.rule.RuleGenerator;
import com.diploma.storagepolicy.domain.validation.ScenarioValidator;
import com.diploma.storagepolicy.domain.validation.ValidationResult;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ScenarioCalculationService implements CalculationUseCase {

    private static final String STATUS_OK = "OK";
    private static final String STATUS_VALIDATION_FAILED = "VALIDATION_FAILED";
    private static final String NONE_COMPRESSION = "NONE";

    private final ScenarioValidator scenarioValidator;
    private final CostFunction costFunction;
    private final CandidateStateGenerator candidateStateGenerator;
    private final ReplicationEvaluator replicationEvaluator;
    private final DeletionEvaluator deletionEvaluator;
    private final CompressionEvaluator compressionEvaluator;
    private final BaselineCalculator baselineCalculator;
    private final RuleGenerator ruleGenerator;

    public ScenarioCalculationService(
            ScenarioValidator scenarioValidator,
            CostFunction costFunction,
            CandidateStateGenerator candidateStateGenerator,
            ReplicationEvaluator replicationEvaluator,
            DeletionEvaluator deletionEvaluator,
            CompressionEvaluator compressionEvaluator,
            BaselineCalculator baselineCalculator,
            RuleGenerator ruleGenerator
    ) {
        this.scenarioValidator = scenarioValidator;
        this.costFunction = costFunction;
        this.candidateStateGenerator = candidateStateGenerator;
        this.replicationEvaluator = replicationEvaluator;
        this.deletionEvaluator = deletionEvaluator;
        this.compressionEvaluator = compressionEvaluator;
        this.baselineCalculator = baselineCalculator;
        this.ruleGenerator = ruleGenerator;
    }

    @Override
    public CalculationResult calculate(Scenario scenario) {
        ValidationResult validationResult = scenarioValidator.validate(scenario);
        if (!validationResult.valid()) {
            return invalidResult(validationResult);
        }

        List<RecommendedStateResult> recommendedStates = new ArrayList<>();
        List<PolicyRule> rules = new ArrayList<>();
        List<BaselineComparisonResult> baselineComparison = new ArrayList<>();

        for (ObjectClassProfile objectClass : scenario.objectClasses()) {
            ObjectState currentState = initialCurrentState(scenario, objectClass);
            ObjectState currentStateWithCost = evaluateState(scenario, objectClass, currentState, currentState);
            ObjectState recommendedState = selectRecommendedState(scenario, objectClass, currentStateWithCost);

            recommendedStates.add(new RecommendedStateResult(objectClass.name(), currentStateWithCost, recommendedState));
            rules.addAll(ruleGenerator.generate(objectClass, currentStateWithCost, recommendedState));
            baselineComparison.addAll(calculateBaselines(scenario, objectClass, currentStateWithCost, recommendedState));
        }

        CalculationMetrics metrics = metrics(recommendedStates);
        CalculationSummary summary = summary(recommendedStates, rules, baselineComparison, metrics.totalCost());
        List<ChartSeriesResult> chartSeries = chartSeries(recommendedStates, baselineComparison);
        Map<String, Object> exportConfig = exportConfig(scenario, recommendedStates, rules);

        return new CalculationResult(
                STATUS_OK,
                summary,
                recommendedStates,
                rules,
                metrics,
                baselineComparison,
                chartSeries,
                exportConfig,
                List.of()
        );
    }

    private CalculationResult invalidResult(ValidationResult validationResult) {
        CalculationSummary summary = new CalculationSummary(0, 0, 0, 0, 0);
        CalculationMetrics metrics = new CalculationMetrics(0, 0, 0, 0, 0, 0, 0, 0);
        return new CalculationResult(
                STATUS_VALIDATION_FAILED,
                summary,
                List.of(),
                List.of(),
                metrics,
                List.of(),
                List.of(),
                Map.of("status", STATUS_VALIDATION_FAILED),
                validationResult.errors()
        );
    }

    private ObjectState initialCurrentState(Scenario scenario, ObjectClassProfile objectClass) {
        int replicaCount = Math.max(1, objectClass.minReplicas());
        List<String> placedRegions = scenario.regions().stream()
                .limit(replicaCount)
                .map(Region::code)
                .toList();
        String compressionProfileCode = scenario.compressionProfiles().stream()
                .filter(profile -> profile.code().equalsIgnoreCase(NONE_COMPRESSION))
                .findFirst()
                .map(profile -> profile.code().toUpperCase())
                .orElseGet(() -> scenario.compressionProfiles().isEmpty()
                        ? NONE_COMPRESSION
                        : scenario.compressionProfiles().getFirst().code());
        ObjectState state = new ObjectState(
                placedRegions,
                Map.of(),
                compressionProfileCode,
                ConsistencyMode.ASYNC,
                null
        );
        return candidateStateGenerator.withRouting(scenario, objectClass, state);
    }

    private ObjectState selectRecommendedState(
            Scenario scenario,
            ObjectClassProfile objectClass,
            ObjectState currentStateWithCost
    ) {
        List<EvaluationResult> candidates = new ArrayList<>();
        replicationEvaluator.evaluateBestAddition(scenario, objectClass, currentStateWithCost).ifPresent(candidates::add);
        deletionEvaluator.evaluateBestDeletion(scenario, objectClass, currentStateWithCost).ifPresent(candidates::add);
        compressionEvaluator.evaluateBestCompression(scenario, objectClass, currentStateWithCost).ifPresent(candidates::add);

        return candidates.stream()
                .min(Comparator.comparingDouble(EvaluationResult::candidateCost))
                .map(EvaluationResult::state)
                .orElse(currentStateWithCost);
    }

    private ObjectState evaluateState(
            Scenario scenario,
            ObjectClassProfile objectClass,
            ObjectState state,
            ObjectState currentState
    ) {
        ObjectState routedState = candidateStateGenerator.withRouting(scenario, objectClass, state);
        CostBreakdown costBreakdown = costFunction.evaluate(scenario, objectClass, routedState, currentState);
        return new ObjectState(
                routedState.placedRegions(),
                routedState.routeByRequestRegion(),
                routedState.compressionProfileCode(),
                routedState.consistencyMode(),
                costBreakdown
        );
    }

    private List<BaselineComparisonResult> calculateBaselines(
            Scenario scenario,
            ObjectClassProfile objectClass,
            ObjectState currentState,
            ObjectState recommendedState
    ) {
        return baselineCalculator.calculate(scenario, objectClass, currentState).stream()
                .map(result -> toBaselineComparison(objectClass, recommendedState, result))
                .toList();
    }

    private BaselineComparisonResult toBaselineComparison(
            ObjectClassProfile objectClass,
            ObjectState recommendedState,
            BaselineResult baselineResult
    ) {
        return new BaselineComparisonResult(
                objectClass.name(),
                baselineResult.type(),
                baselineResult.state(),
                baselineResult.totalCost(),
                baselineResult.totalCost() - recommendedState.costBreakdown().totalCost()
        );
    }

    private CalculationMetrics metrics(List<RecommendedStateResult> recommendedStates) {
        List<CostBreakdown> costs = recommendedStates.stream()
                .map(RecommendedStateResult::recommendedState)
                .map(ObjectState::costBreakdown)
                .toList();

        double totalCost = costs.stream().mapToDouble(CostBreakdown::totalCost).sum();
        double totalStorageCost = costs.stream().mapToDouble(CostBreakdown::storageCost).sum();
        double totalNetworkReadCost = costs.stream().mapToDouble(CostBreakdown::networkReadCost).sum();
        double totalSyncCost = costs.stream().mapToDouble(CostBreakdown::syncCost).sum();
        double totalCpuCost = costs.stream().mapToDouble(CostBreakdown::cpuCost).sum();
        double totalMigrationCost = costs.stream().mapToDouble(CostBreakdown::migrationCost).sum();
        double averageRiskAdjustedLatencyMs = costs.stream()
                .mapToDouble(CostBreakdown::riskAdjustedLatencyMs)
                .average()
                .orElse(0);
        double averageAvailability = costs.stream()
                .mapToDouble(CostBreakdown::availability)
                .average()
                .orElse(0);

        return new CalculationMetrics(
                totalCost,
                totalStorageCost,
                totalNetworkReadCost,
                totalSyncCost,
                totalCpuCost,
                totalMigrationCost,
                averageRiskAdjustedLatencyMs,
                averageAvailability
        );
    }

    private CalculationSummary summary(
            List<RecommendedStateResult> recommendedStates,
            List<PolicyRule> rules,
            List<BaselineComparisonResult> baselineComparison,
            double totalRecommendedCost
    ) {
        Map<String, Double> baselineTotals = baselineComparison.stream()
                .collect(Collectors.groupingBy(
                        result -> result.baselineType().name(),
                        Collectors.summingDouble(BaselineComparisonResult::totalCost)
                ));
        double bestBaselineCost = baselineTotals.values().stream()
                .min(Double::compare)
                .orElse(0.0);
        double estimatedSavings = bestBaselineCost == 0 ? 0 : bestBaselineCost - totalRecommendedCost;
        int recommendedChangeCount = (int) rules.stream()
                .filter(rule -> rule.action() != RuleAction.KEEP)
                .count();

        return new CalculationSummary(
                recommendedStates.size(),
                recommendedChangeCount,
                totalRecommendedCost,
                bestBaselineCost,
                estimatedSavings
        );
    }

    private List<ChartSeriesResult> chartSeries(
            List<RecommendedStateResult> recommendedStates,
            List<BaselineComparisonResult> baselineComparison
    ) {
        List<ChartPointResult> recommendedCostPoints = recommendedStates.stream()
                .map(result -> new ChartPointResult(
                        result.objectClassName(),
                        result.recommendedState().costBreakdown().totalCost()
                ))
                .toList();

        List<ChartPointResult> baselineCostPoints = baselineComparison.stream()
                .collect(Collectors.groupingBy(
                        result -> result.baselineType().name(),
                        LinkedHashMap::new,
                        Collectors.summingDouble(BaselineComparisonResult::totalCost)
                ))
                .entrySet()
                .stream()
                .map(entry -> new ChartPointResult(entry.getKey(), entry.getValue()))
                .toList();

        return List.of(
                new ChartSeriesResult("recommended_total_cost", recommendedCostPoints),
                new ChartSeriesResult("baseline_total_cost", baselineCostPoints)
        );
    }

    private Map<String, Object> exportConfig(
            Scenario scenario,
            List<RecommendedStateResult> recommendedStates,
            List<PolicyRule> rules
    ) {
        Map<String, Object> export = new LinkedHashMap<>();
        export.put("version", Optional.ofNullable(scenario.meta()).map(meta -> meta.version()).orElse("1"));
        export.put("scenarioName", Optional.ofNullable(scenario.meta()).map(meta -> meta.name()).orElse("Scenario"));
        export.put("objectPolicies", recommendedStates.stream()
                .map(this::objectPolicyExport)
                .toList());
        export.put("rules", rules.stream()
                .map(this::ruleExport)
                .toList());
        return export;
    }

    private Map<String, Object> objectPolicyExport(RecommendedStateResult result) {
        Map<String, Object> policy = new LinkedHashMap<>();
        policy.put("objectClass", result.objectClassName());
        policy.put("placedRegions", result.recommendedState().placedRegions());
        policy.put("routeByRequestRegion", result.recommendedState().routeByRequestRegion());
        policy.put("compressionProfile", result.recommendedState().compressionProfileCode());
        policy.put("consistencyMode", result.recommendedState().consistencyMode().name());
        return policy;
    }

    private Map<String, Object> ruleExport(PolicyRule rule) {
        Map<String, Object> ruleMap = new LinkedHashMap<>();
        ruleMap.put("action", rule.action().name());
        ruleMap.put("targetObjectClass", rule.targetObjectClass());
        if (rule.targetRegion() != null) {
            ruleMap.put("targetRegion", rule.targetRegion());
        }
        if (rule.targetCompressionProfile() != null) {
            ruleMap.put("targetCompressionProfile", rule.targetCompressionProfile());
        }
        ruleMap.put("condition", rule.condition());
        ruleMap.put("reason", rule.reason());
        ruleMap.put("expectedGain", rule.expectedGain());
        return ruleMap;
    }
}

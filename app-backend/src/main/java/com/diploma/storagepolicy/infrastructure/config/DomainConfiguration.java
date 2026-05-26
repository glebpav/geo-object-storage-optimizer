package com.diploma.storagepolicy.infrastructure.config;

import com.diploma.storagepolicy.domain.calculation.CostFunction;
import com.diploma.storagepolicy.domain.calculation.BaselineCalculator;
import com.diploma.storagepolicy.domain.calculation.CandidateStateGenerator;
import com.diploma.storagepolicy.domain.calculation.CompressionEvaluator;
import com.diploma.storagepolicy.domain.calculation.DeletionEvaluator;
import com.diploma.storagepolicy.domain.calculation.ReplicationEvaluator;
import com.diploma.storagepolicy.domain.rule.RuleGenerator;
import com.diploma.storagepolicy.domain.validation.ScenarioValidator;
import com.diploma.storagepolicy.interfaces.dto.ScenarioMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DomainConfiguration {

    @Bean
    public ScenarioValidator scenarioValidator() {
        return new ScenarioValidator();
    }

    @Bean
    public CostFunction costFunction() {
        return new CostFunction();
    }

    @Bean
    public CandidateStateGenerator candidateStateGenerator() {
        return new CandidateStateGenerator();
    }

    @Bean
    public ReplicationEvaluator replicationEvaluator(CostFunction costFunction, CandidateStateGenerator candidateStateGenerator) {
        return new ReplicationEvaluator(costFunction, candidateStateGenerator);
    }

    @Bean
    public DeletionEvaluator deletionEvaluator(CostFunction costFunction, CandidateStateGenerator candidateStateGenerator) {
        return new DeletionEvaluator(costFunction, candidateStateGenerator);
    }

    @Bean
    public CompressionEvaluator compressionEvaluator(CostFunction costFunction, CandidateStateGenerator candidateStateGenerator) {
        return new CompressionEvaluator(costFunction, candidateStateGenerator);
    }

    @Bean
    public BaselineCalculator baselineCalculator(CostFunction costFunction, CandidateStateGenerator candidateStateGenerator) {
        return new BaselineCalculator(costFunction, candidateStateGenerator);
    }

    @Bean
    public RuleGenerator ruleGenerator() {
        return new RuleGenerator();
    }

    @Bean
    public ScenarioMapper scenarioMapper() {
        return new ScenarioMapper();
    }
}

package com.diploma.storagepolicy.application.service;

import com.diploma.storagepolicy.application.usecase.ValidateScenarioUseCase;
import com.diploma.storagepolicy.domain.model.Scenario;
import com.diploma.storagepolicy.domain.validation.ScenarioValidator;
import com.diploma.storagepolicy.domain.validation.ValidationResult;
import org.springframework.stereotype.Service;

@Service
public class ScenarioValidationService implements ValidateScenarioUseCase {

    private final ScenarioValidator scenarioValidator;

    public ScenarioValidationService(ScenarioValidator scenarioValidator) {
        this.scenarioValidator = scenarioValidator;
    }

    @Override
    public ValidationResult validate(Scenario scenario) {
        return scenarioValidator.validate(scenario);
    }
}

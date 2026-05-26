package com.diploma.storagepolicy.application.usecase;

import com.diploma.storagepolicy.domain.model.Scenario;
import com.diploma.storagepolicy.domain.validation.ValidationResult;

public interface ValidateScenarioUseCase {

    ValidationResult validate(Scenario scenario);
}

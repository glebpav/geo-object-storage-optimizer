package com.diploma.storagepolicy.interfaces.rest;

import com.diploma.storagepolicy.application.service.CalculationResult;
import com.diploma.storagepolicy.application.usecase.CalculationUseCase;
import com.diploma.storagepolicy.application.usecase.ValidateScenarioUseCase;
import com.diploma.storagepolicy.domain.model.Scenario;
import com.diploma.storagepolicy.domain.validation.ValidationResult;
import com.diploma.storagepolicy.interfaces.dto.CalculationResponse;
import com.diploma.storagepolicy.interfaces.dto.ScenarioMapper;
import com.diploma.storagepolicy.interfaces.dto.ScenarioRequest;
import com.diploma.storagepolicy.interfaces.dto.ValidationResponse;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/scenarios")
public class ScenarioController {

    private final ValidateScenarioUseCase validateScenarioUseCase;
    private final CalculationUseCase calculationUseCase;
    private final ScenarioMapper scenarioMapper;

    public ScenarioController(
            ValidateScenarioUseCase validateScenarioUseCase,
            CalculationUseCase calculationUseCase,
            ScenarioMapper scenarioMapper
    ) {
        this.validateScenarioUseCase = validateScenarioUseCase;
        this.calculationUseCase = calculationUseCase;
        this.scenarioMapper = scenarioMapper;
    }

    @PostMapping("/validate")
    public ValidationResponse validate(@RequestBody ScenarioRequest request) {
        Scenario scenario = scenarioMapper.toDomain(request);
        ValidationResult validationResult = validateScenarioUseCase.validate(scenario);
        return scenarioMapper.toResponse(validationResult.errors());
    }

    @PostMapping("/calculate")
    public CalculationResponse calculate(@RequestBody ScenarioRequest request) {
        Scenario scenario = scenarioMapper.toDomain(request);
        CalculationResult calculationResult = calculationUseCase.calculate(scenario);
        return scenarioMapper.toResponse(calculationResult);
    }
}

package com.diploma.storagepolicy.interfaces.dto;

public record PolicyRuleResponse(
        String action,
        String targetObjectClass,
        String targetRegion,
        String targetCompressionProfile,
        String condition,
        String reason,
        double expectedGain
) {
}

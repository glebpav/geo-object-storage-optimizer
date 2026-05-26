package com.diploma.storagepolicy.interfaces.dto;

public record ModelParametersRequest(
        Double latencyWeight,
        Double storageWeight,
        Double networkWeight,
        Double syncWeight,
        Double cpuWeight,
        Double migrationWeight,
        Double availabilityWeight,
        Double budgetWeight,
        Double riskCoefficient,
        Double smoothingFactor,
        Double addReplicaThreshold,
        Double deleteReplicaThreshold,
        Double compressionChangeThreshold,
        Double minimumCompressionRatio,
        Double latencyBeta,
        Double storageBeta,
        Double networkBeta,
        Double syncBeta,
        Double cpuBeta,
        Double migrationBeta,
        Boolean robustLatencyEnabled,
        Boolean useAvailabilityPenalty,
        Boolean useBudgetPenalty,
        Double budgetLimit,
        Double hotK,
        Double hotThreshold
) {
}

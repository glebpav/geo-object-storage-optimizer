package com.diploma.storagepolicy.interfaces.dto;

public record CompressionProfileRequest(
        String code,
        double ratio,
        double compressionCpuCost,
        double decompressionCpuCost,
        double decompressionLatencyMs,
        double complexity
) {
}

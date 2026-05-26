package com.diploma.storagepolicy.interfaces.dto;

public record RegionRequest(
        String code,
        String name,
        double capacityGb,
        double storageCostPerGb,
        double cpuCostUnit,
        double availability
) {
}

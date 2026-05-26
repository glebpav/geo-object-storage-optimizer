package com.diploma.storagepolicy.interfaces.dto;

public record NetworkLinkRequest(
        String sourceRegion,
        String targetRegion,
        double latencyMs,
        double transferCostPerGb
) {
}

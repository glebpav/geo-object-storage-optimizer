package com.diploma.storagepolicy.interfaces.dto;

public record LoadProfileRequest(
        String regionCode,
        double readRate,
        Double currentReadRate,
        Double previousSmoothedReadRate
) {
}

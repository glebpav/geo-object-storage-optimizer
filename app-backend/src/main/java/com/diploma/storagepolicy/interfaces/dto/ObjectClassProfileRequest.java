package com.diploma.storagepolicy.interfaces.dto;

import java.util.List;

public record ObjectClassProfileRequest(
        String name,
        String dataType,
        double sizeGb,
        double compressibility,
        int minReplicas,
        int maxReplicas,
        double writeRate,
        double latencySlaMs,
        double availabilityRequirement,
        List<LoadProfileRequest> loadProfiles
) {
}

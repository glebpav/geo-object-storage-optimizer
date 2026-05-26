package com.diploma.storagepolicy.interfaces.dto;

import java.util.List;

public record BaselineComparisonResponse(
        String targetObjectClass,
        String baseline,
        List<String> placedRegions,
        String compressionProfile,
        double totalCost,
        double deltaToRecommended
) {
}

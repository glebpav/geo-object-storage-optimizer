package com.diploma.storagepolicy.interfaces.dto;

import java.util.List;
import java.util.Map;

public record RecommendedStateResponse(
        String targetObjectClass,
        List<String> placedRegions,
        Map<String, String> routeByRequestRegion,
        String compressionProfile,
        String consistencyMode,
        CostBreakdownResponse costBreakdown,
        double currentCost,
        double deltaFromCurrent
) {
}

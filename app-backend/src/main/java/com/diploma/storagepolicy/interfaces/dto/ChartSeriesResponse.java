package com.diploma.storagepolicy.interfaces.dto;

import java.util.List;

public record ChartSeriesResponse(
        String name,
        List<ChartPointResponse> points
) {
}

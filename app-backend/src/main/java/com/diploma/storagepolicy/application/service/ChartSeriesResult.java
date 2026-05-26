package com.diploma.storagepolicy.application.service;

import java.util.List;

public record ChartSeriesResult(
        String name,
        List<ChartPointResult> points
) {

    public ChartSeriesResult {
        points = points == null ? List.of() : List.copyOf(points);
    }
}

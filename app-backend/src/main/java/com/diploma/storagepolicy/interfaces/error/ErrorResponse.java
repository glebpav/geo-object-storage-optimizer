package com.diploma.storagepolicy.interfaces.error;

import java.util.List;
import java.util.Map;

public record ErrorResponse(
        String code,
        String message,
        List<String> details,
        Map<String, String> fieldErrors
) {
}

package com.diploma.storagepolicy.interfaces.dto;

import java.util.List;

public record ValidationResponse(
        boolean valid,
        List<ValidationErrorResponse> errors
) {
}

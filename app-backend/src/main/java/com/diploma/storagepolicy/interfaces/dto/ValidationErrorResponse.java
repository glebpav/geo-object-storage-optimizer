package com.diploma.storagepolicy.interfaces.dto;

public record ValidationErrorResponse(
        String field,
        String message
) {
}

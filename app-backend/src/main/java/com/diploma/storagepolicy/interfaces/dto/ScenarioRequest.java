package com.diploma.storagepolicy.interfaces.dto;

import java.util.List;

public record ScenarioRequest(
        ScenarioMetaRequest meta,
        List<RegionRequest> regions,
        List<NetworkLinkRequest> networkLinks,
        List<ObjectClassProfileRequest> objectClasses,
        List<CompressionProfileRequest> compressionProfiles,
        ModelParametersRequest modelParameters,
        List<String> baselines
) {
}

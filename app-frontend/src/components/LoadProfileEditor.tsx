import type { LoadProfileRequest, RegionRequest } from '../types/api';

interface LoadProfileEditorProps {
  regions: RegionRequest[];
  loadProfiles: LoadProfileRequest[];
  onChange: (loadProfiles: LoadProfileRequest[]) => void;
}

export function LoadProfileEditor({ regions, loadProfiles, onChange }: LoadProfileEditorProps) {
  const getLoadProfile = (regionCode: string) =>
    loadProfiles.find((loadProfile) => loadProfile.regionCode === regionCode) ?? {
      regionCode,
      readRate: 0,
    };

  const updateReadRate = (regionCode: string, readRate: number) => {
    const exists = loadProfiles.some((loadProfile) => loadProfile.regionCode === regionCode);
    const next = exists
      ? loadProfiles.map((loadProfile) => (loadProfile.regionCode === regionCode ? { ...loadProfile, readRate } : loadProfile))
      : [...loadProfiles, { regionCode, readRate }];
    onChange(next);
  };

  return (
    <div className="load-grid">
      {regions.map((region) => {
        const loadProfile = getLoadProfile(region.code);
        return (
          <label key={region.code}>
            <span>{region.code} reads</span>
            <input
              type="number"
              value={loadProfile.readRate}
              onChange={(event) => updateReadRate(region.code, event.currentTarget.valueAsNumber || 0)}
            />
          </label>
        );
      })}
    </div>
  );
}

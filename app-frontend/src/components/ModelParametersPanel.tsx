import type { BaselineType, ModelParametersRequest } from '../types/api';

interface ModelParametersPanelProps {
  modelParameters: ModelParametersRequest;
  baselines: BaselineType[];
  onParametersChange: (modelParameters: ModelParametersRequest) => void;
  onBaselinesChange: (baselines: BaselineType[]) => void;
}

const baselineOptions: BaselineType[] = ['NO_REPLICATION', 'FULL_REPLICATION', 'STATIC_PLACEMENT'];

const numericFields: Array<[keyof ModelParametersRequest, string, number]> = [
  ['latencyWeight', 'Latency weight', 0.01],
  ['storageWeight', 'Storage weight', 0.01],
  ['networkWeight', 'Network weight', 0.01],
  ['syncWeight', 'Sync weight', 0.01],
  ['cpuWeight', 'CPU weight', 0.01],
  ['migrationWeight', 'Migration weight', 0.01],
  ['availabilityWeight', 'Availability weight', 0.01],
  ['budgetWeight', 'Budget weight', 0.01],
  ['riskCoefficient', 'Risk coefficient', 0.1],
  ['smoothingFactor', 'Smoothing factor', 0.01],
  ['addReplicaThreshold', 'Add threshold', 0.01],
  ['deleteReplicaThreshold', 'Delete threshold', 0.01],
  ['compressionChangeThreshold', 'Compression threshold', 0.01],
  ['minimumCompressionRatio', 'Min compression ratio', 0.1],
];

export function ModelParametersPanel({
  modelParameters,
  baselines,
  onParametersChange,
  onBaselinesChange,
}: ModelParametersPanelProps) {
  const updateNumber = (field: keyof ModelParametersRequest, value: number) => {
    onParametersChange({ ...modelParameters, [field]: value });
  };

  const updateBoolean = (field: keyof ModelParametersRequest, value: boolean) => {
    onParametersChange({ ...modelParameters, [field]: value });
  };

  const toggleBaseline = (baseline: BaselineType, checked: boolean) => {
    const next = checked ? [...baselines, baseline] : baselines.filter((item) => item !== baseline);
    onBaselinesChange(next);
  };

  return (
    <section className="editor-section">
      <div className="section-header">
        <h2>Model parameters</h2>
      </div>
      <div className="form-grid">
        {numericFields.map(([field, label, step]) => (
          <label key={field}>
            <span>{label}</span>
            <input
              type="number"
              step={step}
              value={(modelParameters[field] as number | undefined) ?? 0}
              onChange={(event) => updateNumber(field, event.currentTarget.valueAsNumber || 0)}
            />
          </label>
        ))}
      </div>
      <div className="toggle-row">
        <label>
          <input
            type="checkbox"
            checked={modelParameters.robustLatencyEnabled ?? true}
            onChange={(event) => updateBoolean('robustLatencyEnabled', event.currentTarget.checked)}
          />
          <span>Robust latency</span>
        </label>
        <label>
          <input
            type="checkbox"
            checked={modelParameters.useAvailabilityPenalty ?? true}
            onChange={(event) => updateBoolean('useAvailabilityPenalty', event.currentTarget.checked)}
          />
          <span>Availability penalty</span>
        </label>
        <label>
          <input
            type="checkbox"
            checked={modelParameters.useBudgetPenalty ?? false}
            onChange={(event) => updateBoolean('useBudgetPenalty', event.currentTarget.checked)}
          />
          <span>Budget penalty</span>
        </label>
      </div>
      <div className="baseline-row">
        {baselineOptions.map((baseline) => (
          <label key={baseline}>
            <input
              type="checkbox"
              checked={baselines.includes(baseline)}
              onChange={(event) => toggleBaseline(baseline, event.currentTarget.checked)}
            />
            <span>{baseline}</span>
          </label>
        ))}
      </div>
    </section>
  );
}

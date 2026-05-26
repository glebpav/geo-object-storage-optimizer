import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Boxes,
  Check,
  Database,
  FileJson,
  Gauge,
  Loader2,
  Network,
  Play,
  RotateCcw,
  Settings2,
  Server,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { calculateScenario, validateScenario } from '../lib/api';
import type {
  CalculationResponse,
  NetworkLinkRequest,
  ObjectClassProfileRequest,
  RegionRequest,
  ScenarioRequest,
  ValidationErrorResponse,
} from '../types/api';
import { BaselineComparisonChart } from './BaselineComparisonChart';
import { CompressionProfileEditor } from './CompressionProfileEditor';
import { CostBreakdownChart } from './CostBreakdownChart';
import { ExportJsonButton } from './ExportJsonButton';
import { LatencyHeatmap } from './LatencyHeatmap';
import { LatencyMatrixEditor } from './LatencyMatrixEditor';
import { ModelParametersPanel } from './ModelParametersPanel';
import { ObjectClassTable } from './ObjectClassTable';
import { PolicyRuleList } from './PolicyRuleList';
import { RegionEditor } from './RegionEditor';
import { ResultSummaryCards } from './ResultSummaryCards';
import { ValidationSummary } from './ValidationSummary';

interface ScenarioWizardProps {
  initialScenario: ScenarioRequest;
}

const steps = [
  { title: 'Scenario', icon: FileJson },
  { title: 'Regions', icon: Server },
  { title: 'Network', icon: Network },
  { title: 'Objects', icon: Boxes },
  { title: 'Compression', icon: Database },
  { title: 'Parameters', icon: Settings2 },
  { title: 'Results', icon: BarChart3 },
];

export function ScenarioWizard({ initialScenario }: ScenarioWizardProps) {
  const [scenario, setScenario] = useState<ScenarioRequest>(() => cloneScenario(initialScenario));
  const [activeStep, setActiveStep] = useState(0);
  const [validationErrors, setValidationErrors] = useState<ValidationErrorResponse[]>([]);
  const [validationValid, setValidationValid] = useState<boolean | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const canGoBack = activeStep > 0;
  const canGoForward = activeStep < steps.length - 1;
  const currentStep = steps[activeStep];
  const CurrentIcon = currentStep.icon;

  const exportFileName = useMemo(() => `${scenario.meta.name || 'scenario'}-policy.json`.replaceAll(' ', '-'), [scenario.meta.name]);

  const loadDemo = () => {
    setScenario(cloneScenario(initialScenario));
    setValidationErrors([]);
    setValidationValid(null);
    setApiError(null);
    setResult(null);
    setActiveStep(0);
  };

  const runValidation = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const response = await validateScenario(scenario);
      setValidationErrors(response.errors);
      setValidationValid(response.valid);
      return response.valid;
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Validation failed');
      setValidationValid(false);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const runCalculation = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const validation = await validateScenario(scenario);
      setValidationErrors(validation.errors);
      setValidationValid(validation.valid);
      if (!validation.valid) {
        return;
      }
      const response = await calculateScenario(scenario);
      setResult(response);
      setActiveStep(steps.length - 1);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Calculation failed');
    } finally {
      setLoading(false);
    }
  };

  const updateRegions = (regions: RegionRequest[]) => {
    const regionCodes = new Set(regions.map((region) => region.code));
    setScenario((current) => ({
      ...current,
      regions,
      networkLinks: ensureNetworkLinks(regions, current.networkLinks),
      objectClasses: current.objectClasses.map((objectClass) => ({
        ...objectClass,
        maxReplicas: Math.max(objectClass.maxReplicas, Math.max(1, regions.length)),
        loadProfiles: ensureLoadProfiles(regions, objectClass.loadProfiles),
      })),
      baselines: current.baselines,
    }));
    setValidationErrors((errors) => errors.filter((error) => !error.field.includes('regions') || regionCodes.size === regions.length));
  };

  const renderStep = () => {
    if (activeStep === 0) {
      return (
        <section className="editor-section">
          <div className="section-header">
            <h2>Scenario metadata</h2>
          </div>
          <div className="form-grid two">
            <label>
              <span>Name</span>
              <input value={scenario.meta.name} onChange={(event) => setScenario({ ...scenario, meta: { ...scenario.meta, name: event.currentTarget.value } })} />
            </label>
            <label>
              <span>Version</span>
              <input
                value={scenario.meta.version}
                onChange={(event) => setScenario({ ...scenario, meta: { ...scenario.meta, version: event.currentTarget.value } })}
              />
            </label>
            <label className="wide">
              <span>Description</span>
              <textarea
                rows={4}
                value={scenario.meta.description}
                onChange={(event) => setScenario({ ...scenario, meta: { ...scenario.meta, description: event.currentTarget.value } })}
              />
            </label>
          </div>
        </section>
      );
    }

    if (activeStep === 1) {
      return <RegionEditor regions={scenario.regions} onChange={updateRegions} />;
    }

    if (activeStep === 2) {
      return (
        <LatencyMatrixEditor
          regions={scenario.regions}
          networkLinks={scenario.networkLinks}
          onChange={(networkLinks) => setScenario({ ...scenario, networkLinks })}
        />
      );
    }

    if (activeStep === 3) {
      return (
        <ObjectClassTable
          objectClasses={scenario.objectClasses}
          regions={scenario.regions}
          onChange={(objectClasses) => setScenario({ ...scenario, objectClasses })}
        />
      );
    }

    if (activeStep === 4) {
      return (
        <CompressionProfileEditor
          compressionProfiles={scenario.compressionProfiles}
          onChange={(compressionProfiles) => setScenario({ ...scenario, compressionProfiles })}
        />
      );
    }

    if (activeStep === 5) {
      return (
        <ModelParametersPanel
          modelParameters={scenario.modelParameters}
          baselines={scenario.baselines}
          onParametersChange={(modelParameters) => setScenario({ ...scenario, modelParameters })}
          onBaselinesChange={(baselines) => setScenario({ ...scenario, baselines })}
        />
      );
    }

    return result ? <ResultsScreen result={result} scenario={scenario} exportFileName={exportFileName} /> : <EmptyResults onCalculate={runCalculation} loading={loading} />;
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <Gauge size={24} />
          <div>
            <strong>Storage Policy</strong>
            <span>Configurator</span>
          </div>
        </div>
        <nav className="step-nav" aria-label="Scenario steps">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            return (
              <button
                className={activeStep === index ? 'step-button active' : 'step-button'}
                type="button"
                key={step.title}
                onClick={() => setActiveStep(index)}
              >
                <StepIcon size={16} />
                <span>{step.title}</span>
              </button>
            );
          })}
        </nav>
      </aside>
      <main className="workspace">
        <header className="workspace-header">
          <div className="title-row">
            <CurrentIcon size={22} />
            <div>
              <h1>{currentStep.title}</h1>
              <span>{scenario.meta.name}</span>
            </div>
          </div>
          <div className="action-row">
            <button className="icon-text-button" type="button" onClick={loadDemo}>
              <RotateCcw size={16} />
              Demo
            </button>
            <button className="icon-text-button" type="button" onClick={runValidation} disabled={loading}>
              {loading ? <Loader2 className="spin" size={16} /> : <Check size={16} />}
              Validate
            </button>
            <button className="icon-text-button primary" type="button" onClick={runCalculation} disabled={loading}>
              {loading ? <Loader2 className="spin" size={16} /> : <Play size={16} />}
              Calculate
            </button>
          </div>
        </header>
        <ValidationSummary errors={validationErrors} apiError={apiError} valid={validationValid} />
        <div className="workspace-content">{renderStep()}</div>
        <footer className="wizard-footer">
          <button className="icon-text-button" type="button" onClick={() => setActiveStep(activeStep - 1)} disabled={!canGoBack}>
            <ArrowLeft size={16} />
            Back
          </button>
          <button className="icon-text-button" type="button" onClick={() => setActiveStep(activeStep + 1)} disabled={!canGoForward}>
            Next
            <ArrowRight size={16} />
          </button>
        </footer>
      </main>
    </div>
  );
}

interface ResultsScreenProps {
  result: CalculationResponse;
  scenario: ScenarioRequest;
  exportFileName: string;
}

function ResultsScreen({ result, scenario, exportFileName }: ResultsScreenProps) {
  return (
    <div className="results-layout">
      <div className="results-toolbar">
        <span>Status: {result.status}</span>
        <ExportJsonButton fileName={exportFileName} data={result.exportConfig} />
      </div>
      <ResultSummaryCards result={result} />
      <section className="result-section">
        <div className="section-header">
          <h2>Recommended states</h2>
        </div>
        <div className="data-table recommended-table">
          <div className="table-head">Object</div>
          <div className="table-head">Placement</div>
          <div className="table-head">Compression</div>
          <div className="table-head">Latency</div>
          <div className="table-head">Availability</div>
          <div className="table-head">Total</div>
          {result.recommendedStates.map((state) => (
            <div className="table-row" key={state.targetObjectClass}>
              <span>{state.targetObjectClass}</span>
              <span>{state.placedRegions.join(', ')}</span>
              <span>{state.compressionProfile}</span>
              <span>{formatNumber(state.costBreakdown.riskAdjustedLatencyMs)}</span>
              <span>{formatNumber(state.costBreakdown.availability)}</span>
              <span>{formatNumber(state.costBreakdown.totalCost)}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="chart-grid">
        <BaselineComparisonChart baselineComparison={result.baselineComparison} />
        <CostBreakdownChart result={result} />
      </div>
      <div className="result-grid">
        <PolicyRuleList rules={result.rules} />
        <LatencyHeatmap regions={scenario.regions} networkLinks={scenario.networkLinks} />
      </div>
    </div>
  );
}

interface EmptyResultsProps {
  onCalculate: () => void;
  loading: boolean;
}

function EmptyResults({ onCalculate, loading }: EmptyResultsProps) {
  return (
    <section className="editor-section empty-results">
      <BarChart3 size={28} />
      <h2>Results</h2>
      <button className="icon-text-button primary" type="button" onClick={onCalculate} disabled={loading}>
        {loading ? <Loader2 className="spin" size={16} /> : <Play size={16} />}
        Calculate
      </button>
    </section>
  );
}

function ensureNetworkLinks(regions: RegionRequest[], networkLinks: NetworkLinkRequest[]) {
  const regionCodes = new Set(regions.map((region) => region.code));
  const filteredLinks = networkLinks.filter((link) => regionCodes.has(link.sourceRegion) && regionCodes.has(link.targetRegion));
  const nextLinks = [...filteredLinks];
  for (const source of regions) {
    for (const target of regions) {
      const exists = nextLinks.some((link) => link.sourceRegion === source.code && link.targetRegion === target.code);
      if (!exists) {
        nextLinks.push({
          sourceRegion: source.code,
          targetRegion: target.code,
          latencyMs: source.code === target.code ? 0 : 100,
          transferCostPerGb: source.code === target.code ? 0 : 0.02,
        });
      }
    }
  }
  return nextLinks;
}

function ensureLoadProfiles(regions: RegionRequest[], loadProfiles: ObjectClassProfileRequest['loadProfiles']) {
  const existing = new Map(loadProfiles.map((loadProfile) => [loadProfile.regionCode, loadProfile]));
  return regions.map((region) => existing.get(region.code) ?? { regionCode: region.code, readRate: 0 });
}

function cloneScenario(scenario: ScenarioRequest): ScenarioRequest {
  return structuredClone(scenario);
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(value);
}

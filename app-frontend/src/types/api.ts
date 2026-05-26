export type DataType = 'MEDIA' | 'LOG' | 'DOCUMENT' | 'OTHER';
export type BaselineType = 'NO_REPLICATION' | 'FULL_REPLICATION' | 'STATIC_PLACEMENT';

export interface ScenarioMetaRequest {
  name: string;
  description: string;
  version: string;
}

export interface RegionRequest {
  code: string;
  name: string;
  capacityGb: number;
  storageCostPerGb: number;
  cpuCostUnit: number;
  availability: number;
}

export interface NetworkLinkRequest {
  sourceRegion: string;
  targetRegion: string;
  latencyMs: number;
  transferCostPerGb: number;
}

export interface LoadProfileRequest {
  regionCode: string;
  readRate: number;
  currentReadRate?: number;
  previousSmoothedReadRate?: number;
}

export interface ObjectClassProfileRequest {
  name: string;
  dataType: DataType;
  sizeGb: number;
  compressibility: number;
  minReplicas: number;
  maxReplicas: number;
  writeRate: number;
  latencySlaMs: number;
  availabilityRequirement: number;
  loadProfiles: LoadProfileRequest[];
}

export interface CompressionProfileRequest {
  code: string;
  ratio: number;
  compressionCpuCost: number;
  decompressionCpuCost: number;
  decompressionLatencyMs: number;
  complexity: number;
}

export interface ModelParametersRequest {
  latencyWeight: number;
  storageWeight: number;
  networkWeight: number;
  syncWeight: number;
  cpuWeight: number;
  migrationWeight: number;
  availabilityWeight: number;
  budgetWeight: number;
  riskCoefficient: number;
  smoothingFactor: number;
  addReplicaThreshold: number;
  deleteReplicaThreshold: number;
  compressionChangeThreshold: number;
  minimumCompressionRatio: number;
  latencyBeta?: number;
  storageBeta?: number;
  networkBeta?: number;
  syncBeta?: number;
  cpuBeta?: number;
  migrationBeta?: number;
  robustLatencyEnabled?: boolean;
  useAvailabilityPenalty?: boolean;
  useBudgetPenalty?: boolean;
  budgetLimit?: number;
  hotK?: number;
  hotThreshold?: number;
}

export interface ScenarioRequest {
  meta: ScenarioMetaRequest;
  regions: RegionRequest[];
  networkLinks: NetworkLinkRequest[];
  objectClasses: ObjectClassProfileRequest[];
  compressionProfiles: CompressionProfileRequest[];
  modelParameters: ModelParametersRequest;
  baselines: BaselineType[];
}

export interface ValidationErrorResponse {
  field: string;
  message: string;
}

export interface ValidationResponse {
  valid: boolean;
  errors: ValidationErrorResponse[];
}

export interface CostBreakdownResponse {
  effectiveSizeGb: number;
  meanLatencyMs: number;
  latencyDeviationMs: number;
  riskAdjustedLatencyMs: number;
  availability: number;
  storageCost: number;
  networkReadCost: number;
  syncCost: number;
  cpuCost: number;
  migrationCost: number;
  slaPenalty: number;
  availabilityPenalty: number;
  budgetPenalty: number;
  hotCompressionPenalty: number;
  totalCost: number;
}

export interface RecommendedStateResponse {
  targetObjectClass: string;
  placedRegions: string[];
  routeByRequestRegion: Record<string, string>;
  compressionProfile: string;
  consistencyMode: string;
  costBreakdown: CostBreakdownResponse;
  currentCost: number;
  deltaFromCurrent: number;
}

export interface PolicyRuleResponse {
  action: 'REPLICATE' | 'DELETE' | 'COMPRESS' | 'KEEP';
  targetObjectClass: string;
  targetRegion: string | null;
  targetCompressionProfile: string | null;
  condition: string;
  reason: string;
  expectedGain: number;
}

export interface CalculationMetricsResponse {
  totalCost: number;
  totalStorageCost: number;
  totalNetworkReadCost: number;
  totalSyncCost: number;
  totalCpuCost: number;
  totalMigrationCost: number;
  averageRiskAdjustedLatencyMs: number;
  averageAvailability: number;
}

export interface CalculationSummaryResponse {
  objectClassCount: number;
  recommendedChangeCount: number;
  totalRecommendedCost: number;
  bestBaselineCost: number;
  estimatedSavings: number;
}

export interface BaselineComparisonResponse {
  targetObjectClass: string;
  baseline: BaselineType;
  placedRegions: string[];
  compressionProfile: string;
  totalCost: number;
  deltaToRecommended: number;
}

export interface ChartPointResponse {
  label: string;
  value: number;
}

export interface ChartSeriesResponse {
  name: string;
  points: ChartPointResponse[];
}

export interface CalculationResponse {
  status: 'OK' | 'VALIDATION_FAILED';
  summary: CalculationSummaryResponse;
  recommendedStates: RecommendedStateResponse[];
  rules: PolicyRuleResponse[];
  metrics: CalculationMetricsResponse;
  baselineComparison: BaselineComparisonResponse[];
  chartSeries: ChartSeriesResponse[];
  exportConfig: Record<string, unknown>;
  validationWarnings: ValidationErrorResponse[];
}

import type { CalculationResponse, ScenarioRequest, ValidationResponse } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

async function postJson<TResponse>(path: string, payload: unknown): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with HTTP ${response.status}`);
  }

  return response.json() as Promise<TResponse>;
}

export function validateScenario(scenario: ScenarioRequest): Promise<ValidationResponse> {
  return postJson<ValidationResponse>('/api/scenarios/validate', scenario);
}

export function calculateScenario(scenario: ScenarioRequest): Promise<CalculationResponse> {
  return postJson<CalculationResponse>('/api/scenarios/calculate', scenario);
}

import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { ValidationErrorResponse } from '../types/api';

interface ValidationSummaryProps {
  errors: ValidationErrorResponse[];
  apiError?: string | null;
  valid?: boolean | null;
}

export function ValidationSummary({ errors, apiError, valid }: ValidationSummaryProps) {
  if (!apiError && errors.length === 0 && valid !== false) {
    return (
      <div className="validation validation-ok">
        <CheckCircle2 size={18} />
        <span>{valid ? 'Scenario is valid' : 'No validation errors'}</span>
      </div>
    );
  }

  return (
    <div className="validation validation-error">
      <AlertCircle size={18} />
      <div className="validation-content">
        {apiError && <div>{apiError}</div>}
        {errors.map((error) => (
          <div key={`${error.field}:${error.message}`}>
            <strong>{error.field}</strong>: {error.message}
          </div>
        ))}
      </div>
    </div>
  );
}

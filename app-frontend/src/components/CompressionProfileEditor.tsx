import { Plus, Trash2 } from 'lucide-react';
import type { CompressionProfileRequest } from '../types/api';

interface CompressionProfileEditorProps {
  compressionProfiles: CompressionProfileRequest[];
  onChange: (compressionProfiles: CompressionProfileRequest[]) => void;
}

export function CompressionProfileEditor({ compressionProfiles, onChange }: CompressionProfileEditorProps) {
  const updateProfile = <K extends keyof CompressionProfileRequest>(index: number, field: K, value: CompressionProfileRequest[K]) => {
    onChange(compressionProfiles.map((profile, itemIndex) => (itemIndex === index ? { ...profile, [field]: value } : profile)));
  };

  const addProfile = () => {
    onChange([
      ...compressionProfiles,
      {
        code: `CUSTOM_${compressionProfiles.length + 1}`,
        ratio: 1.5,
        compressionCpuCost: 0.2,
        decompressionCpuCost: 0.05,
        decompressionLatencyMs: 2,
        complexity: 1,
      },
    ]);
  };

  const removeProfile = (index: number) => {
    onChange(compressionProfiles.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <section className="editor-section">
      <div className="section-header">
        <h2>Compression profiles</h2>
        <button className="icon-text-button" type="button" onClick={addProfile}>
          <Plus size={16} />
          Add
        </button>
      </div>
      <div className="data-table compression-table">
        <div className="table-head">Code</div>
        <div className="table-head">Ratio</div>
        <div className="table-head">Comp CPU</div>
        <div className="table-head">Decomp CPU</div>
        <div className="table-head">Latency ms</div>
        <div className="table-head">Complexity</div>
        <div className="table-head table-action"> </div>
        {compressionProfiles.map((profile, index) => (
          <div className="table-row" key={`${profile.code}-${index}`}>
            <input value={profile.code} onChange={(event) => updateProfile(index, 'code', event.currentTarget.value)} />
            <input
              type="number"
              step="0.1"
              value={profile.ratio}
              onChange={(event) => updateProfile(index, 'ratio', event.currentTarget.valueAsNumber || 0)}
            />
            <input
              type="number"
              step="0.1"
              value={profile.compressionCpuCost}
              onChange={(event) => updateProfile(index, 'compressionCpuCost', event.currentTarget.valueAsNumber || 0)}
            />
            <input
              type="number"
              step="0.01"
              value={profile.decompressionCpuCost}
              onChange={(event) => updateProfile(index, 'decompressionCpuCost', event.currentTarget.valueAsNumber || 0)}
            />
            <input
              type="number"
              value={profile.decompressionLatencyMs}
              onChange={(event) => updateProfile(index, 'decompressionLatencyMs', event.currentTarget.valueAsNumber || 0)}
            />
            <input
              type="number"
              value={profile.complexity}
              onChange={(event) => updateProfile(index, 'complexity', event.currentTarget.valueAsNumber || 0)}
            />
            <button className="icon-button danger" type="button" onClick={() => removeProfile(index)} aria-label="Remove compression profile">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

import { Plus, Trash2 } from 'lucide-react';
import type { RegionRequest } from '../types/api';

interface RegionEditorProps {
  regions: RegionRequest[];
  onChange: (regions: RegionRequest[]) => void;
}

export function RegionEditor({ regions, onChange }: RegionEditorProps) {
  const updateRegion = <K extends keyof RegionRequest>(index: number, field: K, value: RegionRequest[K]) => {
    onChange(regions.map((region, itemIndex) => (itemIndex === index ? { ...region, [field]: value } : region)));
  };

  const addRegion = () => {
    const nextNumber = regions.length + 1;
    onChange([
      ...regions,
      {
        code: `R${nextNumber}`,
        name: `Region ${nextNumber}`,
        capacityGb: 1000,
        storageCostPerGb: 0.03,
        cpuCostUnit: 1,
        availability: 0.99,
      },
    ]);
  };

  const removeRegion = (index: number) => {
    onChange(regions.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <section className="editor-section">
      <div className="section-header">
        <h2>Regions</h2>
        <button className="icon-text-button" type="button" onClick={addRegion}>
          <Plus size={16} />
          Add
        </button>
      </div>
      <div className="data-table region-table">
        <div className="table-head">Code</div>
        <div className="table-head">Name</div>
        <div className="table-head">Capacity GB</div>
        <div className="table-head">Storage cost</div>
        <div className="table-head">CPU unit</div>
        <div className="table-head">Availability</div>
        <div className="table-head table-action"> </div>
        {regions.map((region, index) => (
          <div className="table-row" key={`${region.code}-${index}`}>
            <input value={region.code} onChange={(event) => updateRegion(index, 'code', event.currentTarget.value)} />
            <input value={region.name} onChange={(event) => updateRegion(index, 'name', event.currentTarget.value)} />
            <input
              type="number"
              value={region.capacityGb}
              onChange={(event) => updateRegion(index, 'capacityGb', event.currentTarget.valueAsNumber || 0)}
            />
            <input
              type="number"
              step="0.001"
              value={region.storageCostPerGb}
              onChange={(event) => updateRegion(index, 'storageCostPerGb', event.currentTarget.valueAsNumber || 0)}
            />
            <input
              type="number"
              step="0.1"
              value={region.cpuCostUnit}
              onChange={(event) => updateRegion(index, 'cpuCostUnit', event.currentTarget.valueAsNumber || 0)}
            />
            <input
              type="number"
              step="0.001"
              value={region.availability}
              onChange={(event) => updateRegion(index, 'availability', event.currentTarget.valueAsNumber || 0)}
            />
            <button className="icon-button danger" type="button" onClick={() => removeRegion(index)} aria-label="Remove region">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

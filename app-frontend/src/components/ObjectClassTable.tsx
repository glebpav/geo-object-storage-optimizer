import { Plus, Trash2 } from 'lucide-react';
import type { DataType, ObjectClassProfileRequest, RegionRequest } from '../types/api';
import { LoadProfileEditor } from './LoadProfileEditor';

interface ObjectClassTableProps {
  objectClasses: ObjectClassProfileRequest[];
  regions: RegionRequest[];
  onChange: (objectClasses: ObjectClassProfileRequest[]) => void;
}

const dataTypes: DataType[] = ['MEDIA', 'LOG', 'DOCUMENT', 'OTHER'];

export function ObjectClassTable({ objectClasses, regions, onChange }: ObjectClassTableProps) {
  const updateObjectClass = <K extends keyof ObjectClassProfileRequest>(
    index: number,
    field: K,
    value: ObjectClassProfileRequest[K],
  ) => {
    onChange(objectClasses.map((objectClass, itemIndex) => (itemIndex === index ? { ...objectClass, [field]: value } : objectClass)));
  };

  const addObjectClass = () => {
    const nextNumber = objectClasses.length + 1;
    onChange([
      ...objectClasses,
      {
        name: `OBJECT_${nextNumber}`,
        dataType: 'OTHER',
        sizeGb: 1,
        compressibility: 1.5,
        minReplicas: 1,
        maxReplicas: Math.max(1, regions.length),
        writeRate: 1,
        latencySlaMs: 200,
        availabilityRequirement: 0.99,
        loadProfiles: regions.map((region) => ({ regionCode: region.code, readRate: 0 })),
      },
    ]);
  };

  const removeObjectClass = (index: number) => {
    onChange(objectClasses.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <section className="editor-section">
      <div className="section-header">
        <h2>Object classes and load</h2>
        <button className="icon-text-button" type="button" onClick={addObjectClass}>
          <Plus size={16} />
          Add
        </button>
      </div>
      <div className="object-list">
        {objectClasses.map((objectClass, index) => (
          <article className="object-item" key={`${objectClass.name}-${index}`}>
            <div className="object-header">
              <input
                className="object-name"
                value={objectClass.name}
                onChange={(event) => updateObjectClass(index, 'name', event.currentTarget.value)}
              />
              <select
                value={objectClass.dataType}
                onChange={(event) => updateObjectClass(index, 'dataType', event.currentTarget.value as DataType)}
              >
                {dataTypes.map((dataType) => (
                  <option key={dataType} value={dataType}>
                    {dataType}
                  </option>
                ))}
              </select>
              <button className="icon-button danger" type="button" onClick={() => removeObjectClass(index)} aria-label="Remove object class">
                <Trash2 size={16} />
              </button>
            </div>
            <div className="form-grid dense">
              <label>
                <span>Size GB</span>
                <input
                  type="number"
                  value={objectClass.sizeGb}
                  onChange={(event) => updateObjectClass(index, 'sizeGb', event.currentTarget.valueAsNumber || 0)}
                />
              </label>
              <label>
                <span>Compressibility</span>
                <input
                  type="number"
                  step="0.1"
                  value={objectClass.compressibility}
                  onChange={(event) => updateObjectClass(index, 'compressibility', event.currentTarget.valueAsNumber || 0)}
                />
              </label>
              <label>
                <span>Min replicas</span>
                <input
                  type="number"
                  value={objectClass.minReplicas}
                  onChange={(event) => updateObjectClass(index, 'minReplicas', event.currentTarget.valueAsNumber || 0)}
                />
              </label>
              <label>
                <span>Max replicas</span>
                <input
                  type="number"
                  value={objectClass.maxReplicas}
                  onChange={(event) => updateObjectClass(index, 'maxReplicas', event.currentTarget.valueAsNumber || 0)}
                />
              </label>
              <label>
                <span>Write rate</span>
                <input
                  type="number"
                  value={objectClass.writeRate}
                  onChange={(event) => updateObjectClass(index, 'writeRate', event.currentTarget.valueAsNumber || 0)}
                />
              </label>
              <label>
                <span>Latency SLA ms</span>
                <input
                  type="number"
                  value={objectClass.latencySlaMs}
                  onChange={(event) => updateObjectClass(index, 'latencySlaMs', event.currentTarget.valueAsNumber || 0)}
                />
              </label>
              <label>
                <span>Availability req.</span>
                <input
                  type="number"
                  step="0.001"
                  value={objectClass.availabilityRequirement}
                  onChange={(event) =>
                    updateObjectClass(index, 'availabilityRequirement', event.currentTarget.valueAsNumber || 0)
                  }
                />
              </label>
            </div>
            <LoadProfileEditor
              regions={regions}
              loadProfiles={objectClass.loadProfiles}
              onChange={(loadProfiles) => updateObjectClass(index, 'loadProfiles', loadProfiles)}
            />
          </article>
        ))}
      </div>
    </section>
  );
}

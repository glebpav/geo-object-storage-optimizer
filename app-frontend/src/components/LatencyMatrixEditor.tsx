import type { NetworkLinkRequest, RegionRequest } from '../types/api';

interface LatencyMatrixEditorProps {
  regions: RegionRequest[];
  networkLinks: NetworkLinkRequest[];
  onChange: (networkLinks: NetworkLinkRequest[]) => void;
}

export function LatencyMatrixEditor({ regions, networkLinks, onChange }: LatencyMatrixEditorProps) {
  const findLink = (sourceRegion: string, targetRegion: string) =>
    networkLinks.find((link) => link.sourceRegion === sourceRegion && link.targetRegion === targetRegion);

  const updateLink = (
    sourceRegion: string,
    targetRegion: string,
    patch: Partial<Pick<NetworkLinkRequest, 'latencyMs' | 'transferCostPerGb'>>,
  ) => {
    const exists = Boolean(findLink(sourceRegion, targetRegion));
    const nextLinks = exists
      ? networkLinks.map((link) =>
          link.sourceRegion === sourceRegion && link.targetRegion === targetRegion ? { ...link, ...patch } : link,
        )
      : [
          ...networkLinks,
          {
            sourceRegion,
            targetRegion,
            latencyMs: sourceRegion === targetRegion ? 0 : patch.latencyMs ?? 0,
            transferCostPerGb: sourceRegion === targetRegion ? 0 : patch.transferCostPerGb ?? 0,
          },
        ];
    onChange(nextLinks);
  };

  return (
    <section className="editor-section">
      <div className="section-header">
        <h2>Network topology</h2>
      </div>
      <div className="matrix-wrap">
        <table className="matrix-table">
          <thead>
            <tr>
              <th>From / To</th>
              {regions.map((region) => (
                <th key={region.code}>{region.code}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {regions.map((source) => (
              <tr key={source.code}>
                <th>{source.code}</th>
                {regions.map((target) => {
                  const link = findLink(source.code, target.code);
                  return (
                    <td key={`${source.code}-${target.code}`}>
                      <label>
                        <span>ms</span>
                        <input
                          type="number"
                          value={link?.latencyMs ?? 0}
                          onChange={(event) =>
                            updateLink(source.code, target.code, { latencyMs: event.currentTarget.valueAsNumber || 0 })
                          }
                        />
                      </label>
                      <label>
                        <span>cost</span>
                        <input
                          type="number"
                          step="0.001"
                          value={link?.transferCostPerGb ?? 0}
                          onChange={(event) =>
                            updateLink(source.code, target.code, {
                              transferCostPerGb: event.currentTarget.valueAsNumber || 0,
                            })
                          }
                        />
                      </label>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

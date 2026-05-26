import type { NetworkLinkRequest, RegionRequest } from '../types/api';

interface LatencyHeatmapProps {
  regions: RegionRequest[];
  networkLinks: NetworkLinkRequest[];
}

export function LatencyHeatmap({ regions, networkLinks }: LatencyHeatmapProps) {
  const maxLatency = Math.max(1, ...networkLinks.map((link) => link.latencyMs));
  const findLatency = (source: string, target: string) =>
    networkLinks.find((link) => link.sourceRegion === source && link.targetRegion === target)?.latencyMs ?? 0;

  return (
    <section className="result-section">
      <div className="section-header">
        <h2>Latency heatmap</h2>
      </div>
      <div className="heatmap-grid" style={{ gridTemplateColumns: `96px repeat(${regions.length}, minmax(72px, 1fr))` }}>
        <div className="heatmap-head"> </div>
        {regions.map((region) => (
          <div className="heatmap-head" key={region.code}>
            {region.code}
          </div>
        ))}
        {regions.map((source) => (
          <Row key={source.code} source={source.code} regions={regions} maxLatency={maxLatency} findLatency={findLatency} />
        ))}
      </div>
    </section>
  );
}

interface RowProps {
  source: string;
  regions: RegionRequest[];
  maxLatency: number;
  findLatency: (source: string, target: string) => number;
}

function Row({ source, regions, maxLatency, findLatency }: RowProps) {
  return (
    <>
      <div className="heatmap-head row-head">{source}</div>
      {regions.map((target) => {
        const latency = findLatency(source, target.code);
        const intensity = latency / maxLatency;
        const color = `rgba(213, 137, 54, ${0.12 + intensity * 0.72})`;
        return (
          <div className="heatmap-cell" key={`${source}-${target.code}`} style={{ background: color }}>
            {latency}
          </div>
        );
      })}
    </>
  );
}

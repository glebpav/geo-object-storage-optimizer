import { Download } from 'lucide-react';

interface ExportJsonButtonProps {
  fileName: string;
  data: unknown;
}

export function ExportJsonButton({ fileName, data }: ExportJsonButtonProps) {
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button className="icon-text-button primary" type="button" onClick={exportJson}>
      <Download size={16} />
      Export JSON
    </button>
  );
}

import type { ExportState } from "../hooks/useZoomLoop";

interface ExportPanelProps {
  exportState: ExportState;
  onExport: () => void;
}

export default function ExportPanel({ exportState, onExport }: ExportPanelProps) {
  const recording = exportState.status === "recording";
  return (
    <div className="rounded-md border border-amber-900/50 bg-[#1a1410] p-3 shadow-inner">
      <h3 className="mb-2 font-mono text-[11px] uppercase tracking-widest text-amber-200/70">Render &amp; Download</h3>
      <p className="mb-3 text-[11px] leading-snug text-amber-200/45">
        Captures the live canvas + synthesized score for exactly one 20s loop via
        <code className="mx-1 rounded bg-black/40 px-1 py-0.5 text-amber-200/70">MediaRecorder</code>
        and downloads it. Format depends on your browser (MP4 where supported, otherwise WebM).
      </p>
      <button
        onClick={onExport}
        disabled={recording}
        className="w-full rounded border border-amber-500/60 bg-amber-500/10 px-3 py-2 text-[12px] font-semibold uppercase tracking-wider text-amber-200 transition-colors hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {recording ? `Recording… ${Math.round(exportState.progress * 100)}%` : "Record one loop"}
      </button>

      {recording && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/40">
          <div
            className="h-full bg-amber-400 transition-[width] duration-100"
            style={{ width: `${exportState.progress * 100}%` }}
          />
        </div>
      )}

      {exportState.status === "done" && (
        <div className="mt-3 rounded border border-emerald-700/50 bg-emerald-900/15 p-2 text-[11px] text-emerald-200">
          <p className="mb-1.5">
            Ready — {exportState.sizeMB.toFixed(1)} MB ({exportState.mime.split(";")[0]})
          </p>
          <a
            href={exportState.url}
            download={`infinite-zoom-loop.${exportState.mime.includes("mp4") ? "mp4" : "webm"}`}
            className="inline-block rounded bg-emerald-600/80 px-3 py-1.5 font-semibold uppercase tracking-wider text-white hover:bg-emerald-600"
          >
            Download file
          </a>
        </div>
      )}

      {exportState.status === "error" && (
        <p className="mt-2 text-[11px] text-red-300">Export failed: {exportState.message}</p>
      )}
    </div>
  );
}

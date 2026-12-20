import { LoaderCircle } from "lucide-react"

export function ProcessingOverlay({ modelLabel }) {
  return (
    <div
      aria-live="polite"
      className="absolute inset-0 z-10 flex items-center justify-center bg-darkroom-main/80 p-6"
      role="status"
    >
      <div className="flex flex-col items-center rounded-2xl border border-darkroom-border bg-darkroom-secondary px-7 py-6 text-center">
        <LoaderCircle
          aria-hidden="true"
          className="animate-spin text-darkroom-amber motion-reduce:animate-none"
          size={18}
          strokeWidth={1.5}
        />
        <p className="mt-4 text-sm font-medium">Enhancing image</p>
        {modelLabel && (
          <p className="mt-1 font-mono text-xs text-darkroom-muted">
            MAXIM-S2 · {modelLabel}
          </p>
        )}
      </div>
    </div>
  )
}

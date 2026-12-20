import { LoaderCircle, SlidersHorizontal } from "lucide-react"

import { Button } from "@/components/ui/button"

function formatDuration(durationMs) {
  if (durationMs < 1000) {
    return `${Math.round(durationMs)} ms`
  }

  return `${(durationMs / 1000).toFixed(1)} s`
}

export function EnhancementPanel({
  backendStatus,
  durationMs,
  hasImage,
  onEnhance,
  onRetry,
  status,
}) {
  const isProcessing = status === "processing"
  const isFailed = status === "failed"
  const isCompleted = status === "completed"
  const backendReady = backendStatus === "connected"

  return (
    <section className="rounded-2xl border border-darkroom-border bg-darkroom-secondary p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-darkroom-text">
          Enhancement
        </h2>
        <span className="font-mono text-xs text-darkroom-muted">MAXIM-S2</span>
      </div>

      {isProcessing ? (
        <Button className="w-full" disabled size="lg" type="button">
          <LoaderCircle
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
            size={16}
            strokeWidth={1.5}
          />
          Enhancing image
        </Button>
      ) : isFailed ? (
        <Button
          className="w-full"
          disabled={backendStatus === "checking"}
          onClick={onRetry}
          size="lg"
          type="button"
        >
          <SlidersHorizontal aria-hidden="true" size={16} strokeWidth={1.5} />
          Retry enhancement
        </Button>
      ) : isCompleted ? (
        <div
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-darkroom-success/30 bg-darkroom-success/10 px-4 py-3"
        >
          <span className="text-sm font-medium text-darkroom-success">
            Enhancement complete
          </span>
          <span className="font-mono text-xs tabular-nums text-darkroom-muted">
            {formatDuration(durationMs)}
          </span>
        </div>
      ) : (
        <Button
          className="w-full"
          disabled={!hasImage || backendStatus === "checking"}
          onClick={onEnhance}
          size="lg"
          type="button"
        >
          <SlidersHorizontal aria-hidden="true" size={16} strokeWidth={1.5} />
          {backendReady ? "Enhance image" : "Check connection & enhance"}
        </Button>
      )}
    </section>
  )
}

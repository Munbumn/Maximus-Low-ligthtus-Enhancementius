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
  completedModels = [],
  durationMs,
  hasImage,
  modelVersion,
  models = [],
  onEnhance,
  onModelChange,
  onRetry,
  status,
}) {
  const isProcessing = status === "processing"
  const isFailed = status === "failed"
  const isCompleted = status === "completed"
  const backendReady = backendStatus === "connected"
  const activeModel =
    models.find((item) => item.id === modelVersion) || models[0]
  const activeModelLabel = activeModel?.label || "Pretrained"

  return (
    <section className="rounded-2xl border border-darkroom-border bg-darkroom-secondary p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-darkroom-text">
          Enhancement
        </h2>
        <span className="font-mono text-xs text-darkroom-muted">MAXIM-S2</span>
      </div>

      {models.length > 0 && (
        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs text-darkroom-muted" id="model-version-label">
              Model version
            </span>
            <span className="font-mono text-[11px] text-darkroom-muted">
              {activeModelLabel}
            </span>
          </div>

          <div
            aria-labelledby="model-version-label"
            className="grid grid-cols-2 gap-1 rounded-xl border border-darkroom-border bg-darkroom-canvas p-1"
            role="radiogroup"
          >
            {models.map((option) => {
              const isSelected = option.id === modelVersion
              const isCompletedModel = completedModels.includes(option.id)
              const isUnavailable = option.available === false

              return (
                <button
                  aria-checked={isSelected}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-darkroom-amber disabled:pointer-events-none disabled:opacity-50 ${
                    isSelected
                      ? "bg-darkroom-surface text-darkroom-amber ring-1 ring-darkroom-amber/40"
                      : "text-darkroom-muted hover:text-darkroom-text"
                  }`}
                  disabled={isProcessing || isUnavailable}
                  key={option.id}
                  onClick={() => onModelChange?.(option.id)}
                  role="radio"
                  title={
                    isUnavailable
                      ? `${option.label} model is unavailable on the backend`
                      : undefined
                  }
                  type="button"
                >
                  <span>{option.label}</span>
                  {isCompletedModel && (
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-darkroom-success"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {isProcessing ? (
        <Button className="w-full" disabled size="lg" type="button">
          <LoaderCircle
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
            size={16}
            strokeWidth={1.5}
          />
          Enhancing ({activeModelLabel})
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

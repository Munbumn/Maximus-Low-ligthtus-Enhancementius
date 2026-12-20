import { useCallback, useEffect, useState } from "react"
import { Aperture, RotateCcw } from "lucide-react"

import { InlineError } from "@/components/common/InlineError"
import { ImageCanvas } from "@/components/image/ImageCanvas"
import { EnhancementPanel } from "@/components/panel/EnhancementPanel"
import { ImageInformation } from "@/components/panel/ImageInformation"
import { ResultActions } from "@/components/panel/ResultActions"
import { Button } from "@/components/ui/button"
import { useImageEnhancement } from "@/hooks/useImageEnhancement"
import { useImageSelection } from "@/hooks/useImageSelection"
import {
  DEFAULT_MODEL_VERSION,
  MODEL_VERSIONS,
  checkBackendHealth,
} from "@/services/maximApi"
import { isSupportedImage } from "@/utils/imageUtils"

const statusLabels = {
  empty: "Awaiting image",
  ready: "Image ready",
  processing: "Enhancing",
  completed: "Enhancement complete",
  failed: "Needs attention",
}

const statusColors = {
  empty: "bg-darkroom-amber",
  ready: "bg-darkroom-success",
  processing: "bg-darkroom-amber",
  completed: "bg-darkroom-success",
  failed: "bg-darkroom-error",
}

function App() {
  const {
    clearError: clearSelectionError,
    clearSelection,
    error: selectionError,
    image,
    selectFile,
    status: selectionStatus,
  } = useImageSelection()
  const [backendStatus, setBackendStatus] = useState("checking")
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL_VERSION)
  const [availableModels, setAvailableModels] = useState(MODEL_VERSIONS)
  const markBackendUnavailable = useCallback(() => {
    setBackendStatus("unavailable")
  }, [])
  const enhancement = useImageEnhancement(
    image,
    selectedModel,
    markBackendUnavailable,
  )

  const syncModelsFromHealth = useCallback((health) => {
    if (Array.isArray(health?.models) && health.models.length > 0) {
      setAvailableModels(health.models)
    }
  }, [])

  useEffect(() => {
    let isCurrent = true

    checkBackendHealth()
      .then((health) => {
        if (isCurrent) {
          syncModelsFromHealth(health)
          setBackendStatus("connected")
        }
      })
      .catch((healthError) => {
        console.warn("MAXIM-S2 backend health check failed.", healthError)
        if (isCurrent) {
          setBackendStatus("unavailable")
        }
      })

    return () => {
      isCurrent = false
    }
  }, [syncModelsFromHealth])

  const status =
    enhancement.status === "empty" && selectionStatus === "failed"
      ? "failed"
      : enhancement.status
  const error = enhancement.error || selectionError
  const displayedBackendStatus =
    enhancement.errorKind === "network" ? "unavailable" : backendStatus

  const dismissError = () => {
    clearSelectionError()
    enhancement.clearError()
  }

  const runWithBackendCheck = async (request) => {
    if (
      backendStatus !== "connected" ||
      enhancement.errorKind === "network"
    ) {
      setBackendStatus("checking")
      try {
        const health = await checkBackendHealth()
        syncModelsFromHealth(health)
        setBackendStatus("connected")
        await request()
      } catch (healthError) {
        console.warn("MAXIM-S2 backend health check failed.", healthError)
        setBackendStatus("unavailable")
      }
      return
    }

    await request()
  }

  const startEnhancement = () => runWithBackendCheck(enhancement.enhance)
  const retryEnhancement = () => runWithBackendCheck(enhancement.retry)

  const activeModel =
    availableModels.find((item) => item.id === selectedModel) ||
    availableModels[0]
  const activeModelLabel = activeModel?.label || "Pretrained"

  const handleSelectFile = (file) => {
    if (!file) {
      return
    }

    if (
      enhancement.hasAnyEnhancedResult &&
      isSupportedImage(file) &&
      !window.confirm(
        "Replace the original image and discard its enhanced result?",
      )
    ) {
      return
    }

    selectFile(file)
  }

  const resetWorkspace = () => {
    if (
      enhancement.hasAnyEnhancedResult &&
      !window.confirm(
        "Discard the current enhanced result and reset the workspace?",
      )
    ) {
      return
    }

    clearSelection()
  }

  return (
    <div className="dark flex min-h-screen flex-col bg-darkroom-main text-darkroom-text">
      <header className="border-b border-darkroom-border bg-darkroom-secondary/60">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Aperture
              aria-hidden="true"
              className="shrink-0 text-darkroom-amber"
              size={18}
              strokeWidth={1.5}
            />
            <span className="truncate text-sm font-medium text-darkroom-text">
              Maximus Low-ligthtus Enhancementius
            </span>
          </div>

          <div className="flex items-center gap-5">
            {image && (
              <Button
                onClick={resetWorkspace}
                size="sm"
                type="button"
                variant="ghost"
              >
                <RotateCcw aria-hidden="true" size={16} strokeWidth={1.5} />
                Reset
              </Button>
            )}

            <div
              aria-live="polite"
              className="inline-flex items-center gap-2 font-mono text-xs text-darkroom-muted"
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${statusColors[status]}`}
              />
              <span>{statusLabels[status]}</span>
            </div>

            <div
              aria-live="polite"
              className="flex items-center gap-2 font-mono text-xs text-darkroom-muted"
              title={
                displayedBackendStatus === "unavailable"
                  ? "Enhancement cannot currently be performed because the backend is unavailable"
                  : undefined
              }
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${
                  displayedBackendStatus === "connected"
                    ? "bg-darkroom-success"
                    : displayedBackendStatus === "unavailable"
                      ? "bg-darkroom-error"
                      : "bg-darkroom-amber"
                }`}
              />
              <span>
                {displayedBackendStatus === "checking"
                  ? "Checking"
                  : displayedBackendStatus === "connected"
                    ? "Connected"
                    : "Unavailable"}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8">

        {displayedBackendStatus === "unavailable" && (
          <p
            className="rounded-xl border border-darkroom-error/30 bg-darkroom-error/10 px-4 py-3 text-sm text-darkroom-text"
            role="status"
          >
            The MAXIM-S2 backend is unavailable. Image enhancement cannot
            currently be performed.
          </p>
        )}

        {error && <InlineError message={error} onDismiss={dismissError} />}

        <div className="grid min-w-0 flex-1 gap-4 md:grid-cols-[minmax(0,1fr)_300px]">
          <ImageCanvas
            enhancedImage={enhancement.enhancedImage}
            image={image}
            modelLabel={activeModelLabel}
            onSelectFile={handleSelectFile}
            status={enhancement.status}
          />

          <aside className="flex min-w-0 flex-col gap-4">
            <ImageInformation image={image} />
            <EnhancementPanel
              backendStatus={displayedBackendStatus}
              completedModels={enhancement.completedModels}
              durationMs={enhancement.processingDurationMs}
              hasImage={Boolean(image)}
              modelVersion={selectedModel}
              models={availableModels}
              onEnhance={startEnhancement}
              onModelChange={setSelectedModel}
              onRetry={retryEnhancement}
              status={enhancement.status}
            />
            <ResultActions
              enhancedBlob={enhancement.enhancedImage?.blob}
              modelVersion={selectedModel}
              originalFilename={image?.file.name}
            />
          </aside>
        </div>
      </main>
    </div>
  )
}

export default App

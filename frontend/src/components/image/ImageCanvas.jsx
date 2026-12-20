import { useState } from "react"
import { Image as ImageIcon } from "lucide-react"

import { ImageComparison } from "@/components/image/ImageComparison"
import { ImageUploader } from "@/components/image/ImageUploader"
import { ProcessingOverlay } from "@/components/image/ProcessingOverlay"

export function ImageCanvas({
  enhancedImage,
  image,
  modelLabel,
  onSelectFile,
  status,
}) {
  const [isDragActive, setIsDragActive] = useState(false)
  const [failedPreviewUrl, setFailedPreviewUrl] = useState("")
  const isProcessing = status === "processing"
  const showComparison =
    status === "completed" &&
    enhancedImage?.blob &&
    enhancedImage?.previewUrl
  const previewFailed = image?.previewUrl === failedPreviewUrl

  const handleDragOver = (event) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "copy"
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragActive(false)
    onSelectFile(event.dataTransfer.files?.[0])
  }

  const handleDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragActive(false)
    }
  }

  return (
    <section
      aria-label="Image canvas and upload area"
      aria-busy={isProcessing}
      className={`relative flex min-h-[360px] min-w-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border bg-darkroom-canvas px-5 py-10 md:h-full md:min-h-[560px] ${
        isDragActive
          ? "border-darkroom-amber ring-2 ring-darkroom-amber/30"
          : "border-darkroom-border"
      }`}
      onDragEnter={(event) => {
        event.preventDefault()
        setIsDragActive(true)
      }}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="absolute left-5 top-5 flex items-center gap-2">
        <ImageIcon
          aria-hidden="true"
          className="text-darkroom-muted"
          size={16}
          strokeWidth={1.5}
        />
        <span className="font-mono text-xs text-darkroom-muted">
          Image canvas
        </span>
      </div>

      {image ? (
        <>
          {showComparison ? (
            <ImageComparison
              enhancedUrl={enhancedImage.previewUrl}
              fileName={image.file.name}
              key={enhancedImage.previewUrl}
              modelLabel={modelLabel}
              originalUrl={image.previewUrl}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center p-8">
              <img
                alt={`Original image: ${image.file.name}`}
                className="h-full w-full object-contain"
                onError={() => setFailedPreviewUrl(image.previewUrl)}
                src={image.previewUrl}
              />
              {previewFailed && (
                <p
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-lg border border-darkroom-error/40 bg-darkroom-main/95 px-3 py-2 text-center text-xs text-darkroom-text"
                  role="alert"
                >
                  This image preview is no longer available. Replace the image
                  and try again.
                </p>
              )}
              {status === "completed" && (
                <p
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-lg border border-darkroom-error/40 bg-darkroom-main/95 px-3 py-2 text-center text-xs text-darkroom-text"
                  role="alert"
                >
                  The enhanced result is unavailable. Retry enhancement to
                  create it again.
                </p>
              )}
            </div>
          )}
          <div className="absolute bottom-4 right-4">
            <ImageUploader hasImage onSelectFile={onSelectFile} />
          </div>
        </>
      ) : (
        <ImageUploader hasImage={false} onSelectFile={onSelectFile} />
      )}

      {isDragActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-xl border-2 border-dashed border-darkroom-amber bg-darkroom-main/70"
        />
      )}
      {isProcessing && <ProcessingOverlay modelLabel={modelLabel} />}
      <span className="sr-only" aria-live="polite">
        {isDragActive ? "Drop an image to select it." : ""}
      </span>
    </section>
  )
}

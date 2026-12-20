import { useState } from "react"
import { Download } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getEnhancedFilename } from "@/utils/imageUtils"

export function ResultActions({
  enhancedBlob,
  modelVersion,
  originalFilename,
}) {
  const [downloadError, setDownloadError] = useState("")
  const canDownload =
    enhancedBlob instanceof Blob && enhancedBlob.type === "image/png"

  const handleDownload = () => {
    if (!canDownload) {
      return
    }

    let downloadUrl
    let link
    try {
      downloadUrl = URL.createObjectURL(enhancedBlob)
      link = document.createElement("a")
      link.href = downloadUrl
      link.download = getEnhancedFilename(
        originalFilename || "image",
        modelVersion,
      )
      link.style.display = "none"
      document.body.appendChild(link)
      link.click()
      setDownloadError("")
    } catch (error) {
      console.error("Could not download the enhanced PNG.", error)
      setDownloadError("The enhanced image could not be downloaded. Please retry.")
    } finally {
      link?.remove()
      if (downloadUrl) {
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
      }
    }
  }

  return (
    <section className="rounded-2xl border border-darkroom-border bg-darkroom-secondary p-5">
      <h2 className="mb-4 text-sm font-medium text-darkroom-text">
        Result actions
      </h2>
      <Button
        className="w-full"
        disabled={!canDownload}
        onClick={handleDownload}
        type="button"
        variant="outline"
      >
        <Download aria-hidden="true" size={16} strokeWidth={1.5} />
        Download enhanced image
      </Button>
      {downloadError && (
        <p className="mt-3 text-xs leading-5 text-darkroom-error" role="alert">
          {downloadError}
        </p>
      )}
    </section>
  )
}

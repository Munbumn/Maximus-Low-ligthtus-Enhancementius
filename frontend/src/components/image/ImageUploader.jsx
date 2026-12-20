import { useId, useRef } from "react"
import { ImagePlus, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ACCEPTED_IMAGE_TYPES } from "@/utils/imageUtils"

export function ImageUploader({ hasImage, onSelectFile }) {
  const inputRef = useRef(null)
  const inputId = useId()

  const openFilePicker = () => {
    inputRef.current?.click()
  }

  const handleFileChange = (event) => {
    const file = event.currentTarget.files?.[0]

    if (file) {
      onSelectFile(file)
    }

    event.currentTarget.value = ""
  }

  return (
    <>
      <input
        accept={ACCEPTED_IMAGE_TYPES}
        aria-label="Choose an image file"
        className="sr-only"
        id={inputId}
        onChange={handleFileChange}
        ref={inputRef}
        type="file"
      />

      {hasImage ? (
        <Button onClick={openFilePicker} type="button" variant="outline">
          <ImagePlus aria-hidden="true" />
          Replace image
        </Button>
      ) : (
        <div className="flex max-w-sm flex-col items-center px-5 text-center">
          <div className="mb-5 flex size-12 items-center justify-center rounded-xl border border-darkroom-border bg-darkroom-secondary text-darkroom-amber">
            <ImagePlus aria-hidden="true" size={18} strokeWidth={1.5} />
          </div>
          <h2 className="text-base font-medium text-darkroom-text sm:text-lg">
            Drop an image or browse
          </h2>
          <Button
            className="mt-5 min-h-10 px-4"
            onClick={openFilePicker}
            type="button"
          >
            <Upload aria-hidden="true" size={16} strokeWidth={1.5} />
            Browse image
          </Button>
          <p className="mt-3 font-mono text-xs text-darkroom-muted">
            PNG · JPG · JPEG · WEBP
          </p>
        </div>
      )}
    </>
  )
}

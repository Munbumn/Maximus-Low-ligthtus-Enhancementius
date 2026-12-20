import { useCallback, useEffect, useRef, useState } from "react"

import {
  getImageDimensions,
  isSupportedImage,
} from "@/utils/imageUtils"

export function useImageSelection() {
  const [image, setImage] = useState(null)
  const [error, setError] = useState("")
  const selectionVersionRef = useRef(0)
  const selectedImageRef = useRef(null)
  const objectUrlsRef = useRef(new Set())

  const revokeObjectUrl = useCallback((url) => {
    if (!url || !objectUrlsRef.current.has(url)) {
      return
    }

    URL.revokeObjectURL(url)
    objectUrlsRef.current.delete(url)
  }, [])

  useEffect(() => {
    const objectUrls = objectUrlsRef.current

    return () => {
      selectionVersionRef.current += 1
      objectUrls.forEach((url) => URL.revokeObjectURL(url))
      objectUrls.clear()
    }
  }, [])

  const selectFile = useCallback(
    async (file) => {
      if (!file) {
        return
      }

      const selectionVersion = ++selectionVersionRef.current

      if (!isSupportedImage(file)) {
        setError("Choose a PNG, JPG, JPEG, or WEBP image.")
        return
      }

      let previewUrl

      try {
        previewUrl = URL.createObjectURL(file)
        objectUrlsRef.current.add(previewUrl)
        const dimensions = await getImageDimensions(previewUrl)

        if (selectionVersion !== selectionVersionRef.current) {
          revokeObjectUrl(previewUrl)
          return
        }

        const nextImage = { file, previewUrl, ...dimensions }
        const previousImage = selectedImageRef.current
        selectedImageRef.current = nextImage
        setImage(nextImage)
        setError("")
        revokeObjectUrl(previousImage?.previewUrl)
      } catch (imageError) {
        revokeObjectUrl(previewUrl)

        if (selectionVersion !== selectionVersionRef.current) {
          return
        }

        console.warn("The selected image could not be decoded.", imageError)
        setError("This file could not be read as an image. Try another file.")
      }
    },
    [revokeObjectUrl],
  )

  const clearSelection = useCallback(() => {
    selectionVersionRef.current += 1
    const previousImage = selectedImageRef.current
    selectedImageRef.current = null
    setImage(null)
    setError("")
    revokeObjectUrl(previousImage?.previewUrl)
  }, [revokeObjectUrl])

  const clearError = useCallback(() => {
    setError("")
  }, [])

  const status = image ? "ready" : error ? "failed" : "empty"

  return {
    clearError,
    clearSelection,
    error,
    image,
    selectFile,
    status,
  }
}

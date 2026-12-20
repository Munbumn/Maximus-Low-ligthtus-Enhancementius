import { useCallback, useEffect, useRef, useState } from "react"

import { MaximApiError, requestEnhancement } from "@/services/maximApi"
import { getImageDimensions } from "@/utils/imageUtils"

function getEnhancementError(error) {
  if (error instanceof MaximApiError) {
    if (error.kind === "network") {
      return "The enhancement service cannot be reached. Check the backend and retry."
    }

    if (error.kind === "configuration") {
      return "The API URL is not configured. Check VITE_API_BASE_URL and restart Vite."
    }

    if (error.kind === "invalid-response") {
      return "The server returned an unreadable image. Your original is still available; retry when ready."
    }

    if (error.status === 400 || error.status === 415) {
      return "The backend could not process this image. Choose a valid PNG, JPG, JPEG, or WEBP file."
    }

    if (error.status >= 500) {
      return "MAXIM-S2 could not enhance this image. Your original is still available; you can retry."
    }
  }

  return "Image enhancement failed. Your original is still available; you can retry."
}

export function useImageEnhancement(image, onNetworkError) {
  const [operation, setOperation] = useState({
    sourceImage: null,
    status: "empty",
    error: "",
    errorKind: "",
    enhancedImage: null,
    processingDurationMs: null,
  })
  const requestInFlightRef = useRef(false)
  const requestVersionRef = useRef(0)
  const activeControllerRef = useRef(null)
  const enhancedUrlRef = useRef(null)

  const releaseEnhancedUrl = useCallback(() => {
    if (enhancedUrlRef.current) {
      URL.revokeObjectURL(enhancedUrlRef.current)
      enhancedUrlRef.current = null
    }
  }, [])

  useEffect(() => {
    requestVersionRef.current += 1
    requestInFlightRef.current = false
    activeControllerRef.current?.abort()
    activeControllerRef.current = null
    releaseEnhancedUrl()
  }, [image, releaseEnhancedUrl])

  useEffect(() => {
    return () => {
      requestVersionRef.current += 1
      activeControllerRef.current?.abort()
      releaseEnhancedUrl()
    }
  }, [releaseEnhancedUrl])

  const enhance = useCallback(async () => {
    if (!image || requestInFlightRef.current) {
      return
    }

    requestInFlightRef.current = true
    const requestVersion = ++requestVersionRef.current
    const controller = new AbortController()
    activeControllerRef.current = controller
    const startedAt = performance.now()
    setOperation({
      sourceImage: image,
      status: "processing",
      error: "",
      errorKind: "",
      enhancedImage: null,
      processingDurationMs: null,
    })

    try {
      const blob = await requestEnhancement(image.file, {
        signal: controller.signal,
      })
      const previewUrl = URL.createObjectURL(blob)

      try {
        const dimensions = await getImageDimensions(previewUrl)
        if (requestVersion !== requestVersionRef.current) {
          URL.revokeObjectURL(previewUrl)
          return
        }

        releaseEnhancedUrl()
        enhancedUrlRef.current = previewUrl
        setOperation({
          sourceImage: image,
          status: "completed",
          error: "",
          errorKind: "",
          enhancedImage: {
            blob,
            previewUrl,
            ...dimensions,
          },
          processingDurationMs: performance.now() - startedAt,
        })
      } catch {
        URL.revokeObjectURL(previewUrl)
        throw new MaximApiError(
          "The backend returned an unreadable image.",
          "invalid-response",
        )
      }
    } catch (enhancementError) {
      if (
        enhancementError.name === "AbortError" ||
        requestVersion !== requestVersionRef.current
      ) {
        return
      }

      console.error("MAXIM-S2 enhancement request failed.", enhancementError)
      if (enhancementError.kind === "network") {
        onNetworkError?.()
      }
      setOperation({
        sourceImage: image,
        status: "failed",
        error: getEnhancementError(enhancementError),
        errorKind: enhancementError.kind || "unknown",
        enhancedImage: null,
        processingDurationMs: null,
      })
    } finally {
      if (requestVersion === requestVersionRef.current) {
        requestInFlightRef.current = false
        activeControllerRef.current = null
      }
    }
  }, [image, onNetworkError, releaseEnhancedUrl])

  const clearError = useCallback(() => {
    setOperation((currentOperation) => {
      if (currentOperation.sourceImage !== image) {
        return currentOperation
      }

      return { ...currentOperation, error: "" }
    })
  }, [image])

  const belongsToCurrentImage = operation.sourceImage === image

  return {
    clearError,
    enhance,
    enhancedImage: belongsToCurrentImage
      ? operation.enhancedImage
      : null,
    error: belongsToCurrentImage ? operation.error : "",
    errorKind: belongsToCurrentImage ? operation.errorKind : "",
    processingDurationMs: belongsToCurrentImage
      ? operation.processingDurationMs
      : null,
    retry: enhance,
    status: belongsToCurrentImage
      ? operation.status
      : image
        ? "ready"
        : "empty",
  }
}

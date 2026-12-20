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

export function useImageEnhancement(image, modelVersion, onNetworkError) {
  const [operation, setOperation] = useState({
    sourceImage: null,
    processingModel: null,
    resultsByModel: {},
    errorsByModel: {},
  })
  const requestInFlightRef = useRef(false)
  const requestVersionRef = useRef(0)
  const activeControllerRef = useRef(null)
  const enhancedUrlsRef = useRef(new Map())

  const releaseAllEnhancedUrls = useCallback(() => {
    enhancedUrlsRef.current.forEach((url) => URL.revokeObjectURL(url))
    enhancedUrlsRef.current.clear()
  }, [])

  const replaceEnhancedUrl = useCallback((version, nextUrl) => {
    const previousUrl = enhancedUrlsRef.current.get(version)
    if (previousUrl) {
      URL.revokeObjectURL(previousUrl)
    }
    enhancedUrlsRef.current.set(version, nextUrl)
  }, [])

  useEffect(() => {
    requestVersionRef.current += 1
    requestInFlightRef.current = false
    activeControllerRef.current?.abort()
    activeControllerRef.current = null
    releaseAllEnhancedUrls()
  }, [image, releaseAllEnhancedUrls])

  useEffect(() => {
    return () => {
      requestVersionRef.current += 1
      activeControllerRef.current?.abort()
      releaseAllEnhancedUrls()
    }
  }, [releaseAllEnhancedUrls])

  const enhance = useCallback(async () => {
    if (!image || requestInFlightRef.current) {
      return
    }

    const targetModel = modelVersion
    requestInFlightRef.current = true
    const requestVersion = ++requestVersionRef.current
    const controller = new AbortController()
    activeControllerRef.current = controller
    const startedAt = performance.now()
    setOperation((currentOperation) => {
      const sameImage = currentOperation.sourceImage === image
      const nextErrors = sameImage ? { ...currentOperation.errorsByModel } : {}
      delete nextErrors[targetModel]

      return {
        sourceImage: image,
        processingModel: targetModel,
        resultsByModel: sameImage ? currentOperation.resultsByModel : {},
        errorsByModel: nextErrors,
      }
    })

    try {
      const blob = await requestEnhancement(image.file, {
        modelVersion: targetModel,
        signal: controller.signal,
      })
      const previewUrl = URL.createObjectURL(blob)

      try {
        const dimensions = await getImageDimensions(previewUrl)
        if (requestVersion !== requestVersionRef.current) {
          URL.revokeObjectURL(previewUrl)
          return
        }

        replaceEnhancedUrl(targetModel, previewUrl)
        const durationMs = performance.now() - startedAt
        setOperation((currentOperation) => {
          const sameImage = currentOperation.sourceImage === image
          const nextErrors = sameImage
            ? { ...currentOperation.errorsByModel }
            : {}
          delete nextErrors[targetModel]

          return {
            sourceImage: image,
            processingModel: null,
            resultsByModel: {
              ...(sameImage ? currentOperation.resultsByModel : {}),
              [targetModel]: {
                enhancedImage: {
                  blob,
                  previewUrl,
                  ...dimensions,
                },
                processingDurationMs: durationMs,
              },
            },
            errorsByModel: nextErrors,
          }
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
      setOperation((currentOperation) => {
        const sameImage = currentOperation.sourceImage === image
        return {
          sourceImage: image,
          processingModel: null,
          resultsByModel: sameImage ? currentOperation.resultsByModel : {},
          errorsByModel: {
            ...(sameImage ? currentOperation.errorsByModel : {}),
            [targetModel]: {
              message: getEnhancementError(enhancementError),
              kind: enhancementError.kind || "unknown",
            },
          },
        }
      })
    } finally {
      if (requestVersion === requestVersionRef.current) {
        requestInFlightRef.current = false
        activeControllerRef.current = null
      }
    }
  }, [image, modelVersion, onNetworkError, replaceEnhancedUrl])

  const clearError = useCallback(() => {
    setOperation((currentOperation) => {
      if (
        currentOperation.sourceImage !== image ||
        !currentOperation.errorsByModel[modelVersion]
      ) {
        return currentOperation
      }

      const nextErrors = { ...currentOperation.errorsByModel }
      delete nextErrors[modelVersion]
      return { ...currentOperation, errorsByModel: nextErrors }
    })
  }, [image, modelVersion])

  const belongsToCurrentImage = operation.sourceImage === image
  const isProcessing =
    belongsToCurrentImage && operation.processingModel !== null
  const currentResult = belongsToCurrentImage
    ? operation.resultsByModel[modelVersion] || null
    : null
  const currentError = belongsToCurrentImage
    ? operation.errorsByModel[modelVersion] || null
    : null
  const completedModels = belongsToCurrentImage
    ? Object.keys(operation.resultsByModel)
    : []

  const status = !image
    ? "empty"
    : isProcessing
      ? "processing"
      : currentError
        ? "failed"
        : currentResult
          ? "completed"
          : "ready"

  return {
    clearError,
    completedModels,
    enhance,
    enhancedImage: currentResult ? currentResult.enhancedImage : null,
    error: currentError ? currentError.message : "",
    errorKind: currentError ? currentError.kind : "",
    hasAnyEnhancedResult: completedModels.length > 0,
    processingDurationMs: currentResult
      ? currentResult.processingDurationMs
      : null,
    retry: enhance,
    status,
  }
}

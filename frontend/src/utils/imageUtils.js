const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
])

const SUPPORTED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"])

export const ACCEPTED_IMAGE_TYPES =
  "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"

export function isSupportedImage(file) {
  const extension = file.name.includes(".")
    ? file.name.split(".").pop()?.toLowerCase()
    : ""
  const hasSupportedExtension = SUPPORTED_EXTENSIONS.has(extension)
  const mimeType = file.type.toLowerCase()

  if (!mimeType || mimeType === "application/octet-stream") {
    return hasSupportedExtension
  }

  return (
    SUPPORTED_MIME_TYPES.has(mimeType) &&
    (!extension || hasSupportedExtension)
  )
}

export function getImageDimensions(source) {
  return new Promise((resolve, reject) => {
    const image = new Image()

    image.onload = () => {
      resolve({
        width: image.naturalWidth,
        height: image.naturalHeight,
      })
    }
    image.onerror = () => {
      reject(new Error("The browser could not decode this image."))
    }
    image.src = source
  })
}

export function formatFileSize(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`
  }

  const units = ["KB", "MB", "GB"]
  let size = bytes / 1024
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex += 1
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`
}

export function getEnhancedFilename(originalFilename, modelVersion) {
  const filename = originalFilename.split(/[\\/]/).pop() || "image"
  const extensionIndex = filename.lastIndexOf(".")
  const baseName =
    extensionIndex > 0 ? filename.slice(0, extensionIndex) : filename
  const modelSuffix = modelVersion ? `_${modelVersion}` : ""

  return `${baseName || "image"}${modelSuffix}_enhanced.png`
}

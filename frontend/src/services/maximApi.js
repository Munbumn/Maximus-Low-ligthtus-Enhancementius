const RAW_API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim()
const API_BASE_URL =
  RAW_API_BASE_URL === "/"
    ? ""
    : RAW_API_BASE_URL?.replace(/\/+$/, "") ?? ""

export const DEFAULT_MODEL_VERSION = "pretrained"

export const MODEL_VERSIONS = [
  {
    id: "pretrained",
    label: "Pretrained",
    name: "MAXIM-S2 Pretrained",
    available: true,
  },
  {
    id: "finetuned",
    label: "Fine-tuned",
    name: "MAXIM-S2 Fine-tuned",
    available: true,
  },
]

export class MaximApiError extends Error {
  constructor(message, kind, status) {
    super(message)
    this.name = "MaximApiError"
    this.kind = kind
    this.status = status
  }
}

function getApiUrl(path) {
  if (!RAW_API_BASE_URL && import.meta.env.DEV) {
    throw new MaximApiError(
      "The API URL is not configured. Set VITE_API_BASE_URL and restart Vite.",
      "configuration",
    )
  }

  return `${API_BASE_URL}${path}`
}

export async function checkBackendHealth() {
  const url = getApiUrl("/api/health")
  let response

  try {
    response = await fetch(url)
  } catch {
    throw new MaximApiError(
      "The MAXIM-S2 backend could not be reached.",
      "network",
    )
  }

  if (!response.ok) {
    throw new MaximApiError(
      `The backend returned HTTP ${response.status}.`,
      "http",
      response.status,
    )
  }

  let health
  try {
    health = await response.json()
  } catch {
    throw new MaximApiError(
      "The backend returned an unreadable health response.",
      "invalid-response",
    )
  }

  if (
    health.status !== "healthy" ||
    health.model !== "MAXIM-S2" ||
    health.model_loaded !== true
  ) {
    throw new MaximApiError(
      "The MAXIM-S2 model is not reported as loaded.",
      "unavailable",
    )
  }

  return health
}

export async function requestEnhancement(
  file,
  { modelVersion = DEFAULT_MODEL_VERSION, signal } = {},
) {
  const url = getApiUrl("/api/enhance")
  const formData = new FormData()
  formData.append("file", file)
  formData.append("model_version", modelVersion)

  let response
  try {
    response = await fetch(url, {
      method: "POST",
      body: formData,
      signal,
    })
  } catch (error) {
    if (error.name === "AbortError") {
      throw error
    }

    throw new MaximApiError(
      "The MAXIM-S2 backend could not be reached.",
      "network",
    )
  }

  if (!response.ok) {
    let detail = ""
    try {
      const errorBody = await response.json()
      detail = typeof errorBody.detail === "string" ? errorBody.detail : ""
    } catch {
      // The response body may not be JSON for an unexpected server error.
    }

    throw new MaximApiError(
      detail || `The backend returned HTTP ${response.status}.`,
      "http",
      response.status,
    )
  }

  const contentType = response.headers.get("content-type")?.split(";")[0]
  if (contentType?.trim().toLowerCase() !== "image/png") {
    throw new MaximApiError(
      "The backend returned an unexpected image format.",
      "invalid-response",
    )
  }

  const blob = await response.blob()
  if (blob.size === 0) {
    throw new MaximApiError(
      "The backend returned an empty image.",
      "invalid-response",
    )
  }

  return blob
}

import { useRef, useState } from "react"
import { GripVertical } from "lucide-react"

export function ImageComparison({
  enhancedUrl,
  fileName,
  modelLabel,
  originalUrl,
}) {
  const [position, setPosition] = useState(50)
  const [imageError, setImageError] = useState(false)
  const comparisonRef = useRef(null)
  const activePointerRef = useRef(null)

  const updatePosition = (clientX) => {
    const bounds = comparisonRef.current?.getBoundingClientRect()
    if (!bounds || bounds.width === 0) {
      return
    }

    const nextPosition = ((clientX - bounds.left) / bounds.width) * 100
    setPosition(Math.min(100, Math.max(0, nextPosition)))
  }

  const handlePointerDown = (event) => {
    if (
      imageError ||
      !event.isPrimary ||
      (event.pointerType === "mouse" && event.button !== 0)
    ) {
      return
    }

    event.preventDefault()
    activePointerRef.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    updatePosition(event.clientX)
  }

  const handlePointerMove = (event) => {
    if (activePointerRef.current === event.pointerId) {
      updatePosition(event.clientX)
    }
  }

  const handlePointerEnd = (event) => {
    if (activePointerRef.current !== event.pointerId) {
      return
    }

    activePointerRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleKeyDown = (event) => {
    let nextPosition = position

    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      nextPosition -= event.shiftKey ? 10 : 5
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      nextPosition += event.shiftKey ? 10 : 5
    } else if (event.key === "Home") {
      nextPosition = 0
    } else if (event.key === "End") {
      nextPosition = 100
    } else {
      return
    }

    event.preventDefault()
    setPosition(Math.min(100, Math.max(0, nextPosition)))
  }

  return (
    <div
      aria-label="Before and after image comparison"
      className="absolute inset-8 overflow-hidden"
      ref={comparisonRef}
    >
      <img
        alt={`Original image: ${fileName}`}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain"
        draggable={false}
        onError={() => setImageError(true)}
        src={originalUrl}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          alt=""
          className="h-full w-full select-none object-contain"
          draggable={false}
          onError={() => setImageError(true)}
          src={enhancedUrl}
        />
      </div>

      <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-md border border-darkroom-border bg-darkroom-main/85 px-2.5 py-1 font-mono text-xs text-darkroom-text">
        Original
      </span>
      <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-md border border-darkroom-amber/40 bg-darkroom-main/85 px-2.5 py-1 font-mono text-[10px] tracking-wide text-darkroom-amber">
        {modelLabel ? `ENHANCED · ${modelLabel.toUpperCase()}` : "ENHANCED"}
      </span>

      {!imageError && (
        <div
          aria-label="Before and after comparison"
          aria-orientation="vertical"
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={Math.round(position)}
          aria-valuetext={`${Math.round(position)}% of the enhanced image is visible`}
          className="absolute bottom-0 top-0 z-20 flex w-11 -translate-x-1/2 cursor-ew-resize touch-none items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-darkroom-amber focus-visible:ring-offset-2 focus-visible:ring-offset-darkroom-canvas"
          onKeyDown={handleKeyDown}
          onLostPointerCapture={() => {
            activePointerRef.current = null
          }}
          onPointerCancel={handlePointerEnd}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          role="slider"
          style={{ left: `${position}%` }}
          tabIndex={0}
        >
          <span
            aria-hidden="true"
            className="absolute inset-y-0 w-0.5 bg-darkroom-amber shadow-[0_0_0_1px_rgba(11,15,22,0.65)]"
          />
          <span
            aria-hidden="true"
            className="relative flex size-10 items-center justify-center rounded-full border border-darkroom-amber bg-darkroom-main text-darkroom-amber shadow-lg"
          >
            <GripVertical size={18} />
          </span>
        </div>
      )}

      {imageError && (
        <p
          className="absolute bottom-3 left-1/2 z-30 w-max max-w-[90%] -translate-x-1/2 rounded-lg border border-darkroom-error/40 bg-darkroom-main/95 px-3 py-2 text-center text-xs text-darkroom-text"
          role="alert"
        >
          A comparison image could not be displayed. Replace the image and try
          again.
        </p>
      )}
    </div>
  )
}

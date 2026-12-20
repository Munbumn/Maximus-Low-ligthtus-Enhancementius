import { AlertCircle, X } from "lucide-react"

import { Button } from "@/components/ui/button"

export function InlineError({ message, onDismiss }) {
  return (
    <div
      className="flex items-start gap-3 rounded-xl border border-darkroom-error/40 bg-darkroom-error/10 px-4 py-3 text-sm text-darkroom-text"
      role="alert"
    >
      <AlertCircle
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-darkroom-error"
        size={17}
      />
      <p className="min-w-0 flex-1 leading-6">{message}</p>
      <Button
        aria-label="Dismiss upload error"
        className="-mr-2 -mt-2 shrink-0"
        onClick={onDismiss}
        size="icon"
        type="button"
        variant="ghost"
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  )
}

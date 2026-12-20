import { formatFileSize } from "@/utils/imageUtils"

export function ImageInformation({ image }) {
  const details = [
    ["Filename", image?.file.name ?? "—"],
    [
      "Dimensions",
      image ? `${image.width} × ${image.height} px` : "—",
    ],
    ["File size", image ? formatFileSize(image.file.size) : "—"],
  ]

  return (
    <section className="rounded-2xl border border-darkroom-border bg-darkroom-secondary p-5">
      <h2 className="mb-4 text-sm font-medium text-darkroom-text">
        Image information
      </h2>

      <dl className="space-y-3">
        {details.map(([label, value]) => (
          <div
            className="flex items-start justify-between gap-3"
            key={label}
          >
            <dt className="shrink-0 text-xs text-darkroom-muted">{label}</dt>
            <dd
              className="max-w-[65%] break-words text-right font-mono text-xs tabular-nums text-darkroom-text"
              title={label === "Filename" ? value : undefined}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

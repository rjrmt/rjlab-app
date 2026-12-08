import { encode } from "uqr"

const URL = "https://rjlab.app"
const QR = encode(URL, { ecc: "M", border: 2 })

const PATH = QR.data
  .flatMap((row, y) => row.flatMap((on, x) => (on ? `M${x} ${y}h1v1h-1z` : [])))
  .join("")

export function SiteQr({ className = "" }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-label={`QR code linking to ${URL}`}
      viewBox={`0 0 ${QR.size} ${QR.size}`}
      className={`aspect-square w-full ${className}`}
    >
      <rect width={QR.size} height={QR.size} fill="#ffffff" />
      <path d={PATH} fill="#1d1d1f" />
    </svg>
  )
}

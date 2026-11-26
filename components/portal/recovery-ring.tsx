export function RecoveryRing({
  value,
  size = 112,
}: {
  value: number | null
  size?: number
}) {
  const ratio = value == null ? 0 : Math.max(0, Math.min(1, value / 100))
  const color = value == null ? "rgba(255,255,255,0.2)" : value >= 67 ? "#34D399" : value >= 34 ? "#FFB347" : "#FF6B6B"
  const radius = 42
  const circumference = 2 * Math.PI * radius
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="shrink-0" role="img" aria-label={value == null ? "Recovery unavailable" : `Recovery ${Math.round(value)} percent`}>
      <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
      <circle
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${circumference * ratio} ${circumference}`}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="54" textAnchor="middle" fill="#F6F1EA" fontSize="18" fontFamily="-apple-system, BlinkMacSystemFont, sans-serif">
        {value == null ? "—" : Math.round(value)}
      </text>
    </svg>
  )
}

import Link from "next/link"

const LINKS = [
  { href: "/portal/ops", title: "Ops", detail: "Watches, the day timeline, and notes from Neo, Ops, and Ace." },
  { href: "/portal/lab", title: "Lab & savings", detail: "The path from $15,000 to $30,000, and the workshop queue." },
  { href: "/portal/games", title: "Games", detail: "Laly Live, plus any game pinned on this board." },
]

export function MoreBoard() {
  return (
    <div className="mx-auto grid max-w-xl gap-3">
      <h1 className="text-3xl font-semibold tracking-tight">More</h1>
      <p className="text-sm text-[#6e6e73]">Ops, the lab, and games live here on iPhone. The sidebar shows them directly on a larger screen.</p>
      {LINKS.map((item) => (
        <Link key={item.href} href={item.href} className="widget block p-5">
          <p className="text-lg font-semibold">{item.title}</p>
          <p className="mt-1 text-sm text-[#6e6e73]">{item.detail}</p>
        </Link>
      ))}
    </div>
  )
}

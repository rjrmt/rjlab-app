import { PortalGate } from "@/components/portfolio/portal-gate"

const ROOMS = [
  {
    kicker: "Paper",
    title: "The RJ Lab Paper",
    body: "Local, US, and world desks. The same public feeds as the strip, set in type.",
  },
  {
    kicker: "Sky",
    title: "Fort Lauderdale",
    body: "The longer weather board. What you see out front is the short version.",
  },
  {
    kicker: "Health",
    title: "Training and recovery",
    body: "The numbers stay in the room. This side of the door only knows the board exists.",
  },
  {
    kicker: "Shelf",
    title: "Soundtrack",
    body: "Records for the desk. Nothing plays on the public page.",
  },
] as const

export function PortalEntry() {
  return (
    <section id="portal" className="mx-auto grid max-w-5xl items-start gap-8 px-5 pb-20 md:grid-cols-[1.05fr_0.95fr]">
      <div>
        <p className="text-[13px] font-medium text-[#0071e3]">Private</p>
        <h2 className="mt-2 text-[clamp(2.4rem,6vw,3.4rem)] leading-none font-semibold tracking-[-0.03em]">The other room.</h2>
        <p className="mt-4 max-w-md text-[17px] leading-7 text-[#3a3a3c]">
          The public page is the record. The lock opens the desk: paper, weather, health, and the soundtrack shelf. Nothing private is previewed here.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="What is inside the desk">
          {ROOMS.map((room) => (
            <li key={room.kicker} className="rounded-[22px] bg-white p-4 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
              <p className="text-[12px] font-medium text-[#0071e3]">{room.kicker}</p>
              <p className="mt-1 text-[17px] font-semibold tracking-tight">{room.title}</p>
              <p className="mt-1 text-[14px] leading-5 text-[#3a3a3c]">{room.body}</p>
            </li>
          ))}
        </ul>
      </div>
      <PortalGate />
    </section>
  )
}

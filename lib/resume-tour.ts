/**
 * Guided resume. Every sentence is sourced from lib/portfolio.ts.
 * Photo fields are placeholders — swap the TODO string for a real image path
 * and alt text when RJ has a photo. Do not invent clients, metrics, or dates.
 */
import {
  AWARDS,
  CERTS,
  FLHS_FRAMES,
  LALY_FRAMES,
  LAYERS,
  QUOTES,
  ROLES,
  type Entry,
  type Frame,
} from "@/lib/portfolio"

export type TourProof = {
  id: string
  label: string
  when: string
  title: string
  body: string
  figure?: string
  figureLabel?: string
  href?: string
  hrefLabel?: string
  /** TODO: replace with a real photo. This string is the visible placeholder. */
  photo: string
}

export type TourChapter = {
  id: string
  index: string
  kicker: string
  title: string
  story: string
  proofs: TourProof[]
}

const APPLE_AND_COMPTIA = CERTS.filter((cert) => cert.startsWith("Apple Certified") || cert.startsWith("CompTIA"))

function role(org: string, title: string): Entry {
  return (
    ROLES.find((entry) => entry.org === org && entry.title === title) ?? {
      when: "TODO",
      org,
      title,
      where: "",
      detail: "TODO: this role is no longer in lib/portfolio.ts. Restore the entry or remove this skill.",
    }
  )
}

function frameProof(frame: Frame, photo: string, extra?: Pick<TourProof, "figure" | "figureLabel">): TourProof {
  return {
    id: frame.index,
    label: frame.kicker,
    when: frame.index,
    title: frame.title,
    body: frame.body,
    href: frame.href,
    hrefLabel: frame.hrefLabel,
    photo,
    ...extra,
  }
}

const repair = role("Best Buy", "Advance Repair Agent")
const lead = role("Best Buy", "Sr. Advance Repair Agent")
const field = role("Best Buy", "IT Field Technician")
const clinic = role("Lauderdale Lakes Medical Center", "IT System Specialist")
const laly = role("Laly Agency", "Project Manager")
const campus = role("Broward County Public Schools", "Technical Specialist")

export const TOUR: TourChapter[] = [
  {
    id: "bench",
    index: "01",
    kicker: "Repair bench",
    title: "The person the hard repairs came to.",
    story:
      "Seven years on the Best Buy bench, then the field, then the technicians I trained. The hard board landed on this desk. The next repair got an SOP. A field visit was finished when it did not have to happen twice.",
    proofs: [
      {
        id: "board",
        label: "Board-level repair",
        when: repair.when,
        title: `${repair.title}, ${repair.org}`,
        body: `${repair.detail} ${APPLE_AND_COMPTIA.join(". ")}.`,
        href: "https://www.linkedin.com/in/rjrmt/",
        hrefLabel: "On the record",
        photo: "TODO: photo of the repair bench.",
      },
      {
        id: "lead",
        label: "The bench lead",
        when: lead.when,
        title: `${lead.title}, ${lead.org}`,
        body: lead.detail,
        photo: "TODO: photo with the technicians on the bench.",
      },
      {
        id: "field",
        label: "The field",
        when: field.when,
        title: `${field.title}, ${field.where}`,
        body: field.detail,
        photo: "TODO: photo from a field call.",
      },
      {
        id: "clinic",
        label: "The clinic",
        when: clinic.when,
        title: `${clinic.title}, ${clinic.org}`,
        body: `${clinic.detail} Exceptional IT Service Award, 2023, from Dr. Basil Mangra, M.D.`,
        photo: "TODO: photo from Lauderdale Lakes Medical Center.",
      },
    ],
  },
  {
    id: "campus",
    index: "02",
    kicker: "FLHS campus IT",
    title: "Shipped the same morning.",
    story: `${campus.detail} Fort Lauderdale High School. The tools exist because a purchase order would have missed the morning.`,
    proofs: [
      frameProof(FLHS_FRAMES[0], "TODO: photo of testing day in the hallway.", {
        figure: "1,000+",
        figureLabel: "students, a room for each ID",
      }),
      frameProof(FLHS_FRAMES[1], "TODO: photo of the tardy kiosk and the pass printer.", {
        figure: "9,888",
        figureLabel: "impressions on the launch note",
      }),
      frameProof(FLHS_FRAMES[2], "TODO: photo of the rebuilt auditorium rack."),
      frameProof(FLHS_FRAMES[3], "TODO: photo from the Athletes Hall of Fame induction."),
      frameProof(FLHS_FRAMES[4], "TODO: photo of the campus, or the office the work runs from.", {
        figure: "150+",
        figureLabel: "staff on one campus",
      }),
    ],
  },
  {
    id: "laly",
    index: "03",
    kicker: "Laly brand activations",
    title: "The creative plan and the operating plan are one project.",
    story: `${laly.detail} ${laly.when}, ${laly.where}. Named client work stays with the client. What I keep is the repeat: the room, the cue, and the report after the lights.`,
    proofs: LALY_FRAMES.map((frame, index) =>
      frameProof(
        frame,
        index === 4
          ? "TODO: photo of Laly Live in the room — phone buzzer, TV board, host console."
          : "TODO: photo from a Laly load-in. No client names until they are already public.",
      ),
    ),
  },
  {
    id: "lab",
    index: "04",
    kicker: "The Lab",
    title: "Four layers. Then the proof.",
    story:
      "The public page is the record you can walk through. Surface, systems, workflow, proof. The private desk is the other room. Same standard in both: still in use the next morning.",
    proofs: [
      ...LAYERS.map((layer) => ({
        id: layer.index,
        label: layer.title,
        when: `Layer ${layer.index}`,
        title: layer.title,
        body: layer.body,
        photo: `TODO: a still that shows the ${layer.title.toLowerCase()} layer.`,
      })),
      {
        id: "record",
        label: "On the record",
        when: AWARDS.map((award) => award.when).join(" · "),
        title: "Awards and the words people put in public.",
        body: `${AWARDS.map((award) => `${award.when} ${award.title}, ${award.by}`).join(". ")}. “${QUOTES[0].text}” — ${QUOTES[0].name}. “${QUOTES[1].text}” — ${QUOTES[1].name}, ${QUOTES[1].role}.`,
        href: "https://www.linkedin.com/in/rjrmt/",
        hrefLabel: "LinkedIn",
        photo: "TODO: portrait for the record.",
      },
    ],
  },
]

export const TOUR_SHARE = {
  url: "https://rjlab.app",
  photo: "TODO: portrait on the share card.",
} as const

/**
 * Public record for the portfolio.
 * Facts are taken from https://www.linkedin.com/in/rjrmt/ (read December 2026).
 * Named Laly clients are not on that profile, so the Laly frames describe the role,
 * not invented activations.
 */

export const PROFILE = {
  name: "RJ Ramautar",
  role: "IT Project Manager",
  place: "Fort Lauderdale",
  thesis:
    "I lead projects where creative work meets operations: brand activations, client events, and the systems that have to hold when the room fills up.",
  linkedin: "https://www.linkedin.com/in/rjrmt/",
  github: "https://github.com/rjrmt",
  x: "https://x.com/RamautarRj",
} as const

export type Frame = {
  index: string
  kicker: string
  title: string
  body: string
  href?: string
  hrefLabel?: string
}

export const LAYERS = [
  {
    index: "01",
    title: "Surface",
    body: "The show, the lookup, the pass in a student’s hand. This is the only layer most people ever see.",
  },
  {
    index: "02",
    title: "Systems",
    body: "AV paths, endpoints, Microsoft 365, the asset someone can actually find. Infrastructure before it is a ticket.",
  },
  {
    index: "03",
    title: "Workflow",
    body: "The repetitive step removed. A standard a team can run when you are not in the room.",
  },
  {
    index: "04",
    title: "Proof",
    body: "Still in use the next morning. On a public-school budget when that is the constraint.",
  },
] as const

export const LALY_FRAMES: Frame[] = [
  {
    index: "01",
    kicker: "The seat",
    title: "Project Manager, Laly Agency",
    body: "August 2026 to now, Miami–Fort Lauderdale. Lead seat at a Fort Lauderdale advertising agency founded in 2023. Brand, events, and the reporting that shows where the work actually landed.",
  },
  {
    index: "02",
    kicker: "The brief",
    title: "Creative on one side. A clock on the other.",
    body: "The job I wrote down for myself: projects where creative work meets operations. A feeling is not a plan until it has a floor, a fallback, and a person who owns the cue.",
  },
  {
    index: "03",
    kicker: "The room",
    title: "If the audience notices the tech, it was not finished.",
    body: "Load-in, signal path, the handoff that cannot slip. Same standard as a campus auditorium: the room should feel inevitable, not rescued.",
  },
  {
    index: "04",
    kicker: "After the lights",
    title: "A stunt is not a system.",
    body: "Named client work stays with the client. What I keep is the repeat: what shipped, what to run again, what to kill before the next room.",
  },
  {
    index: "05",
    kicker: "A room I shipped",
    title: "Laly Live",
    body: "Room-scale live game on this domain. A phone is the buzzer. The TV board and the host console stay with the room.",
    href: "/games",
    hrefLabel: "Open the room",
  },
]

export const FLHS_FRAMES: Frame[] = [
  {
    index: "01",
    kicker: "Testing day",
    title: "Student Testing Locator",
    body: "1,000+ students, each one due in a specific room. They enter an ID and get the room, the exam, the date, and the time. CSV-backed, mobile-first, static on Vercel. The public demo is sanitized. Paper rosters left the hallway.",
    href: "https://www.flhstesting.com",
    hrefLabel: "Open the live demo",
  },
  {
    index: "02",
    kicker: "Morning rush",
    title: "Tardy kiosk",
    body: "In use since June 2025. Built on a zero budget. A student scans an ID, FileMaker logs the arrival, a Dymo printer issues the pass, and staff are notified. Self-service replaced a clerk’s hour. The launch note reached 9,888 impressions.",
    href: "https://www.linkedin.com/in/rjrmt/",
    hrefLabel: "On the record",
  },
  {
    index: "03",
    kicker: "The rack",
    title: "Auditorium, rebuilt",
    body: "March 2026. The setup looked fine until someone had to work on it. I cleared dead gear, rerouted cable, and left a rack you can maintain: DMX lighting, Q-SYS, Shure wireless. Daniel Petrenko was on the job with me.",
    href: "https://www.linkedin.com/posts/rjrmt_walked-into-an-auditorium-setup-that-looked-activity-7443033001611034625-MPQN",
    hrefLabel: "Read the note",
  },
  {
    index: "04",
    kicker: "The night",
    title: "Athletes Hall of Fame",
    body: "October 2025, in the same building. A live induction, not a slide. Daniel Petrenko, on event technology, put it on the public record: a great event, and a room we had built together before.",
    href: "https://www.linkedin.com/posts/danielpetrenkodr_great-event-rj-ramautar-great-to-work-with-activity-7389636412553306112-u6jW",
    hrefLabel: "The public note",
  },
  {
    index: "05",
    kicker: "The campus",
    title: "Operations, not a ticket queue",
    body: "Technical Specialist, Broward County Public Schools, March 2025 to now. Campus IT for 150+ staff and thousands of students: device lifecycle, Microsoft 365, Power Automate, asset and repair tracking, vendors, and procurement inside a public budget.",
  },
]

export type Entry = {
  when: string
  org: string
  title: string
  where: string
  detail: string
}

export const ROLES: Entry[] = [
  {
    when: "Aug 2026 — Present",
    org: "Laly Agency",
    title: "Project Manager",
    where: "Miami–Fort Lauderdale",
    detail: "Lead. Brand activations and client events, where the creative plan and the operating plan are the same project.",
  },
  {
    when: "Mar 2025 — Present",
    org: "Broward County Public Schools",
    title: "Technical Specialist",
    where: "Fort Lauderdale High School",
    detail:
      "Campus IT across infrastructure, endpoints, AV, automation, and staff support. 150+ staff. Thousands of students. Tools shipped because a purchase order would have missed the morning.",
  },
  {
    when: "Jul 2024 — Apr 2025",
    org: "Best Buy",
    title: "Sr. Advance Repair Agent",
    where: "Miami–Fort Lauderdale",
    detail: "Led the bench. Trained technicians on board-level diagnostics, took the high-risk repairs, and wrote the SOPs that made the next repair consistent.",
  },
  {
    when: "Jan 2024 — Aug 2024",
    org: "Best Buy",
    title: "IT Field Technician",
    where: "Fort Lauderdale",
    detail: "On-site diagnostics across hardware, software, and network. The measure was a visit that did not have to happen twice.",
  },
  {
    when: "Feb 2017 — Jan 2024",
    org: "Best Buy",
    title: "Advance Repair Agent",
    where: "Miami–Fort Lauderdale",
    detail: "Seven years as the person the hard repairs came to. Board-level work, across device types, kept current as the hardware changed.",
  },
  {
    when: "Apr 2016 — Jan 2017",
    org: "Best Buy",
    title: "Home Theater Specialist",
    where: "Miami–Fort Lauderdale",
    detail: "Custom rooms, specified to the person who had to live with them. The field team later measured that work in revenue per appointment.",
  },
  {
    when: "Mar 2016 — Apr 2022",
    org: "Lauderdale Lakes Medical Center",
    title: "IT System Specialist",
    where: "Lauderdale Lakes",
    detail:
      "Systems lead in a clinic where downtime was not an option. HIPAA-minded Microsoft 365, physician workflows, and staff training that lowered the dependency on a ticket.",
  },
  {
    when: "Jul 2015 — Feb 2016",
    org: "Lauderdale Lakes Medical Center",
    title: "Medical Administrative Assistant",
    where: "Lauderdale Lakes",
    detail: "The front of Dr. Basil Mangra’s practice: schedule, records, insurance verification, and a day that had to stay calm for patients.",
  },
]

export const EDUCATION: Entry[] = [
  {
    when: "2020 — 2021",
    org: "Florida Atlantic University",
    title: "B.S. Neuroscience and Behavior",
    where: "Boca Raton",
    detail: "Neuroanatomy, research methods, behavioral science. American Medical Student Association and the Neuroscience Club.",
  },
  {
    when: "2020",
    org: "Harvard Medical School",
    title: "HMX Physiology",
    where: "Certificate of Achievement",
    detail: "Mechanisms of the body, studied as systems. The same habit I use on a rack: name the path, then the failure.",
  },
  {
    when: "2020",
    org: "Harvard Medical School",
    title: "HMX Immunology",
    where: "10-week fundamentals",
    detail: "Case-based. How a complex system holds, and where it breaks.",
  },
  {
    when: "2017 — 2020",
    org: "Florida Atlantic University",
    title: "B.A. Psychology",
    where: "Boca Raton",
    detail: "Behavior, emotion, and cognition, applied to how people actually move through a system.",
  },
  {
    when: "2015 — 2017",
    org: "Broward College",
    title: "A.A. General Studies",
    where: "Fort Lauderdale",
    detail: "Dean’s List, 2016 and 2017.",
  },
  {
    when: "2011 — 2015",
    org: "Fort Lauderdale High School",
    title: "High School Diploma",
    where: "Fort Lauderdale",
    detail: "Where the problem-solving started. I came back to the same campus to run the systems.",
  },
]

export const CERTS = [
  "Apple Certified Mac Technician · 2020",
  "Apple Certified iOS Technician · 2020",
  "CompTIA Network+ · 2020",
  "CompTIA A+ · 2017",
  "Adobe Photoshop CS6",
  "Adobe Dreamweaver CS6",
  "Certified Medical Administrative Assistant",
  "APCO Public Safety Telecommunicator",
  "APCO Fire Service Communications",
] as const

export const AWARDS = [
  { when: "2023", title: "Exceptional IT Service Award", by: "Dr. Basil Mangra, M.D." },
  { when: "2020", title: "Customer Impact Award", by: "Desmond Leigh" },
  { when: "2018", title: "Customer Experience Leader Award", by: "Best Buy" },
  { when: "2016", title: "Sun Sentinel Citizenship Award", by: "Sun Sentinel" },
  { when: "2015", title: "Bobby Hodges Scholarship", by: "Children’s Opportunity Group" },
] as const

export const QUOTES = [
  {
    text: "He is proactive, analytical, and is able to see the big picture to understand where he needs to activate to create the biggest impact.",
    name: "Vanessa Quiñones",
    role: "Recommendation",
  },
  {
    text: "I would confidently endorse him for any role that demands critical thinking, problem-solving, effective communication, and exceptional customer engagement.",
    name: "Ryan Davis",
    role: "Best Buy, field leadership",
  },
] as const

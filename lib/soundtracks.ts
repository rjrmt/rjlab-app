import { ART } from "@/lib/art"

export type SoundtrackTrack = {
  title: string
  artist: string
}

export type Soundtrack = {
  id: string
  title: string
  mood: string
  note: string
  image: string
  alt: string
  tracks: SoundtrackTrack[]
}

/** Editorial searches. The desk does not stream audio. */
export const SOUNDTRACKS: Soundtrack[] = [
  {
    id: "focus",
    title: "Deep Focus / ADHD Flow",
    mood: "Focus",
    note: "Low lyric load. One tempo. Stay with the task.",
    image: ART.playlist.focus,
    alt: "A dim recording studio with a mixing desk and guitars",
    tracks: [
      { title: "Says", artist: "Nils Frahm" },
      { title: "Near Light", artist: "Ólafur Arnalds" },
      { title: "An Ending (Ascent)", artist: "Brian Eno" },
      { title: "Awake", artist: "Tycho" },
      { title: "Kerala", artist: "Bonobo" },
      { title: "Maria También", artist: "Khruangbin" },
    ],
  },
  {
    id: "gym",
    title: "Gym & High Strain",
    mood: "Training",
    note: "For a green or yellow session. Stop when the form goes.",
    image: ART.playlist.gym,
    alt: "A row of dumbbells in a gym",
    tracks: [
      { title: "Harder, Better, Faster, Stronger", artist: "Daft Punk" },
      { title: "D.A.N.C.E.", artist: "Justice" },
      { title: "Jungle", artist: "Fred again.." },
      { title: "Go", artist: "The Chemical Brothers" },
      { title: "Lite Spots", artist: "Kaytranada" },
      { title: "Gosh", artist: "Jamie xx" },
    ],
  },
  {
    id: "drive",
    title: "Miami Sunset Drive",
    mood: "Drive",
    note: "A1A or the causeway. Windows up, volume even.",
    image: ART.playlist.drive,
    alt: "A driver at the wheel during a pink sunset",
    tracks: [
      { title: "Moonlight", artist: "Kali Uchis" },
      { title: "Blinding Lights", artist: "The Weeknd" },
      { title: "Me Porto Bonito", artist: "Bad Bunny" },
      { title: "Paradise", artist: "Sade" },
      { title: "Levitating", artist: "Dua Lipa" },
      { title: "Pink + White", artist: "Frank Ocean" },
    ],
  },
  {
    id: "lounge",
    title: "Date Night Lounge",
    mood: "Evening",
    note: "One room, low light, a fixed end to the night.",
    image: ART.playlist.lounge,
    alt: "A cocktail poured over ice at a bar",
    tracks: [
      { title: "By Your Side", artist: "Sade" },
      { title: "Best Part", artist: "Daniel Caesar" },
      { title: "Thinkin Bout You", artist: "Frank Ocean" },
      { title: "Apocalypse", artist: "Cigarettes After Sex" },
      { title: "Heartbreak Anniversary", artist: "Giveon" },
      { title: "You Know I'm No Good", artist: "Amy Winehouse" },
    ],
  },
]

export function appleMusicSearch(term: string): string {
  const url = new URL("https://music.apple.com/us/search")
  url.searchParams.set("term", term)
  return url.toString()
}

export function trackSearch(track: SoundtrackTrack): string {
  return appleMusicSearch(`${track.title} ${track.artist}`)
}

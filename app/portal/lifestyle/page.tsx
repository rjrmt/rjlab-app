import type { Metadata } from "next"

import { LifestyleBoard } from "@/components/portal/lifestyle-board"

export const instant = false

export const metadata: Metadata = {
  title: "Lifestyle",
  robots: { index: false, follow: false },
}

export default async function LifestylePage({
  searchParams,
}: {
  searchParams: Promise<{ playlist?: string | string[] }>
}) {
  const params = await searchParams
  const playlist = Array.isArray(params.playlist) ? params.playlist[0] : params.playlist
  return <LifestyleBoard initialPlaylist={playlist} />
}

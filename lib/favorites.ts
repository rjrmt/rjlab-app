/**
 * Favorites dock.
 * This is the only file the dock reads. Reorder rows, edit a link, or turn a
 * placeholder into a real one. Set `placeholder: false` and fill `href` when
 * a slot is ready. Do not put private URLs here — the dock is public.
 */
import { PROFILE } from "@/lib/portfolio"

export type FavoriteIcon = "linkedin" | "github" | "x" | "games" | "campus" | "plus"

export type FavoriteLink = {
  id: string
  label: string
  href: string
  icon: FavoriteIcon
  /** Opens in a new tab. */
  external?: boolean
  /**
   * Empty slot. Shown in the dock, not a link.
   * TODO: replace with a real favorite (label, href, icon) and remove `placeholder`.
   */
  placeholder?: boolean
}

export const FAVORITES: FavoriteLink[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: PROFILE.linkedin,
    icon: "linkedin",
    external: true,
  },
  {
    id: "github",
    label: "GitHub",
    href: PROFILE.github,
    icon: "github",
    external: true,
  },
  {
    id: "x",
    label: "X",
    href: PROFILE.x,
    icon: "x",
    external: true,
  },
  {
    id: "games",
    label: "Games",
    href: "/games",
    icon: "games",
  },
  {
    id: "testing",
    label: "Testing locator",
    href: "https://www.flhstesting.com",
    icon: "campus",
    external: true,
  },
  {
    id: "slot-1",
    label: "Open slot",
    href: "",
    icon: "plus",
    placeholder: true,
  },
  {
    id: "slot-2",
    label: "Open slot",
    href: "",
    icon: "plus",
    placeholder: true,
  },
]

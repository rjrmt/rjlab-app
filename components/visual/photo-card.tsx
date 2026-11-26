import Image from "next/image"
import Link from "next/link"
import type { PointerEvent, ReactNode } from "react"

import { SpatialCard } from "@/components/spatial/spatial-card"
import { cn } from "@/lib/utils"

export function PhotoCard({
  src,
  alt,
  eyebrow,
  title,
  detail,
  href,
  tags,
  className,
  priority = false,
  aspect = "aspect-[4/5] sm:aspect-[5/4]",
}: {
  src: string
  alt: string
  eyebrow?: string
  title: string
  detail?: string
  href?: string
  tags?: string[]
  className?: string
  priority?: boolean
  aspect?: string
}) {
  const body = (
    <article className={cn("relative", aspect)}>
      <Image src={src} alt={alt} fill priority={priority} sizes="(max-width: 768px) 86vw, 32vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        {eyebrow ? <p className="text-[11px] font-semibold tracking-[0.16em] text-[#FFB347] uppercase">{eyebrow}</p> : null}
        <h3 className="mt-1 text-xl font-semibold tracking-[-0.03em] text-white">{title}</h3>
        {detail ? <p className="mt-1 line-clamp-2 text-sm leading-5 text-white/75">{detail}</p> : null}
        {tags && tags.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span key={tag} className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] text-white backdrop-blur-md">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  )
  const card = <SpatialCard className={cn("h-full", className)}>{href ? <Link href={href} className="block h-full">{body}</Link> : body}</SpatialCard>
  return card
}

export function HeroBanner({
  src,
  alt,
  children,
  className,
  priority = false,
  canvas,
  onPointerMove,
}: {
  src: string
  alt: string
  children: ReactNode
  className?: string
  priority?: boolean
  canvas?: ReactNode
  onPointerMove?: (event: PointerEvent<HTMLElement>) => void
}) {
  return (
    <section onPointerMove={onPointerMove} className={cn("relative min-h-[340px] overflow-hidden rounded-[32px] sm:min-h-[420px]", className)}>
      <Image src={src} alt={alt} fill priority={priority} sizes="100vw" className="object-cover object-[center_30%]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0F]/88 via-[#0B0B0F]/45 to-[#0B0B0F]/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-transparent to-black/10" />
      {canvas}
      <div className="relative z-10 flex min-h-[340px] flex-col justify-end p-6 sm:min-h-[420px] sm:p-8">{children}</div>
    </section>
  )
}

import type { SkillType } from '@/lib/types'
import { cn } from '@/lib/utils'

/** Pastel academic illustrations inspired by the reference IELTSedu dashboard cards. */
export function SkillArtwork({
  skill,
  className,
}: {
  skill: SkillType
  className?: string
}) {
  if (skill === 'LISTENING') {
    return (
      <div
        className={cn(
          'flex size-14 shrink-0 items-center justify-center rounded-2xl bg-sky-50 dark:bg-sky-950/50',
          className,
        )}
      >
        <svg viewBox="0 0 48 48" className="size-11" aria-hidden>
          <circle cx="24" cy="24" r="19" fill="#E0F2FE" />
          <path
            d="M14 27v-3a10 10 0 0 1 20 0v3"
            fill="none"
            stroke="#4E3FA8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect x="11" y="25" width="6" height="10" rx="3" fill="#4E3FA8" />
          <rect x="31" y="25" width="6" height="10" rx="3" fill="#4E3FA8" />
          <path
            d="M21 23c1.5-2 4.5-2 6 0"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    )
  }

  if (skill === 'READING') {
    return (
      <div
        className={cn(
          'flex size-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/50',
          className,
        )}
      >
        <svg viewBox="0 0 48 48" className="size-11" aria-hidden>
          <circle cx="24" cy="24" r="19" fill="#EDE9FE" />
          <path
            d="M13 17a3 3 0 0 1 3-3h8v19h-8a3 3 0 0 0-3 3V17Z"
            fill="#6366F1"
            opacity="0.9"
          />
          <path
            d="M35 17a3 3 0 0 0-3-3h-8v19h8a3 3 0 0 1 3 3V17Z"
            fill="#4E3FA8"
          />
          <path d="M16 19h5M16 23h5M27 19h5M27 23h5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
    )
  }

  if (skill === 'WRITING') {
    return (
      <div
        className={cn(
          'flex size-14 shrink-0 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/50',
          className,
        )}
      >
        <svg viewBox="0 0 48 48" className="size-11" aria-hidden>
          <circle cx="24" cy="24" r="19" fill="#FEF3C7" />
          <path d="M15 33h18" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="m17 31 2.2-6.8L30.4 13a2 2 0 0 1 2.8 0l1.8 1.8a2 2 0 0 1 0 2.8L23.8 28.8 17 31Z"
            fill="#F59E0B"
          />
          <path d="m28 15.4 4.6 4.6" stroke="#fff" strokeWidth="2" />
        </svg>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex size-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/50',
        className,
      )}
    >
      <svg viewBox="0 0 48 48" className="size-11" aria-hidden>
        <circle cx="24" cy="24" r="19" fill="#D1FAE5" />
        <rect x="20" y="12" width="8" height="14" rx="4" fill="#10B981" />
        <path
          d="M15 23a9 9 0 0 0 18 0M24 32v5M19 37h10"
          fill="none"
          stroke="#059669"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

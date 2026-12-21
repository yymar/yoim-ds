import Link from 'next/link'

import { tipProps, toneFill, toneInk, type Tone } from '../chart'

export type TimelineItem = {
  title: string
  /** Wanneer, kort: "apr 2027", "31 dec 2028". */
  when: string
  value?: string
  /** Onder het bedrag, in de rol van het eerste punt: "over 4 maanden". */
  note?: string
  tip?: string
  href?: string
  /** Er zit een lang gat voor dit punt: de lijn krijgt een knik. */
  gapBefore?: boolean
}

/**
 * Een staande lijn met wat er komt, het eerste punt groot en gevuld in `tone`, de rest open. Een
 * lang gat krijgt een knik in de lijn in plaats van ruimte naar verhouding.
 */
export function Timeline({
  items,
  tone = 'accent',
  more,
}: {
  items: TimelineItem[]
  tone?: Tone
  /** Na het laatste punt, zoals "Nog 3 later". */
  more?: React.ReactNode
}) {
  return (
    <ol className="relative flex flex-col">
      {items.map((item, i) => {
        const eerste = i === 0
        const laatste = i === items.length - 1 && !more
        const regel = (
          <>
            <span aria-hidden="true" className="relative flex w-7 shrink-0 justify-center self-stretch">
              <span
                className="absolute w-px bg-[var(--border-strong)]"
                style={{ top: i === 0 ? '50%' : 0, bottom: laatste ? '50%' : 0 }}
              />
              <span
                className="relative z-10 my-auto rounded-full"
                style={
                  eerste
                    ? { width: 16, height: 16, background: toneFill(tone) }
                    : { width: 11, height: 11, border: '1.5px solid var(--text-muted)', background: 'var(--surface-raised)' }
                }
              />
            </span>
            <span className="flex min-w-0 flex-1 flex-col py-2 leading-tight">
              <span className={`truncate font-semibold ${eerste ? 'text-[16px]' : 'text-[14px]'}`}>{item.title}</span>
              <span className="text-[12px] text-[var(--text-muted)]">{item.when}</span>
            </span>
            {item.value || item.note ? (
              <span className="flex shrink-0 flex-col items-end py-2 text-right leading-tight">
                {item.value ? (
                  <span
                    className={eerste ? 'text-[15px] font-semibold' : 'text-[13px] text-[var(--text-muted)]'}
                    {...tipProps(item.tip)}
                  >
                    {item.value}
                  </span>
                ) : null}
                {item.note ? (
                  <span className="text-[12px] font-semibold" style={{ color: toneInk(tone) }}>
                    {item.note}
                  </span>
                ) : null}
              </span>
            ) : null}
          </>
        )
        return (
          <li key={i}>
            {item.gapBefore ? (
              <span aria-hidden="true" className="flex w-7 justify-center">
                <svg width="10" height="16" viewBox="0 0 10 16">
                  <path d="M5 0 V4 L1.5 7 L8.5 10 L5 12 V16" fill="none" stroke="var(--border-strong)" strokeWidth="1.2" />
                </svg>
              </span>
            ) : null}
            {item.href ? (
              <Link href={item.href} className="flex items-center gap-2 rounded-[10px]">
                {regel}
              </Link>
            ) : (
              <div className="flex items-center gap-2">{regel}</div>
            )}
          </li>
        )
      })}
      {more ? (
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="relative flex w-7 shrink-0 justify-center self-stretch">
            <span className="absolute top-0 bottom-1/2 w-px bg-[var(--border-strong)]" />
          </span>
          <span className="py-2 text-[13px] text-[var(--text-muted)]">{more}</span>
        </li>
      ) : null}
    </ol>
  )
}

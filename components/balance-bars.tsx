import { balanceLayout, tipProps, toneInk } from '../chart'
import { Reveal } from './reveal'

export type BalanceBar = { value: number; label: string; tip?: string }

/**
 * Bezit en schuld als twee liggende balken op dezelfde schaal, klein, zonder regels. Het verschil
 * is een gestippeld vak achter de kortste balk. Het kleine broertje van `BalanceColumns`.
 */
export function BalanceBars({
  assets,
  debt,
  gapTip,
  'aria-label': ariaLabel,
}: {
  assets: BalanceBar
  debt: BalanceBar
  gapTip?: string
  'aria-label': string
}) {
  const l = balanceLayout([assets.value], debt.value)
  const gat = l.gap
  const balk = (b: BalanceBar, breedte: number, bezit: boolean, extra?: number) => (
    <div className="relative h-6">
      <div
        data-bw="x"
        data-deel=""
        className={`absolute inset-y-0 left-0 flex items-center rounded-[5px] px-2.5 text-[12px] font-semibold whitespace-nowrap ${bezit ? 'bg-[var(--text-muted)] text-[var(--surface-raised)]' : 'border border-[var(--border-strong)] bg-[var(--surface-sunken)] text-[var(--text)]'}`}
        style={{ width: `calc(${breedte * 100}% - ${extra === undefined ? 0 : 2}px)`, minWidth: b.value > 0 ? 3 : 0 }}
        {...tipProps(b.tip)}
      >
        {breedte > 0.25 ? b.label : null}
      </div>
      {extra === undefined ? null : (
        <div
          data-bw-label=""
          data-deel=""
          className="absolute inset-y-0 rounded-[5px] border-[1.5px] border-dashed border-[var(--accent)]"
          style={{ left: `calc(${breedte * 100}% + 1px)`, width: `calc(${extra * 100}% - 2px)`, color: toneInk('accent') }}
          {...tipProps(gapTip)}
        />
      )}
    </div>
  )
  return (
    <Reveal className="grafiek flex flex-col gap-1.5" role="group" aria-label={ariaLabel}>
      {balk(assets, l.assets, true, gat?.side === 'assets' ? gat.height : undefined)}
      {balk(debt, l.debt, false, gat?.side === 'debt' ? gat.height : undefined)}
    </Reveal>
  )
}

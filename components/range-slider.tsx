'use client'

/**
 * De schuif: een spoor in `--border-strong` met een knop in `--surface-raised` en een rand in
 * `--accent`, in plaats van de standaardschuif van de browser. `valueText` is wat een
 * schermlezer voorleest, zoals de maand in plaats van het nummer.
 */
export function RangeSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  valueText,
  className = '',
  'aria-label': ariaLabel,
}: {
  min: number
  max: number
  step?: number
  value: number
  onChange: (value: number) => void
  valueText?: (value: number) => string
  className?: string
  'aria-label': string
}) {
  return (
    <input
      type="range"
      className={`schuif ${className}`}
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={ariaLabel}
      aria-valuetext={valueText?.(value)}
      style={{ ['--vol' as string]: `${max > min ? ((value - min) / (max - min)) * 100 : 0}%` }}
    />
  )
}

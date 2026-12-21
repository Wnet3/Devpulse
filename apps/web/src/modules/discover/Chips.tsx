// A row of choices. One choice at a time, or several: the caller decides what a click does.
type Props = {
  label: string
  values: string[]
  names: Record<string, string>
  selected: string[]
  onToggle: (value: string) => void
  hint?: string
  problem?: string
}

export default function Chips({ label, values, names, selected, onToggle, hint, problem }: Props) {
  return (
    <fieldset className="dc-group">
      <legend>
        {label}
        {hint && <span className="muted"> · {hint}</span>}
      </legend>
      <div className="dc-chips">
        {values.map((value) => (
          <button type="button" key={value} className="dc-chip" aria-pressed={selected.includes(value)} onClick={() => onToggle(value)}>
            {names[value] ?? value}
          </button>
        ))}
      </div>
      {problem && <p className="dc-error">{problem}</p>}
    </fieldset>
  )
}

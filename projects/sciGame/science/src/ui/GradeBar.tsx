import { byGrade, terms, gradeKey } from '../lib/catalog'
type Props = { selected: string; onSelect: (key: string) => void; id?: string }
export function GradeBar({ selected, onSelect, id }: Props) {
  const grade = gradeKey(selected)
  return (
    <div className="browse" id={id}>
      <nav aria-label="選年級" className="grade-switch">
        <button aria-pressed={!grade} onClick={() => onSelect('')}>
          全部
        </button>
        {Object.entries(byGrade).map(([name, group]) => (
          <button key={group} aria-pressed={grade === group} onClick={() => onSelect(group)}>
            {name}
          </button>
        ))}
      </nav>
      {grade.length === 2 && (
        <nav className="semester-switch" aria-label="選學期">
          <button aria-pressed={selected === grade} onClick={() => onSelect(grade)}>
            整學年
          </button>
          {grade.split('').map((v, i) => (
            <button
              key={v}
              aria-label={terms[v as keyof typeof terms]}
              aria-pressed={selected !== grade && selected.startsWith(v)}
              onClick={() => onSelect(v)}
            >
              {i ? '下學期' : '上學期'}
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}

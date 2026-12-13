import { Award, CheckCircle2, Gauge } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { bandToCefr, type CefrLevel, formatBand } from '@/lib/band'
import { cn } from '@/lib/utils'

const CEFR_LEVELS: { level: CefrLevel; heightClass: string; range: string }[] = [
  { level: 'A1', heightClass: 'h-4', range: '0 – 2.5' },
  { level: 'A2', heightClass: 'h-6', range: '3.0 – 3.5' },
  { level: 'B1', heightClass: 'h-9', range: '4.0 – 5.0' },
  { level: 'B2', heightClass: 'h-12', range: '5.5 – 6.5' },
  { level: 'C1', heightClass: 'h-16', range: '7.0 – 8.0' },
  { level: 'C2', heightClass: 'h-20', range: '8.5 – 9.0' },
]

export function FinalTestResultCard({
  band,
  passThreshold,
  passed,
}: {
  band: number
  passThreshold: number
  passed: boolean
}) {
  const isPercentage = passThreshold > 9 || band > 9
  const normalizedBand = isPercentage ? Number(((band / 100) * 9).toFixed(1)) : band
  const cefr = bandToCefr(normalizedBand)

  return (
    <div className="card overflow-hidden p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div className="flex items-center gap-3.5">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Award className="size-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Kết quả Final Exam
            </p>
            <div className="mt-1 flex items-center gap-2.5">
              <span className="text-3xl font-extrabold text-primary">
                {isPercentage ? `${band.toFixed(1)}%` : `Band ${formatBand(band)}`}
              </span>
              <Badge tone={passed ? 'success' : 'warning'}>
                {passed
                  ? 'Đạt chuẩn đầu ra'
                  : isPercentage
                    ? `Cần từ ${passThreshold}%`
                    : `Cần từ Band ${formatBand(passThreshold)}`}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-primary-soft px-4 py-2.5 text-primary">
          <Gauge className="size-5" />
          <div>
            <p className="text-[11px] font-semibold uppercase">Quy đổi CEFR</p>
            <p className="text-lg font-extrabold leading-none">{cefr}</p>
          </div>
        </div>
      </div>

      {/* CEFR Staircase Bar Chart */}
      <div className="pt-5">
        <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <CheckCircle2 className="size-3.5 text-primary" /> Thang quy đổi Band IELTS sang CEFR
        </p>
        <div className="grid grid-cols-6 items-end gap-2 rounded-2xl bg-muted/40 p-4">
          {CEFR_LEVELS.map((item) => {
            const active = item.level === cefr
            return (
              <div key={item.level} className="flex flex-col items-center gap-1.5 text-center">
                <div
                  className={cn(
                    'w-full rounded-t-xl transition-all',
                    item.heightClass,
                    active ? 'bg-primary shadow-sm' : 'bg-primary/20',
                  )}
                />
                <span className={cn('text-xs font-bold', active ? 'text-primary' : 'text-foreground')}>
                  {item.level}
                </span>
                <span className="text-[10px] text-muted-foreground">{item.range}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookA,
  Columns2,
  Eraser,
  Highlighter,
  Moon,
  MousePointer2,
  StickyNote,
  Sun,
  Type,
  X,
} from 'lucide-react'
import { LogoMark } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger, Tooltip } from '@/components/ui/menu'
import type { Highlight } from '@/lib/highlight'
import type { AnswerDetail, Answers, AnswerValue, ExercisePractice } from '@/lib/types'
import { cn } from '@/lib/utils'
import { isAnswered } from '@/stores/session'
import { useSettingsStore } from '@/stores/settings'
import { ListeningPane } from '../listening/ListeningPane'
import { QuestionGroupView } from '../questions/QuestionGroupView'
import { ReadingPane, type ReadingTool } from '../reading/ReadingPane'
import { QuestionNavigator } from './QuestionNavigator'

const TOOLS: { tool: ReadingTool; label: string; icon: typeof Highlighter }[] = [
  { tool: 'select', label: 'Chọn bình thường', icon: MousePointer2 },
  { tool: 'highlight', label: 'Highlight văn bản', icon: Highlighter },
  { tool: 'note', label: 'Ghi chú', icon: StickyNote },
  { tool: 'lookup', label: 'Tra từ nhanh', icon: BookA },
  { tool: 'erase', label: 'Tẩy highlight', icon: Eraser },
]

export function SplitPaneRunner({
  exercise,
  mode,
  answers,
  onAnswer,
  flags,
  onToggleFlag,
  highlights,
  onHighlightsChange,
  results,
  statusSlot,
  finalAction,
  onExit,
}: {
  exercise: ExercisePractice
  mode: 'answer' | 'review'
  answers: Answers
  onAnswer?: (qid: string, val: AnswerValue) => void
  flags?: string[]
  onToggleFlag?: (qid: string) => void
  highlights: Highlight[]
  onHighlightsChange: (next: Highlight[]) => void
  results?: Record<string, AnswerDetail>
  statusSlot?: React.ReactNode
  finalAction: React.ReactNode
  onExit: () => void
}) {
  const [groupIndex, setGroupIndex] = useState(0)
  const [tool, setTool] = useState<ReadingTool>('select')
  const [leftWidth, setLeftWidth] = useState(50)
  const [mobileTab, setMobileTab] = useState<'passage' | 'questions'>('passage')
  const containerRef = useRef<HTMLDivElement>(null)
  const questionsRef = useRef<HTMLDivElement>(null)
  const { dark, toggleDark, fontSize, setFontSize } = useSettingsStore()

  const content = exercise.content
  const hasPassage = Boolean(content && (content.kind === 'READING' || content.kind === 'LISTENING'))
  const showTools = content?.kind === 'READING'
  const groups = exercise.questionGroups
  const group = groups[groupIndex]
  const nextGroup = groups[groupIndex + 1]
  const total = groups.reduce((n, g) => n + g.questions.length, 0)
  const answered = groups.reduce(
    (n, g) => n + g.questions.filter((q) => isAnswered(answers[q.id])).length,
    0,
  )

  const jump = (gi: number, questionNumber?: number) => {
    setGroupIndex(Math.min(Math.max(0, gi), Math.max(0, groups.length - 1)))
    if (hasPassage) setMobileTab('questions')
    window.requestAnimationFrame(() => {
      if (questionNumber) {
        document.getElementById(`q-num-${questionNumber}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      } else {
        questionsRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
      }
    })
  }

  useEffect(() => {
    setGroupIndex(0)
  }, [exercise.id])

  const dragCleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.()
    }
  }, [])

  const startDrag = useCallback((e: React.PointerEvent) => {
    e.preventDefault()
    dragCleanupRef.current?.()
    const move = (ev: PointerEvent) => {
      const box = containerRef.current?.getBoundingClientRect()
      if (!box) return
      setLeftWidth(Math.min(75, Math.max(25, ((ev.clientX - box.left) / box.width) * 100)))
    }
    const cleanup = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', cleanup)
      window.removeEventListener('pointercancel', cleanup)
      dragCleanupRef.current = null
    }
    dragCleanupRef.current = cleanup
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', cleanup)
    window.addEventListener('pointercancel', cleanup)
  }, [])

  return (
    <div className="flex h-screen flex-col bg-surface">
      {/* Runner Header */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button variant="outline" size="icon" onClick={onExit} aria-label="Thoát">
            <X />
          </Button>
          <LogoMark className="hidden size-8 sm:block" />
          <p className="truncate text-sm font-bold">{exercise.title}</p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {showTools && (
            <div
              className="hidden items-center gap-1 rounded-xl border bg-muted/30 p-1 md:flex"
              role="toolbar"
              aria-label="Công cụ đọc"
            >
              {TOOLS.map(({ tool: t, label, icon: Icon }) => (
                <Tooltip key={t} content={label}>
                  <button
                    type="button"
                    onClick={() => setTool(t)}
                    aria-label={label}
                    className={cn(
                      'rounded-lg p-1.5 transition-colors',
                      tool === t
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-muted-foreground hover:bg-muted',
                    )}
                  >
                    <Icon className="size-4" />
                  </button>
                </Tooltip>
              ))}
            </div>
          )}

          {showTools && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Cỡ chữ bài đọc">
                  <Type />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-52 p-3">
                <p className="mb-2 text-xs font-bold text-muted-foreground">
                  Cỡ chữ bài đọc ({fontSize}px)
                </p>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => setFontSize(fontSize - 1)}>
                    A-
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setFontSize(16)}>
                    Mặc định
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setFontSize(fontSize + 1)}>
                    A+
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          )}

          {hasPassage && (
            <Tooltip content="Đặt lại chia đôi 50/50">
              <Button
                variant="outline"
                size="icon"
                className="hidden lg:inline-flex"
                onClick={() => setLeftWidth(50)}
                aria-label="Chia đôi 50/50"
              >
                <Columns2 />
              </Button>
            </Tooltip>
          )}

          <Button
            variant="outline"
            size="icon"
            onClick={toggleDark}
            aria-label="Đổi giao diện sáng/tối"
          >
            {dark ? <Sun /> : <Moon />}
          </Button>

          {statusSlot}
        </div>
      </header>

      {/* Mobile Tab Switcher + Compact Reading Toolbar */}
      {hasPassage && (
        <div className="border-b bg-surface lg:hidden">
          <div className="flex">
            {(['passage', 'questions'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMobileTab(tab)}
                className={cn(
                  'flex-1 py-2.5 text-sm font-semibold transition-colors',
                  mobileTab === tab
                    ? 'border-b-2 border-primary text-primary'
                    : 'text-muted-foreground',
                )}
              >
                {tab === 'passage'
                  ? content?.kind === 'LISTENING'
                    ? 'Audio nghe'
                    : 'Bài đọc'
                  : 'Câu hỏi'}
              </button>
            ))}
          </div>
          {showTools && mobileTab === 'passage' && (
            <div className="flex items-center justify-center gap-1 border-t bg-muted/30 px-2 py-1.5 md:hidden">
              {TOOLS.map(({ tool: t, label, icon: Icon }) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTool(t)}
                  aria-label={label}
                  className={cn(
                    'rounded-lg p-1.5 text-xs',
                    tool === t ? 'bg-primary text-white' : 'text-muted-foreground',
                  )}
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Split Panes */}
      <div ref={containerRef} className="flex min-h-0 flex-1">
        {hasPassage && (
          <div
            className={cn(
              'min-h-0 flex-1 overflow-y-auto px-5 py-6 lg:block lg:flex-none lg:basis-[var(--left)] lg:px-10',
              mobileTab === 'passage' ? 'block' : 'hidden',
            )}
            style={{ '--left': `${leftWidth}%` } as React.CSSProperties}
          >
            {content?.kind === 'READING' && (
              <ReadingPane
                content={content}
                highlights={highlights}
                onHighlightsChange={onHighlightsChange}
                tool={tool}
              />
            )}
            {content?.kind === 'LISTENING' && (
              <ListeningPane
                content={content}
                audioUrl={exercise.audioUrl}
                instruction={exercise.instruction}
                showTranscript={mode === 'review'}
              />
            )}
          </div>
        )}

        {hasPassage && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Kéo để thay đổi kích thước khung"
            onPointerDown={startDrag}
            className="group relative hidden w-1.5 shrink-0 cursor-col-resize bg-border/60 transition-colors hover:bg-primary/40 lg:block"
          >
            <span className="absolute left-1/2 top-1/2 h-10 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-muted-foreground/40" />
          </div>
        )}

        <div
          ref={questionsRef}
          className={cn(
            'min-h-0 flex-1 overflow-y-auto bg-background/50 px-5 py-6 lg:block lg:px-10',
            hasPassage && mobileTab !== 'questions' ? 'hidden' : 'block',
          )}
        >
          <div className="mx-auto max-w-3xl">
            {!hasPassage && exercise.instruction && (
              <p className="mb-5 rounded-2xl border bg-surface p-4 text-sm text-muted-foreground">
                {exercise.instruction}
              </p>
            )}

            {group ? (
              <QuestionGroupView
                key={group.id}
                group={group}
                answers={answers}
                onChange={(qid, val) => onAnswer?.(qid, val)}
                results={results}
                flags={flags}
                onToggleFlag={mode === 'answer' ? onToggleFlag : undefined}
              />
            ) : (
              <p className="text-sm text-muted-foreground">Bài tập này chưa có câu hỏi.</p>
            )}

            {groups.length > 1 && (
              <div className="mt-8 flex justify-between gap-3">
                <Button
                  variant="outline"
                  onClick={() => jump(groupIndex - 1)}
                  disabled={groupIndex === 0}
                >
                  <ArrowLeft /> Phần trước
                </Button>
                {nextGroup && (
                  <Button variant="outline" onClick={() => jump(groupIndex + 1)}>
                    Phần tiếp <ArrowRight />
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Question Navigator */}
      <footer className="flex shrink-0 flex-col gap-3 border-t bg-surface px-4 py-3 md:flex-row md:items-center">
        <div className="flex items-center justify-between gap-4 md:block md:w-44">
          <div>
            <p className="text-sm font-bold">{group?.questionRange ?? 'Câu hỏi'}</p>
            <p className="text-xs text-muted-foreground">
              Đã trả lời {answered} / {total}
            </p>
          </div>
          <div className="md:hidden">
            {nextGroup ? (
              <Button size="sm" onClick={() => jump(groupIndex + 1)}>
                {nextGroup.questionRange} <ArrowRight />
              </Button>
            ) : (
              finalAction
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 overflow-x-auto">
          <QuestionNavigator
            groups={groups}
            answers={answers}
            flags={flags}
            results={results}
            currentGroup={groupIndex}
            onJump={(gi, n) => jump(gi, n)}
          />
        </div>

        <div className="hidden md:flex md:w-44 md:justify-end">
          {nextGroup ? (
            <Button size="sm" onClick={() => jump(groupIndex + 1)}>
              {nextGroup.questionRange} <ArrowRight />
            </Button>
          ) : (
            finalAction
          )}
        </div>
      </footer>
    </div>
  )
}

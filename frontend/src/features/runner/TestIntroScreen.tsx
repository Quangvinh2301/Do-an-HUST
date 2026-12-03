import { ArrowLeft, Clock, HelpCircle, Layers, Play } from 'lucide-react'
import { SkillArtwork } from '@/components/SkillArtwork'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ExercisePractice, SkillType } from '@/lib/types'
import { EXERCISE_TYPE_LABEL, SKILL_LABEL } from '@/lib/utils'

const INSTRUCTIONS: Record<SkillType, string[]> = {
  READING: [
    'Đọc đoạn văn bên trái và trả lời câu hỏi bên phải. Bạn có thể kéo thanh ngăn giữa để điều chỉnh tỉ lệ 2 khung.',
    'Sử dụng thanh công cụ đọc để Highlight từ khóa, thêm Ghi chú hoặc Tra từ nhanh.',
    'Có thể gắn cờ các câu phân vân và chuyển nhanh qua lại ở thanh số câu phía dưới.',
  ],
  LISTENING: [
    'Bấm phát audio ở khung bên trái để nghe bài hội thoại hoặc bài giảng học thuật.',
    'Chú ý chính tả và giới hạn số từ với dạng câu hỏi điền từ vào chỗ trống.',
    'Bạn có thể kiểm tra lại toàn bộ đáp án trước khi nhấn Nộp bài.',
  ],
  WRITING: [
    'Đọc kỹ đề bài nghị luận và lập dàn ý trước khi viết.',
    'Hệ thống tự động đếm số từ theo thời gian thực và lưu nháp liên tục trên trình duyệt.',
    'Sau khi nộp bài, AI sẽ chấm điểm chi tiết theo 4 tiêu chí IELTS Writing.',
  ],
  SPEAKING: [
    'Đọc kỹ chủ đề và các gợi ý trong Cue Card.',
    'Ghi âm trực tiếp bằng micro hoặc tải lên file âm thanh câu trả lời.',
    'Bạn có thể nghe lại bản thu âm và ghi âm lại trước khi gửi AI chấm điểm.',
  ],
}

export function TestIntroScreen({
  exercise,
  totalQuestions,
  hasProgress,
  starting,
  onStart,
  onExit,
}: {
  exercise: ExercisePractice
  totalQuestions: number
  hasProgress: boolean
  starting?: boolean
  onStart: () => void
  onExit: () => void
}) {
  const minutes = exercise.timeLimit ? Math.round(exercise.timeLimit / 60) : null

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 items-center border-b bg-surface px-4 lg:px-8">
        <Button variant="ghost" size="sm" onClick={onExit}>
          <ArrowLeft /> Quay lại
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-10">
        <div className="card p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <SkillArtwork skill={exercise.skillType} className="size-16" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="lavender">{SKILL_LABEL[exercise.skillType]}</Badge>
                <Badge tone="primary">{EXERCISE_TYPE_LABEL[exercise.exerciseType]}</Badge>
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight">{exercise.title}</h1>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-muted/40 p-4 text-center text-sm">
            <div>
              <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <HelpCircle className="size-3.5" /> Quy mô
              </p>
              <p className="mt-1 font-bold">
                {exercise.skillType === 'WRITING'
                  ? '1 đề bài'
                  : exercise.skillType === 'SPEAKING'
                    ? '1 chủ đề'
                    : `${totalQuestions} câu hỏi`}
              </p>
            </div>
            <div>
              <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <Clock className="size-3.5" /> Thời gian
              </p>
              <p className="mt-1 font-bold">{minutes ? `${minutes} phút` : 'Không giới hạn'}</p>
            </div>
            <div>
              <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <Layers className="size-3.5" /> Chấm điểm
              </p>
              <p className="mt-1 font-bold">
                {exercise.skillType === 'WRITING' || exercise.skillType === 'SPEAKING'
                  ? 'AI IELTS'
                  : 'Tự động'}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Hướng dẫn làm bài
            </h2>
            <ul className="space-y-2 text-sm text-foreground/85">
              {INSTRUCTIONS[exercise.skillType].map((line, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <Button variant="outline" onClick={onExit}>
              Để sau
            </Button>
            <Button size="lg" loading={starting} onClick={onStart}>
              <Play /> {hasProgress ? 'Tiếp tục làm bài' : 'Bắt đầu làm bài'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}

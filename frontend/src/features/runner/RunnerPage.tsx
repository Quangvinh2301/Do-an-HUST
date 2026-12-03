import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, Camera, Clock, ShieldAlert } from 'lucide-react'
import {
  AiEngagementWidget,
  loadLandmarker,
  type InitialAiSession,
} from '@/components/ai/AiEngagementWidget'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { api, errorMessage } from '@/lib/api'
import { useExercisePractice, useStartFinalExam, useSubmitObjective } from '@/lib/queries'
import type { Answers, ExercisePractice } from '@/lib/types'
import { cn, formatClock } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { isAnswered, isInProgress, useSessionStore } from '@/stores/session'
import { toast } from '@/stores/toast'
import { ExitConfirmDialog } from './ExitConfirmDialog'
import { QuizRunner } from './quiz/QuizRunner'
import { SpeakingRunner } from './speaking/SpeakingRunner'
import { SplitPaneRunner } from './test/SplitPaneRunner'
import { useRunnerTimer } from './test/useRunnerTimer'
import { TestIntroScreen } from './TestIntroScreen'
import { WritingRunner } from './writing/WritingRunner'

function countQuestions(ex: ExercisePractice) {
  return ex.questionGroups.reduce((n, g) => n + g.questions.length, 0)
}

function normalizeObjectiveAnswers(exercise: ExercisePractice, rawAnswers: Answers): Answers {
  const out: Answers = {}
  for (const group of exercise.questionGroups) {
    for (const q of group.questions) {
      const val = rawAnswers[q.id]
      if (val === undefined) continue
      if (q.questionType === 'MULTIPLE_SELECT') {
        const arr = Array.isArray(val)
          ? val.filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          : typeof val === 'string' && val.trim().length > 0
            ? [val]
            : []
        if (arr.length > 0) out[q.id] = arr
      } else if (Array.isArray(val)) {
        if (val[0]) out[q.id] = val[0]
      } else {
        out[q.id] = val
      }
    }
  }
  return out
}

function ObjectiveRunner({
  exercise,
  onExit,
}: {
  exercise: ExercisePractice
  onExit: () => void
}) {
  const navigate = useNavigate()
  const session = useSessionStore((s) => s.sessions[exercise.id])
  const { setAnswer, toggleFlag, setHighlights, clear } = useSessionStore()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const submit = useSubmitObjective()

  const finish = () => {
    setConfirmOpen(false)
    const cur = useSessionStore.getState().sessions[exercise.id]
    submit.mutate(
      {
        exerciseId: exercise.id,
        answers: normalizeObjectiveAnswers(exercise, cur?.answers ?? {}),
        timeSpentSeconds: cur?.elapsed ?? 0,
      },
      {
        onSuccess: ({ submissionId }) => {
          clear(exercise.id)
          navigate(`/submissions/${submissionId}`, { replace: true })
        },
      },
    )
  }

  const { remaining } = useRunnerTimer(exercise.id, exercise.timeLimit, {
    running: !submit.isPending,
    onExpire: finish,
  })

  const answers = session?.answers ?? {}
  const flags = session?.flags ?? []
  const highlights = session?.highlights ?? []
  const total = countQuestions(exercise)
  const answered = exercise.questionGroups.reduce(
    (n, g) => n + g.questions.filter((q) => isAnswered(answers[q.id])).length,
    0,
  )

  return (
    <>
      <SplitPaneRunner
        exercise={exercise}
        mode="answer"
        answers={answers}
        onAnswer={(qid, val) => setAnswer(exercise.id, qid, val)}
        flags={flags}
        onToggleFlag={(qid) => toggleFlag(exercise.id, qid)}
        highlights={highlights}
        onHighlightsChange={(h) => setHighlights(exercise.id, h)}
        onExit={onExit}
        statusSlot={
          remaining !== null && (
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold tabular-nums',
                remaining < 180 ? 'bg-danger-soft text-danger' : 'bg-primary-soft text-primary',
              )}
            >
              <Clock className="size-4" /> {formatClock(remaining)}
            </span>
          )
        }
        finalAction={
          <Button size="sm" loading={submit.isPending} onClick={() => setConfirmOpen(true)}>
            Nộp bài
          </Button>
        }
      />

      {submit.error && (
        <div
          role="alert"
          className="fixed inset-x-4 top-20 z-50 mx-auto w-fit max-w-md rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger shadow-lg"
        >
          {errorMessage(submit.error)}
        </div>
      )}

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold">Xác nhận nộp bài?</DialogTitle>
          <p className="mt-2 text-sm text-muted-foreground">
            Bạn đã trả lời <b>{answered}/{total}</b> câu hỏi.
            {answered < total && (
              <span className="mt-2 flex items-center gap-1.5 font-medium text-warning">
                <AlertTriangle className="size-4" /> Vẫn còn {total - answered} câu chưa trả lời.
              </span>
            )}
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Kiểm tra lại
            </Button>
            <Button loading={submit.isPending} onClick={finish}>
              Nộp bài ngay
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export function RunnerPage() {
  const { exerciseId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const examStartedFromNav = Boolean(
    (location.state as { examStarted?: boolean } | null)?.examStarted,
  )
  const { data: exercise, isLoading, error, refetch } = useExercisePractice(exerciseId)
  const ensureMeta = useSessionStore((s) => s.ensureMeta)
  const hasProgress = useSessionStore((s) =>
    exerciseId ? isInProgress(s.sessions[exerciseId]) : false,
  )
  const clear = useSessionStore((s) => s.clear)
  const submitObj = useSubmitObjective()
  const startFinalExam = useStartFinalExam()

  const [started, setStarted] = useState(examStartedFromNav)
  const [exitOpen, setExitOpen] = useState(false)
  const [gateOpen, setGateOpen] = useState(false)
  const [gateLoading, setGateLoading] = useState(false)
  const [gateError, setGateError] = useState<string | null>(null)
  const [examAiInit, setExamAiInit] = useState<InitialAiSession | null>(null)

  useEffect(() => {
    setStarted(examStartedFromNav)
    setGateOpen(false)
    setGateError(null)
    setExamAiInit(null)
  }, [exerciseId, examStartedFromNav])

  useEffect(() => {
    if (exercise) {
      ensureMeta(exercise.id, exercise.title, countQuestions(exercise))
    }
  }, [exercise, ensureMeta])

  if (isLoading) return <PageLoader />
  if (error || !exercise) {
    return (
      <div className="p-6">
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      </div>
    )
  }

  const goBack = () => {
    if (exercise.courseId && exercise.sectionId) {
      navigate(`/learn/${exercise.courseId}/${exercise.sectionId}/exercises`)
    } else {
      navigate('/')
    }
  }

  const ensureFinalExamStarted = async () => {
    if (exercise.exerciseType === 'FINAL_EXAM') {
      await startFinalExam.mutateAsync(exercise.courseId)
    }
  }

  const handleStartWithoutCamera = async () => {
    setGateLoading(true)
    setGateError(null)
    try {
      await ensureFinalExamStarted()
      setExamAiInit(null)
      setGateOpen(false)
      setStarted(true)
    } catch (err) {
      const msg = errorMessage(err)
      setGateError(msg)
      toast.error('Chưa thể bắt đầu bài thi', msg)
    } finally {
      setGateLoading(false)
    }
  }

  const handleConfirmCameraAndStart = async () => {
    if (!user?.id) {
      setGateError('Bị từ chối: Bạn cần đăng nhập trước khi vào làm bài.')
      return
    }
    setGateLoading(true)
    setGateError(null)
    let stream: MediaStream | null = null
    try {
      await ensureFinalExamStarted()
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Trình duyệt không hỗ trợ webcam.')
      }
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      })
      const [landmarker, session] = await Promise.all([
        loadLandmarker(),
        api.startStudySession({ userId: user.id }),
      ])
      setExamAiInit({ stream, landmarker, sessionId: session.id })
      setGateOpen(false)
      setStarted(true)
      toast.success('Đã bật Camera AI', 'Chúc bạn làm bài tập trung và hiệu quả!')
    } catch (err) {
      stream?.getTracks().forEach((t) => t.stop())
      const msg = errorMessage(err)
      setGateError(`Không thể bắt đầu với Camera AI (${msg}). Bạn vẫn có thể chọn làm bài không dùng Camera.`)
      toast.error('Không thể bật Camera AI', msg)
    } finally {
      setGateLoading(false)
    }
  }

  if (!started) {
    return (
      <>
        <TestIntroScreen
          exercise={exercise}
          totalQuestions={countQuestions(exercise)}
          hasProgress={hasProgress}
          starting={gateLoading}
          onStart={() => {
            setGateError(null)
            setGateOpen(true)
          }}
          onExit={goBack}
        />

        <Dialog
          open={gateOpen}
          onOpenChange={(open) => {
            if (!gateLoading) setGateOpen(open)
          }}
        >
          <DialogContent>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold">
              <Camera className="size-5 text-primary" /> Giám sát tập trung (tùy chọn Camera AI)
            </DialogTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              Bạn có thể bật Camera AI để ghi nhận mức độ tập trung trong quá trình làm bài (ảnh chỉ
              xử lý cục bộ trên trình duyệt), hoặc chọn làm bài không dùng Camera nếu thiết bị
              không có webcam.
            </p>

            {gateError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft p-3 text-sm text-danger"
              >
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <span>{gateError}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                disabled={gateLoading}
                onClick={handleStartWithoutCamera}
              >
                Làm bài không dùng Camera
              </Button>
              <Button loading={gateLoading} onClick={handleConfirmCameraAndStart}>
                <Camera className="size-4" /> Bật Camera AI &amp; Vào làm bài
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </>
    )
  }

  const requestExit = () => {
    if (hasProgress) setExitOpen(true)
    else goBack()
  }

  return (
    <>
      {exercise.skillType === 'WRITING' ? (
        <WritingRunner exercise={exercise} onExit={requestExit} />
      ) : exercise.skillType === 'SPEAKING' ? (
        <SpeakingRunner exercise={exercise} onExit={requestExit} />
      ) : exercise.exerciseType === 'QUIZ' ? (
        <QuizRunner
          exercise={exercise}
          onExit={requestExit}
          finishing={submitObj.isPending}
          onFinish={() => {
            const cur = useSessionStore.getState().sessions[exercise.id]
            submitObj.mutate(
              {
                exerciseId: exercise.id,
                answers: normalizeObjectiveAnswers(exercise, cur?.answers ?? {}),
                timeSpentSeconds: cur?.elapsed ?? 0,
              },
              {
                onSuccess: ({ submissionId }) => {
                  clear(exercise.id)
                  navigate(`/submissions/${submissionId}`, { replace: true })
                },
                onError: (err) => {
                  toast.error('Không nộp được bài Quiz', errorMessage(err))
                },
              },
            )
          }}
        />
      ) : (
        <ObjectiveRunner exercise={exercise} onExit={requestExit} />
      )}

      {examAiInit && (
        <AiEngagementWidget
          variant="floating"
          contentType={exercise.exerciseType === 'FINAL_EXAM' ? 'TEST' : 'PRACTICE'}
          initialAi={examAiInit}
          defaultExpanded={true}
        />
      )}

      <ExitConfirmDialog
        open={exitOpen}
        onOpenChange={setExitOpen}
        onConfirm={() => {
          setExitOpen(false)
          goBack()
        }}
      />
    </>
  )
}
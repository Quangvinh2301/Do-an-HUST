import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { useExercisePractice, useSubmitObjective } from '@/lib/queries'
import type { ExercisePractice } from '@/lib/types'
import { cn, formatClock } from '@/lib/utils'
import { isAnswered, isInProgress, useSessionStore } from '@/stores/session'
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
        answers: cur?.answers ?? {},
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
  const navigate = useNavigate()
  const { data: exercise, isLoading, error, refetch } = useExercisePractice(exerciseId)
  const ensureMeta = useSessionStore((s) => s.ensureMeta)
  const hasProgress = useSessionStore((s) =>
    exerciseId ? isInProgress(s.sessions[exerciseId]) : false,
  )
  const clear = useSessionStore((s) => s.clear)
  const submitObj = useSubmitObjective()

  const [started, setStarted] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)

  useEffect(() => {
    setStarted(false)
  }, [exerciseId])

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

  if (!started) {
    return (
      <TestIntroScreen
        exercise={exercise}
        totalQuestions={countQuestions(exercise)}
        hasProgress={hasProgress}
        onStart={() => setStarted(true)}
        onExit={goBack}
      />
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
                answers: cur?.answers ?? {},
                timeSpentSeconds: cur?.elapsed ?? 0,
              },
              {
                onSuccess: ({ submissionId }) => {
                  clear(exercise.id)
                  navigate(`/submissions/${submissionId}`, { replace: true })
                },
              },
            )
          }}
        />
      ) : (
        <ObjectiveRunner exercise={exercise} onExit={requestExit} />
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

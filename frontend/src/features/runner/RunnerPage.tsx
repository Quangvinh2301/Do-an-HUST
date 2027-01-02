import { useRef, useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Camera, Clock, GraduationCap, ShieldAlert } from 'lucide-react'
import {
  AiEngagementWidget,
  type AiEngagementWidgetHandle,
  type AiTrackingSummary,
  loadLandmarker,
  type InitialAiSession,
} from '@/components/ai/AiEngagementWidget'
import { Button } from '@/components/ui/button'
import { VocabChatWidget } from '@/components/vocab/VocabChatWidget'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { api, errorMessage } from '@/lib/api'
import {
  useEnrollCourse,
  useExercisePractice,
  useExercises,
  useStartFinalExam,
  useSubmitObjective,
} from '@/lib/queries'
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
  onBeforeSubmit,
}: {
  exercise: ExercisePractice
  onExit: () => void
  onBeforeSubmit?: () => Promise<AiTrackingSummary | null>
}) {
  const navigate = useNavigate()
  const session = useSessionStore((s) => s.sessions[exercise.id])
  const { setAnswer, toggleFlag, setHighlights, clear } = useSessionStore()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const submit = useSubmitObjective()

  const finish = async () => {
    if (submitting || submit.isPending) return
    setConfirmOpen(false)
    setSubmitting(true)
    const aiReport = onBeforeSubmit ? await onBeforeSubmit() : null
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
          if (aiReport) {
            try {
              sessionStorage.setItem(`ai_report_${submissionId}`, JSON.stringify(aiReport))
            } catch {
              // ignore
            }
          }
          navigate(`/submissions/${submissionId}`, { replace: true, state: { aiReport } })
        },
        onError: () => {
          setSubmitting(false)
        },
      },
    )
  }

  const { remaining } = useRunnerTimer(exercise.id, exercise.timeLimit, {
    running: !submitting && !submit.isPending,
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
          <Button size="sm" loading={submitting || submit.isPending} onClick={() => setConfirmOpen(true)}>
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
            <Button loading={submitting || submit.isPending} onClick={finish}>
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
  const navState = location.state as {
    examStarted?: boolean
    finalExamSessionReady?: boolean
  } | null
  const finalExamSessionReady = Boolean(
    navState?.finalExamSessionReady || navState?.examStarted,
  )
  const { data: exercise, isLoading, error, refetch } = useExercisePractice(exerciseId)
  const allExercises = useExercises()
  const enrollCourse = useEnrollCourse()
  const ensureMeta = useSessionStore((s) => s.ensureMeta)
  const hasProgress = useSessionStore((s) =>
    exerciseId ? isInProgress(s.sessions[exerciseId]) : false,
  )
  const clear = useSessionStore((s) => s.clear)
  const submitObj = useSubmitObjective()
  const startFinalExam = useStartFinalExam()

  const [started, setStarted] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)
  const [gateOpen, setGateOpen] = useState(finalExamSessionReady)
  const [gateLoading, setGateLoading] = useState(false)
  const [gateError, setGateError] = useState<string | null>(null)
  const [examAiInit, setExamAiInit] = useState<InitialAiSession | null>(null)
  const [quizSubmitting, setQuizSubmitting] = useState(false)
  const aiWidgetRef = useRef<AiEngagementWidgetHandle | null>(null)
  const prevExerciseIdRef = useRef(exerciseId)
  const mountedRef = useRef(true)
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])
  const finishAiBeforeSubmit = async () => (await aiWidgetRef.current?.finishTracking()) ?? null

  useEffect(() => {
    if (prevExerciseIdRef.current !== exerciseId) {
      prevExerciseIdRef.current = exerciseId
      setStarted(false)
      setGateOpen(finalExamSessionReady)
      setGateError(null)
      setExamAiInit((prev) => {
        prev?.stream.getTracks().forEach((t) => t.stop())
        return null
      })
    }
  }, [exerciseId, finalExamSessionReady])

  useEffect(() => {
    if (exercise) {
      ensureMeta(exercise.id, exercise.title, countQuestions(exercise))
    }
  }, [exercise, ensureMeta])

  if (isLoading) return <PageLoader />
  if (error || !exercise) {
    const errText = errorMessage(error)
    const needsEnrollment = errText.toLowerCase().includes('enrollment')
    const needsFinalExamSession = errText.toLowerCase().includes('final exam session')
    const matchedSummary = (allExercises.data ?? []).find((e) => e.id === exerciseId)

    if (needsEnrollment) {
      return (
        <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center p-6">
          <div className="card w-full space-y-4 p-6 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <GraduationCap className="size-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Cần đăng ký khóa học để làm bài tập này
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {matchedSummary
                  ? `Bài "${matchedSummary.title}" thuộc khóa học bạn chưa ghi danh. Đăng ký miễn phí để mở khóa ngay.`
                  : 'Bài tập này thuộc khóa học bạn chưa đăng ký. Hãy đăng ký khóa học để bắt đầu làm bài.'}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft className="size-4" /> Quay lại
              </Button>
              {matchedSummary?.courseId ? (
                <Button
                  loading={enrollCourse.isPending}
                  onClick={async () => {
                    try {
                      await enrollCourse.mutateAsync(matchedSummary.courseId)
                      toast.success('Đã đăng ký khóa học thành công!')
                      await refetch()
                    } catch (e) {
                      toast.error('Không thể đăng ký khóa học', errorMessage(e))
                    }
                  }}
                >
                  <GraduationCap className="size-4" /> Đăng ký khóa học & Vào làm bài
                </Button>
              ) : (
                <Button onClick={() => navigate('/courses')}>Xem danh sách khóa học</Button>
              )}
            </div>
          </div>
        </div>
      )
    }

    if (needsFinalExamSession) {
      return (
        <div className="mx-auto flex min-h-[60vh] max-w-lg items-center justify-center p-6">
          <div className="card w-full space-y-4 p-6 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <GraduationCap className="size-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Cần bắt đầu phiên thi Final Exam
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {matchedSummary
                  ? `Bài thi "${matchedSummary.title}" yêu cầu khởi tạo phiên thi chính thức trước khi tải đề.`
                  : 'Bài thi cuối khóa yêu cầu khởi tạo phiên thi chính thức trước khi tải câu hỏi.'}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft className="size-4" /> Quay lại
              </Button>
              {allExercises.isLoading ? (
                <Button loading>Đang kiểm tra khóa học...</Button>
              ) : matchedSummary?.courseId ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() =>
                      navigate(
                        matchedSummary.sectionId
                          ? `/learn/${matchedSummary.courseId}/${matchedSummary.sectionId}/final-test`
                          : `/courses/${matchedSummary.courseId}`,
                      )
                    }
                  >
                    Trang Final Test
                  </Button>
                  <Button
                    loading={startFinalExam.isPending}
                    onClick={async () => {
                      try {
                        await startFinalExam.mutateAsync(matchedSummary.courseId)
                        toast.success('Đã bắt đầu phiên thi Final Exam!')
                        setGateOpen(true)
                        navigate(location.pathname, {
                          replace: true,
                          state: { finalExamSessionReady: true },
                        })
                        await refetch()
                      } catch (e) {
                        toast.error('Không thể bắt đầu bài thi', errorMessage(e))
                      }
                    }}
                  >
                    <GraduationCap className="size-4" /> Bắt đầu làm bài thi
                  </Button>
                </>
              ) : (
                <Button onClick={() => navigate('/courses')}>Xem danh sách khóa học</Button>
              )}
            </div>
          </div>
        </div>
      )
    }
    return (
      <div className="p-6">
        <ErrorState message={errText} onRetry={() => refetch()} />
      </div>
    )
  }

  const goBack = () => {
    examAiInit?.stream.getTracks().forEach((t) => t.stop())
    if (exercise.courseId && exercise.sectionId) {
      navigate(`/learn/${exercise.courseId}/${exercise.sectionId}/exercises`)
    } else {
      navigate('/')
    }
  }

  const ensureFinalExamStarted = async () => {
    if (exercise.exerciseType === 'FINAL_EXAM' && !finalExamSessionReady) {
      await startFinalExam.mutateAsync(exercise.courseId)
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
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Trình duyệt không hỗ trợ webcam.')
      }
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
      })
      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      const [landmarker, session] = await Promise.all([
        loadLandmarker(),
        api.startStudySession({ userId: user.id }),
      ])
      if (!mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      // Only start Final Exam server countdown AFTER Camera AI is verified ready
      await ensureFinalExamStarted()
      setExamAiInit({ stream, landmarker, sessionId: session.id })
      setGateOpen(false)
      setStarted(true)
      toast.success('Đã bật Camera AI', 'Chúc bạn làm bài tập trung và hiệu quả!')
    } catch (err) {
      stream?.getTracks().forEach((t) => t.stop())
      if (!mountedRef.current) return
      const errName = (err as { name?: string })?.name ?? ''
      const msg =
        errName === 'NotFoundError' || errName === 'DevicesNotFoundError'
          ? 'Thiết bị chưa có webcam được kết nối'
          : errName === 'NotAllowedError' || errName === 'PermissionDeniedError'
            ? 'Bạn đã từ chối quyền truy cập Camera trong trình duyệt'
            : errName === 'NotReadableError'
              ? 'Camera đang được ứng dụng khác sử dụng'
              : errorMessage(err)
      setGateError(`Không thể bắt đầu làm bài vì chưa bật được Camera AI (${msg}). Vui lòng kết nối webcam, cấp quyền truy cập và thử lại.`)
      toast.error('Không thể bật Camera AI', msg)
    } finally {
      if (mountedRef.current) setGateLoading(false)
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
              <Camera className="size-5 text-primary" /> Yêu cầu bật Camera AI để làm bài
            </DialogTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              Bạn bắt buộc phải bật Camera AI để ghi nhận mức độ tập trung trong quá trình làm bài (hình ảnh chỉ xử lý cục bộ trên trình duyệt). Nếu thiết bị chưa có hoặc chưa cấp quyền webcam, bạn sẽ không thể vào làm bài.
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
                onClick={() => setGateOpen(false)}
              >
                Hủy
              </Button>
              <Button loading={gateLoading} onClick={handleConfirmCameraAndStart}>
                <Camera className="size-4" /> Bật Camera AI & Vào làm bài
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
        <WritingRunner exercise={exercise} onExit={requestExit} onBeforeSubmit={finishAiBeforeSubmit} />
      ) : exercise.skillType === 'SPEAKING' ? (
        <SpeakingRunner exercise={exercise} onExit={requestExit} onBeforeSubmit={finishAiBeforeSubmit} />
      ) : exercise.exerciseType === 'QUIZ' ? (
        <QuizRunner
          exercise={exercise}
          onExit={requestExit}
          finishing={quizSubmitting || submitObj.isPending}
          onFinish={async () => {
            if (quizSubmitting || submitObj.isPending) return
            setQuizSubmitting(true)
            const aiReport = await finishAiBeforeSubmit()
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
                  if (aiReport) {
                    try {
                      sessionStorage.setItem(`ai_report_${submissionId}`, JSON.stringify(aiReport))
                    } catch {
                      // ignore
                    }
                  }
                  navigate(`/submissions/${submissionId}`, { replace: true, state: { aiReport } })
                },
                onError: (err) => {
                  setQuizSubmitting(false)
                  toast.error('Không nộp được bài Quiz', errorMessage(err))
                },
              },
            )
          }}
        />
      ) : (
        <ObjectiveRunner exercise={exercise} onExit={requestExit} onBeforeSubmit={finishAiBeforeSubmit} />
      )}

      {examAiInit && (
        <AiEngagementWidget
          ref={aiWidgetRef}
          variant="floating"
          contentType={exercise.exerciseType === 'FINAL_EXAM' ? 'TEST' : 'PRACTICE'}
          initialAi={examAiInit}
          defaultExpanded={false}
          floatingPositionClass="bottom-20 left-4"
        />
      )}

      <VocabChatWidget
        exerciseId={exercise.id}
        studySessionId={examAiInit?.sessionId}
        bottomOffset={165}
      />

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
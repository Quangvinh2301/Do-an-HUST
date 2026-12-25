import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Plus, Save, Trash2 } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { PageLoader } from '@/components/ui/states'
import { api, errorMessage } from '@/lib/api'
import {
  useCourses,
  useCreateExercise,
  useExerciseManage,
  useUpdateExercise,
} from '@/lib/queries'
import type { ExerciseContent, ExerciseType, QuestionType, SkillType } from '@/lib/types'
import { EXERCISE_TYPE_LABEL, QUESTION_TYPE_LABEL, SKILL_LABEL } from '@/lib/utils'
import { toast } from '@/stores/toast'

interface DraftQuestion {
  questionText: string
  questionType: QuestionType
  explanation: string
  options: { optionText: string; correct: boolean }[]
}

export function TeacherExerciseEditorPage() {
  const { exerciseId } = useParams()
  const isEditMode = Boolean(exerciseId)
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const courses = useCourses()
  const createExercise = useCreateExercise()
  const updateExercise = useUpdateExercise()
  const manageQuery = useExerciseManage(exerciseId)

  const [courseId, setCourseId] = useState(params.get('courseId') ?? '')
  const [lessonId, setLessonId] = useState<string | null>(params.get('lessonId'))
  const [title, setTitle] = useState('')
  const [instruction, setInstruction] = useState('')
  const [skillType, setSkillType] = useState<SkillType>('READING')
  const [exerciseType, setExerciseType] = useState<ExerciseType>('PRACTICE')
  const [timeMinutes, setTimeMinutes] = useState(20)
  const [passageText, setPassageText] = useState('')
  const [audioUrl, setAudioUrl] = useState('')
  const [hydratedId, setHydratedId] = useState<string | null>(null)
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    {
      questionText: '',
      questionType: 'MULTIPLE_CHOICE',
      explanation: '',
      options: [
        { optionText: '', correct: true },
        { optionText: '', correct: false },
      ],
    },
  ])

  useEffect(() => {
    const existing = manageQuery.data
    if (!isEditMode || !existing || hydratedId === existing.id) return
    setHydratedId(existing.id)
    setCourseId(existing.courseId)
    setLessonId(existing.lessonId)
    setTitle(existing.title)
    setInstruction(existing.instruction ?? '')
    setSkillType(existing.skillType)
    setExerciseType(existing.exerciseType)
    setTimeMinutes(
      existing.timeLimit ? Math.max(1, Math.round(existing.timeLimit / 60)) : 20,
    )
    setAudioUrl(existing.audioUrl ?? '')
    const firstGroup = existing.questionGroups[0]
    setPassageText(firstGroup?.passageReference ?? '')
    const loadedQs = [
      ...existing.questionGroups.flatMap((g) => g.questions),
      ...existing.ungroupedQuestions,
    ]
    if (loadedQs.length > 0) {
      setQuestions(
        loadedQs.map((q) => ({
          questionText: q.questionText,
          questionType: q.questionType,
          explanation: q.explanation ?? '',
          options:
            q.options.length > 0
              ? q.options.map((o) => ({
                  optionText: o.optionText,
                  correct: Boolean(o.correct),
                }))
              : [
                  { optionText: '', correct: true },
                  { optionText: '', correct: false },
                ],
        })),
      )
    }
  }, [isEditMode, manageQuery.data, hydratedId])

  if (isEditMode && manageQuery.isLoading) {
    return <PageLoader />
  }

  const selectedCourseId = courseId || courses.data?.[0]?.id || ''

  const addQuestion = () =>
    setQuestions((prev) => [
      ...prev,
      {
        questionText: '',
        questionType: skillType === 'WRITING' ? 'ESSAY' : skillType === 'SPEAKING' ? 'SPEAKING' : 'MULTIPLE_CHOICE',
        explanation: '',
        options: [
          { optionText: '', correct: true },
          { optionText: '', correct: false },
        ],
      },
    ])

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCourseId || !title.trim()) {
      toast.error('Vui lòng chọn khóa học và nhập tiêu đề bài tập')
      return
    }

    let content: ExerciseContent | null = null
    if (skillType === 'READING' && passageText.trim()) {
      content = {
        kind: 'READING',
        title: title.trim(),
        paragraphs: passageText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
      }
    } else if (skillType === 'WRITING') {
      content = {
        kind: 'WRITING',
        taskType: 'TASK_2',
        prompt: instruction.trim() || title.trim(),
        minWords: 250,
      }
    } else if (skillType === 'SPEAKING') {
      content = {
        kind: 'SPEAKING',
        part: 'PART_2',
        prompt: instruction.trim() || title.trim(),
      }
    } else if (skillType === 'LISTENING') {
      content = {
        kind: 'LISTENING',
        title: title.trim(),
        transcript: [{ speaker: 'Speaker', text: instruction.trim() || title.trim() }],
      }
    }

    const isAiSkill = skillType === 'WRITING' || skillType === 'SPEAKING'
    const promptQuestionType: QuestionType = skillType === 'WRITING' ? 'ESSAY' : 'SPEAKING'

    const preparedQuestions = isAiSkill
      ? [
          {
            questionText: instruction.trim() || title.trim(),
            questionType: promptQuestionType,
            explanation: null,
            points: 9,
            ordering: 1,
            options: [],
          },
        ]
      : questions
          .filter((q) => q.questionText.trim())
          .map((q, qi) => ({
            questionText: q.questionText.trim(),
            questionType: q.questionType,
            explanation: q.explanation.trim() || null,
            points: 1,
            ordering: qi + 1,
            options: q.options
              .filter((o) => o.optionText.trim())
              .map((o, oi) => ({
                optionText: o.optionText.trim(),
                correct:
                  q.questionType === 'FILL_IN_BLANK' || q.questionType === 'SHORT_ANSWER'
                    ? true
                    : o.correct,
                point:
                  q.questionType === 'FILL_IN_BLANK' || q.questionType === 'SHORT_ANSWER' || o.correct
                    ? 1
                    : 0,
                ordering: oi + 1,
              })),
          }))

    const payload = {
      courseId: selectedCourseId,
      lessonId: lessonId ?? null,
      title: title.trim(),
      instruction: instruction.trim(),
      exerciseType,
      skillType,
      audioUrl: audioUrl.trim() || null,
      timeLimit: timeMinutes * 60,
      maxAttempts: 5,
      passingScore: isAiSkill || exerciseType === 'FINAL_EXAM' ? 6.0 : 60,
      mandatory: false,
      ordering: 1,
      content,
      questionGroups: [
        {
          groupTitle: isAiSkill ? title.trim() : 'Nhóm câu hỏi 1',
          groupInstruction: instruction.trim() || 'Hoàn thành các câu hỏi dưới đây.',
          passageReference:
            skillType === 'READING' && passageText.trim() ? passageText.trim() : null,
          questionType: isAiSkill
            ? promptQuestionType
            : questions[0]?.questionType ?? 'MULTIPLE_CHOICE',
          ordering: 1,
          questions: preparedQuestions,
        },
      ],
    }

    if (isEditMode && exerciseId) {
      updateExercise.mutate(
        { exerciseId, payload },
        {
          onSuccess: (updated) => {
            toast.success('Đã cập nhật bài tập thành công!')
            navigate(`/teacher/courses/${updated.courseId}`)
          },
          onError: (err) => toast.error('Không thể cập nhật bài tập', errorMessage(err)),
        },
      )
      return
    }

    createExercise.mutate(payload, {
      onSuccess: (created) => {
        toast.success('Đã tạo bài tập mới thành công!')
        navigate(`/teacher/courses/${created.courseId}`)
      },
      onError: (err) => toast.error('Không thể tạo bài tập', errorMessage(err)),
    })
  }

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <PageTitle
        title={isEditMode ? 'Chỉnh sửa bài tập & Đề thi' : 'Soạn bài tập & Đề thi mới'}
        subtitle="Thiết lập thông tin kỹ năng, nội dung bài đọc/đề bài và danh sách câu hỏi."
        actions={
          <Button type="submit" loading={createExercise.isPending || updateExercise.isPending}>
            <Save /> {isEditMode ? 'Lưu thay đổi' : 'Lưu & Xuất bản bài tập'}
          </Button>
        }
      />

      <div className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Thuộc khóa học" htmlFor="ex-course">
            <Select
              id="ex-course"
              className="w-full"
              value={selectedCourseId}
              disabled={isEditMode}
              onChange={(e) => setCourseId(e.target.value)}
            >
              {(courses.data ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Tiêu đề bài tập" htmlFor="ex-title">
            <Input
              id="ex-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Reading Test 2 — Renewable Energy"
              required
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Kỹ năng" htmlFor="ex-skill">
            <Select
              id="ex-skill"
              className="w-full"
              value={skillType}
              onChange={(e) => setSkillType(e.target.value as SkillType)}
            >
              {(['LISTENING', 'READING', 'WRITING', 'SPEAKING'] as SkillType[]).map((sk) => (
                <option key={sk} value={sk}>
                  {SKILL_LABEL[sk]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Loại bài" htmlFor="ex-type">
            <Select
              id="ex-type"
              className="w-full"
              value={exerciseType}
              onChange={(e) => setExerciseType(e.target.value as ExerciseType)}
            >
              {(['PRACTICE', 'QUIZ', 'FINAL_EXAM'] as ExerciseType[]).map((t) => (
                <option key={t} value={t}>
                  {EXERCISE_TYPE_LABEL[t]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Thời lượng (phút)" htmlFor="ex-time">
            <Input
              id="ex-time"
              type="number"
              min={1}
              value={timeMinutes}
              onChange={(e) => setTimeMinutes(Number(e.target.value) || 20)}
            />
          </Field>
        </div>

        <Field label="Hướng dẫn / Đề bài" htmlFor="ex-inst">
          <Textarea
            id="ex-inst"
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="Nhập hướng dẫn làm bài hoặc đề bài Writing/Speaking..."
          />
        </Field>

        {skillType === 'READING' && (
          <Field
            label="Nội dung bài đọc (tách đoạn bằng dòng trống)"
            htmlFor="ex-passage"
          >
            <Textarea
              id="ex-passage"
              className="min-h-[160px]"
              value={passageText}
              onChange={(e) => setPassageText(e.target.value)}
              placeholder="Dán nội dung bài đọc học thuật tiếng Anh tại đây..."
            />
          </Field>
        )}

        {skillType === 'LISTENING' && (
          <Field label="URL Audio Listening (hoặc tải tệp MP3/WAV từ máy)" htmlFor="ex-audio">
            <div className="flex gap-2">
              <Input
                id="ex-audio"
                value={audioUrl}
                onChange={(e) => setAudioUrl(e.target.value)}
                placeholder="https://... hoặc /api/v1/media/audio/..."
              />
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border bg-muted/50 px-3 text-xs font-semibold hover:bg-muted">
                Tải MP3/WAV
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    try {
                      const res = await api.uploadMedia(file, 'audio')
                      setAudioUrl(res.url)
                      toast.success('Đã tải file audio lên hệ thống')
                    } catch (err) {
                      toast.error('Không thể tải file audio', errorMessage(err))
                    } finally {
                      e.target.value = ''
                    }
                  }}
                />
              </label>
            </div>
          </Field>
        )}
      </div>

      {/* Question Builder */}
      {skillType !== 'WRITING' && skillType !== 'SPEAKING' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Danh sách câu hỏi ({questions.length})</h2>
            <Button type="button" variant="lavender" size="sm" onClick={addQuestion}>
              <Plus /> Thêm câu hỏi
            </Button>
          </div>

          {questions.map((q, qi) => (
            <div key={qi} className="card space-y-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="primary">Câu {qi + 1}</Badge>
                <div className="flex items-center gap-2">
                  <Select
                    value={q.questionType}
                    onChange={(e) => {
                      const val = e.target.value as QuestionType
                      setQuestions((prev) =>
                        prev.map((item, idx) => (idx === qi ? { ...item, questionType: val } : item)),
                      )
                    }}
                  >
                    {(
                      [
                        'MULTIPLE_CHOICE',
                        'TRUE_FALSE_NOT_GIVEN',
                        'FILL_IN_BLANK',
                        'SHORT_ANSWER',
                      ] as QuestionType[]
                    ).map((qt) => (
                      <option key={qt} value={qt}>
                        {QUESTION_TYPE_LABEL[qt]}
                      </option>
                    ))}
                  </Select>
                  {questions.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-danger"
                      onClick={() => setQuestions(questions.filter((_, idx) => idx !== qi))}
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
              </div>

              <Input
                value={q.questionText}
                onChange={(e) => {
                  const val = e.target.value
                  setQuestions((prev) =>
                    prev.map((item, idx) => (idx === qi ? { ...item, questionText: val } : item)),
                  )
                }}
                placeholder="Nhập nội dung câu hỏi..."
              />

              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  Đáp án (đánh dấu đáp án đúng):
                </p>
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${qi}`}
                      checked={opt.correct}
                      onChange={() => {
                        setQuestions((prev) =>
                          prev.map((item, idx) =>
                            idx === qi
                              ? {
                                  ...item,
                                  options: item.options.map((o, oIdx) => ({
                                    ...o,
                                    correct: oIdx === oi,
                                  })),
                                }
                              : item,
                          ),
                        )
                      }}
                    />
                    <Input
                      value={opt.optionText}
                      onChange={(e) => {
                        const val = e.target.value
                        setQuestions((prev) =>
                          prev.map((item, idx) =>
                            idx === qi
                              ? {
                                  ...item,
                                  options: item.options.map((o, oIdx) =>
                                    oIdx === oi ? { ...o, optionText: val } : o,
                                  ),
                                }
                              : item,
                          ),
                        )
                      }}
                      placeholder={`Lựa chọn ${oi + 1}`}
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setQuestions((prev) =>
                      prev.map((item, idx) =>
                        idx === qi
                          ? { ...item, options: [...item.options, { optionText: '', correct: false }] }
                          : item,
                      ),
                    )
                  }}
                >
                  <Plus /> Thêm lựa chọn
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </form>
  )
}

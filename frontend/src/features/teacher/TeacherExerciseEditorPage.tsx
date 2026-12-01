import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Save, Trash2 } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { errorMessage } from '@/lib/api'
import { useCourses, useCreateExercise } from '@/lib/queries'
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
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const courses = useCourses()
  const createExercise = useCreateExercise()

  const [courseId, setCourseId] = useState(params.get('courseId') ?? '')
  const lessonId = params.get('lessonId')
  const [title, setTitle] = useState('')
  const [instruction, setInstruction] = useState('')
  const [skillType, setSkillType] = useState<SkillType>('READING')
  const [exerciseType, setExerciseType] = useState<ExerciseType>('PRACTICE')
  const [timeMinutes, setTimeMinutes] = useState(20)
  const [passageText, setPassageText] = useState('')
  const [audioUrl, setAudioUrl] = useState('')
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

    createExercise.mutate(
      {
        courseId: selectedCourseId,
        lessonId: lessonId ?? null,
        title: title.trim(),
        instruction: instruction.trim(),
        exerciseType,
        skillType,
        audioUrl: audioUrl.trim() || null,
        timeLimit: timeMinutes * 60,
        maxAttempts: 5,
        passingScore: isAiSkill ? 6.0 : 60,
        mandatory: false,
        ordering: 1,
        content,
        questionGroups: [
          {
            groupTitle: isAiSkill ? title.trim() : 'Nhóm câu hỏi 1',
            groupInstruction: instruction.trim() || 'Hoàn thành các câu hỏi dưới đây.',
            passageReference: skillType === 'READING' && passageText.trim() ? passageText.trim() : null,
            questionType: isAiSkill ? promptQuestionType : questions[0]?.questionType ?? 'MULTIPLE_CHOICE',
            ordering: 1,
            questions: preparedQuestions,
          },
        ],
      },
      {
        onSuccess: (created) => {
          toast.success('Đã tạo bài tập mới thành công!')
          navigate(`/teacher/courses/${created.courseId}`)
        },
        onError: (err) => toast.error('Không thể tạo bài tập', errorMessage(err)),
      },
    )
  }

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <PageTitle
        title="Soạn bài tập & Đề thi mới"
        subtitle="Thiết lập thông tin kỹ năng, nội dung bài đọc/đề bài và danh sách câu hỏi."
        actions={
          <Button type="submit" loading={createExercise.isPending}>
            <Save /> Lưu & Xuất bản bài tập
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
          <Field label="URL Audio (tùy chọn)" htmlFor="ex-audio">
            <Input
              id="ex-audio"
              value={audioUrl}
              onChange={(e) => setAudioUrl(e.target.value)}
              placeholder="https://..."
            />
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
                      const next = [...questions]
                      next[qi].questionType = e.target.value as QuestionType
                      setQuestions(next)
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
                  const next = [...questions]
                  next[qi].questionText = e.target.value
                  setQuestions(next)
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
                        const next = [...questions]
                        next[qi].options = next[qi].options.map((o, idx) => ({
                          ...o,
                          correct: idx === oi,
                        }))
                        setQuestions(next)
                      }}
                    />
                    <Input
                      value={opt.optionText}
                      onChange={(e) => {
                        const next = [...questions]
                        next[qi].options[oi].optionText = e.target.value
                        setQuestions(next)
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
                    const next = [...questions]
                    next[qi].options.push({ optionText: '', correct: false })
                    setQuestions(next)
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

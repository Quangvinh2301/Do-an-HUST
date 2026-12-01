import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ErrorState, PageLoader } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { useExercisePractice, useSubmission } from '@/lib/queries'
import type { AnswerDetail, Answers } from '@/lib/types'
import { SplitPaneRunner } from '../runner/test/SplitPaneRunner'

export function ReviewPage() {
  const { submissionId } = useParams()
  const navigate = useNavigate()
  const subQuery = useSubmission(submissionId)
  const exQuery = useExercisePractice(subQuery.data?.exerciseId)

  if (subQuery.isLoading || exQuery.isLoading) return <PageLoader />
  if (subQuery.error || !subQuery.data || exQuery.error || !exQuery.data) {
    return (
      <div className="p-6">
        <ErrorState
          message={errorMessage(subQuery.error ?? exQuery.error)}
          onRetry={() => subQuery.refetch()}
        />
      </div>
    )
  }

  const sub = subQuery.data
  const answers: Answers = {}
  const results: Record<string, AnswerDetail> = {}
  for (const a of sub.answers) {
    results[a.questionId] = a
    answers[a.questionId] = a.selectedOptions.length
      ? a.selectedOptions.length > 1
        ? a.selectedOptions
        : a.selectedOptions[0]
      : a.answerText ?? ''
  }

  return (
    <SplitPaneRunner
      exercise={exQuery.data}
      mode="review"
      answers={answers}
      highlights={[]}
      onHighlightsChange={() => {}}
      results={results}
      onExit={() => navigate(`/submissions/${sub.id}`)}
      finalAction={
        <Button size="sm" asChild>
          <Link to={`/submissions/${sub.id}`}>Về trang kết quả</Link>
        </Button>
      }
    />
  )
}

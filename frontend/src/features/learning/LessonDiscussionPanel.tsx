import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { MessageSquare, Reply, Send } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/input'
import { api, errorMessage } from '@/lib/api'
import { useLessonDiscussions } from '@/lib/queries'
import { formatDateTime, ROLE_LABEL } from '@/lib/utils'
import { toast } from '@/stores/toast'

export function LessonDiscussionPanel({ lessonId }: { lessonId: string }) {
  const qc = useQueryClient()
  const { data = [], isLoading } = useLessonDiscussions(lessonId)
  const [content, setContent] = useState('')
  const [replyTo, setReplyTo] = useState<{ id: string; author: string } | null>(null)
  const [posting, setPosting] = useState(false)

  const roots = data.filter((d) => !d.parentId)
  const repliesByParent = data.reduce<Record<string, typeof data>>((acc, item) => {
    if (item.parentId) {
      ;(acc[item.parentId] ??= []).push(item)
    }
    return acc
  }, {})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    setPosting(true)
    try {
      await api.postLessonDiscussion(lessonId, {
        parentId: replyTo?.id ?? null,
        content: content.trim(),
      })
      setContent('')
      setReplyTo(null)
      qc.invalidateQueries({ queryKey: ['lesson-discussions', lessonId] })
      toast.success('Đã gửi câu hỏi / bình luận')
    } catch (err) {
      toast.error('Không gửi được bình luận', errorMessage(err))
    } finally {
      setPosting(false)
    }
  }

  return (
    <section className="card space-y-5 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-5 text-primary" />
          <h2 className="text-base font-bold">Hỏi đáp &amp; Thảo luận bài học ({data.length})</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {replyTo && (
          <div className="flex items-center justify-between rounded-xl bg-primary-soft/60 px-3 py-1.5 text-xs text-primary">
            <span>
              Đang trả lời <strong>{replyTo.author}</strong>
            </span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="font-bold hover:underline"
            >
              Hủy
            </button>
          </div>
        )}
        <Textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={
            replyTo
              ? `Nhập câu trả lời cho ${replyTo.author}...`
              : 'Đặt câu hỏi về nội dung bài học, ngữ pháp hoặc chiến thuật làm bài...'
          }
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" loading={posting} disabled={!content.trim()}>
            <Send className="size-3.5" /> {replyTo ? 'Gửi trả lời' : 'Gửi câu hỏi'}
          </Button>
        </div>
      </form>

      {isLoading ? (
        <p className="text-xs text-muted-foreground">Đang tải thảo luận...</p>
      ) : roots.length === 0 ? (
        <p className="rounded-xl bg-muted/40 p-4 text-center text-xs text-muted-foreground">
          Chưa có câu hỏi nào cho bài học này. Hãy là người đầu tiên đặt câu hỏi!
        </p>
      ) : (
        <div className="space-y-4">
          {roots.map((root) => (
            <div key={root.id} className="space-y-3 rounded-2xl border bg-muted/20 p-4">
              <div className="flex items-start gap-3">
                <Avatar name={root.userFullName} src={root.userAvatarUrl} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold">{root.userFullName}</span>
                    {root.userRole !== 'STUDENT' && (
                      <Badge tone="primary">{ROLE_LABEL[root.userRole]}</Badge>
                    )}
                    <span className="text-[11px] text-muted-foreground">
                      {formatDateTime(root.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                    {root.content}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReplyTo({ id: root.id, author: root.userFullName })}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <Reply className="size-3.5" /> Trả lời
                  </button>
                </div>
              </div>

              {(repliesByParent[root.id] ?? []).length > 0 && (
                <div className="ml-8 space-y-2.5 border-l-2 border-primary/20 pl-4">
                  {(repliesByParent[root.id] ?? []).map((rep) => (
                    <div key={rep.id} className="flex items-start gap-2.5 rounded-xl bg-surface p-3">
                      <Avatar name={rep.userFullName} src={rep.userAvatarUrl} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold">{rep.userFullName}</span>
                          {rep.userRole !== 'STUDENT' && (
                            <Badge tone="info">{ROLE_LABEL[rep.userRole]}</Badge>
                          )}
                          <span className="text-[11px] text-muted-foreground">
                            {formatDateTime(rep.createdAt)}
                          </span>
                        </div>
                        <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-foreground">
                          {rep.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

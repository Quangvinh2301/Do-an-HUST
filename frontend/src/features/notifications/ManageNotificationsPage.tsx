import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Mail,
  RefreshCw,
  Send,
  Users,
} from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import {
  useCourses,
  useManageAllStudents,
  useManageCourseStudents,
  useRetryNotificationEmail,
  useSendNotification,
  useSentNotifications,
} from '@/lib/queries'
import type { EmailStatus, NotificationTargetScope } from '@/lib/types'
import { formatDateTime } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

const EMAIL_STATUS_BADGE: Record<
  EmailStatus,
  { label: string; tone: 'muted' | 'info' | 'success-soft' | 'danger' | 'warning' }
> = {
  NONE: { label: 'Chỉ trên web', tone: 'muted' },
  PENDING: { label: 'Đang gửi Gmail', tone: 'info' },
  SENT: { label: 'Đã gửi Gmail', tone: 'success-soft' },
  FAILED: { label: 'Lỗi gửi Gmail', tone: 'danger' },
  SKIPPED: { label: 'Đã bỏ qua Gmail', tone: 'warning' },
}

export function ManageNotificationsPage() {
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === 'ADMIN'
  const [searchParams] = useSearchParams()
  const initialCourseId = searchParams.get('courseId') ?? ''

  const [targetScope, setTargetScope] =
    useState<NotificationTargetScope>('COURSE_STUDENTS')
  const [courseId, setCourseId] = useState(initialCourseId)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [actionUrl, setActionUrl] = useState('')
  const [sendEmail, setSendEmail] = useState(true)

  const coursesQuery = useCourses()
  const allCourses = coursesQuery.data ?? []
  const manageableCourses = isAdmin
    ? allCourses
    : allCourses.filter((c) => c.teacherId === user?.id)

  useEffect(() => {
    if (!courseId && manageableCourses.length > 0) {
      setCourseId(manageableCourses[0].id)
    }
  }, [courseId, manageableCourses])

  useEffect(() => {
    setSelectedIds(new Set())
  }, [courseId, targetScope])

  const courseStudentsQuery = useManageCourseStudents(
    targetScope === 'SPECIFIC_USERS' && courseId ? courseId : undefined,
  )
  const allStudentsQuery = useManageAllStudents(
    isAdmin && targetScope === 'SPECIFIC_USERS' && !courseId,
  )

  const studentOptions =
    courseId || !isAdmin
      ? courseStudentsQuery.data ?? []
      : allStudentsQuery.data ?? []

  const sentQuery = useSentNotifications()
  const sendMutation = useSendNotification()
  const retryMutation = useRetryNotificationEmail()

  const toggleStudent = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !message.trim()) {
      toast.error('Vui lòng nhập tiêu đề và nội dung thông báo')
      return
    }
    if (targetScope === 'COURSE_STUDENTS' && !courseId) {
      toast.error('Vui lòng chọn khóa học')
      return
    }
    if (targetScope === 'SPECIFIC_USERS' && selectedIds.size === 0) {
      toast.error('Vui lòng chọn ít nhất một học viên')
      return
    }

    try {
      const res = await sendMutation.mutateAsync({
        targetScope,
        courseId: targetScope === 'ALL_STUDENTS' ? null : courseId || null,
        recipientIds:
          targetScope === 'SPECIFIC_USERS' ? Array.from(selectedIds) : undefined,
        title: title.trim(),
        message: message.trim(),
        actionUrl: actionUrl.trim() || null,
        sendEmail,
      })
      toast.success(
        `Đã gửi thông báo tới ${res.recipientCount} học viên` +
          (sendEmail ? ` (${res.emailsQueued} email đang gửi, ${res.emailsSkipped} bỏ qua)` : ''),
      )
      setTitle('')
      setMessage('')
      setActionUrl('')
      setSelectedIds(new Set())
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const handleRetryEmail = async (notificationId: string) => {
    try {
      const updated = await retryMutation.mutateAsync(notificationId)
      if (updated.emailStatus === 'SENT') {
        toast.success('Đã gửi lại Gmail thành công!')
      } else {
        toast.info(
          `Trạng thái sau khi thử lại: ${EMAIL_STATUS_BADGE[updated.emailStatus].label}`,
          updated.emailError ?? undefined,
        )
      }
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const sentList = sentQuery.data ?? []

  return (
    <div className="space-y-8">
      <PageTitle
        title="Gửi Thông báo & Gmail cho Học viên"
        subtitle={
          isAdmin
            ? 'Gửi thông báo tới toàn bộ hệ thống, theo khóa học hoặc học viên cụ thể kèm trạng thái gửi Gmail.'
            : 'Gửi nhắc nhở học tập, thông báo lịch học & Gmail cho học viên trong các khóa học bạn phụ trách.'
        }
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Compose Form */}
        <form
          onSubmit={handleSubmit}
          className="card space-y-4 p-6 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Send className="size-5 text-primary" /> Soạn thông báo mới
          </h2>

          <Field label="Phạm vi người nhận" htmlFor="notif-scope">
            <Select
              id="notif-scope"
              value={targetScope}
              onChange={(e) =>
                setTargetScope(e.target.value as NotificationTargetScope)
              }
              className="w-full"
            >
              <option value="COURSE_STUDENTS">Toàn bộ học viên trong khóa học</option>
              <option value="SPECIFIC_USERS">Chọn từng học viên cụ thể</option>
              {isAdmin && (
                <option value="ALL_STUDENTS">Toàn bộ học viên hệ thống</option>
              )}
            </Select>
          </Field>

          {targetScope !== 'ALL_STUDENTS' && (
            <Field label="Khóa học" htmlFor="notif-course">
              <Select
                id="notif-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full"
              >
                {isAdmin && targetScope === 'SPECIFIC_USERS' && (
                  <option value="">-- Tất cả học viên hệ thống --</option>
                )}
                {manageableCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </Field>
          )}

          {targetScope === 'SPECIFIC_USERS' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="size-3.5" /> Chọn học viên ({selectedIds.size} đã chọn)
                </span>
                {studentOptions.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIds(
                        selectedIds.size === studentOptions.length
                          ? new Set()
                          : new Set(studentOptions.map((s) => s.userId)),
                      )
                    }
                    className="text-primary hover:underline"
                  >
                    {selectedIds.size === studentOptions.length ? 'Bỏ chọn hết' : 'Chọn tất cả'}
                  </button>
                )}
              </div>

              <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border bg-muted/20 p-2.5">
                {courseStudentsQuery.isLoading || allStudentsQuery.isLoading ? (
                  <Skeleton className="h-20" />
                ) : studentOptions.length === 0 ? (
                  <p className="py-3 text-center text-xs text-muted-foreground">
                    Chưa có học viên nào trong lựa chọn này.
                  </p>
                ) : (
                  studentOptions.map((st) => (
                    <label
                      key={st.userId}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-surface"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(st.userId)}
                          onChange={() => toggleStudent(st.userId)}
                          className="size-4 rounded border accent-primary"
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">
                            {st.fullName}
                          </span>
                          <span className="block truncate text-[11px] text-muted-foreground">
                            {st.email}
                          </span>
                        </span>
                      </span>
                      {st.progressPercentage !== null && (
                        <Badge tone="muted">{st.progressPercentage}%</Badge>
                      )}
                    </label>
                  ))
                )}
              </div>
            </div>
          )}

          <Field label="Tiêu đề thông báo" htmlFor="notif-title">
            <Input
              id="notif-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Nhắc lịch làm bài Reading Quiz tuần 4"
              required
            />
          </Field>

          <Field label="Nội dung chi tiết" htmlFor="notif-msg">
            <Textarea
              id="notif-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Nhập nội dung lời nhắn gửi tới học viên..."
              required
            />
          </Field>

          <Field
            label="Đường dẫn mở nhanh trên web (tùy chọn)"
            htmlFor="notif-url"
            hint="Để trống sẽ tự dẫn về trang khóa học tương ứng."
          >
            <Input
              id="notif-url"
              value={actionUrl}
              onChange={(e) => setActionUrl(e.target.value)}
              placeholder="/courses/..."
            />
          </Field>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border bg-primary-soft/30 px-3.5 py-2.5 text-sm font-semibold">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
              className="size-4 rounded border accent-primary"
            />
            <Mail className="size-4 text-primary" />
            <span>Đồng thời gửi Gmail tới hộp thư học viên</span>
          </label>

          <Button
            type="submit"
            className="w-full"
            loading={sendMutation.isPending}
          >
            <Send /> Gửi thông báo ngay
          </Button>
        </form>

        {/* Sent History & Gmail Status */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Lịch sử đã gửi & Trạng thái Gmail</h2>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => sentQuery.refetch()}
            >
              <RefreshCw className="size-3.5" /> Làm mới
            </Button>
          </div>

          {sentQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          ) : sentQuery.isError ? (
            <ErrorState
              message={errorMessage(sentQuery.error)}
              onRetry={() => sentQuery.refetch()}
            />
          ) : sentList.length === 0 ? (
            <EmptyState
              icon={Mail}
              title="Chưa có thông báo nào được gửi"
              description="Các thông báo bạn gửi cho học viên và trạng thái gửi Gmail sẽ được thống kê tại đây."
            />
          ) : (
            <div className="space-y-3">
              {sentList.map((item) => {
                const badge = EMAIL_STATUS_BADGE[item.emailStatus]
                return (
                  <div key={item.id} className="card space-y-2 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Người nhận:{' '}
                          <strong className="text-foreground">
                            {item.recipientName ?? 'Học viên'}
                          </strong>{' '}
                          ({item.recipientEmail})
                          {item.courseTitle ? ` · ${item.courseTitle}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                        {(item.emailStatus === 'FAILED' ||
                          item.emailStatus === 'SKIPPED') && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            loading={retryMutation.isPending}
                            onClick={() => handleRetryEmail(item.id)}
                          >
                            <RefreshCw className="size-3.5" /> Gửi lại
                          </Button>
                        )}
                      </div>
                    </div>

                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {item.message}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <span>{formatDateTime(item.createdAt)}</span>
                      {item.emailError && (
                        <span className="truncate text-danger">{item.emailError}</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

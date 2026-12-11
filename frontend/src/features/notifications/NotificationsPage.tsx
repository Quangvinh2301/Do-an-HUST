import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  Clock,
  GraduationCap,
  Mail,
  Megaphone,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import {
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationPreferences,
  useNotifications,
  useUpdateNotificationPreferences,
} from '@/lib/queries'
import type {
  NotificationItem,
  NotificationType,
  UpdateNotificationPreferencesPayload,
} from '@/lib/types'
import { cn, formatDateTime } from '@/lib/utils'
import { toast } from '@/stores/toast'

type Tab = 'list' | 'settings'

function TypeMeta({ type }: { type: NotificationType }) {
  switch (type) {
    case 'COURSE_ENROLLED':
      return {
        label: 'Đăng ký khóa học',
        icon: BookOpen,
        tone: 'lavender' as const,
      }
    case 'SUBMISSION_GRADED':
      return {
        label: 'Kết quả chấm bài',
        icon: Award,
        tone: 'success-soft' as const,
      }
    case 'FINAL_EXAM_UNLOCKED':
      return {
        label: 'Mở khóa Final Exam',
        icon: Sparkles,
        tone: 'warning' as const,
      }
    case 'FINAL_EXAM_RESULT':
      return {
        label: 'Kết quả Final Exam',
        icon: GraduationCap,
        tone: 'primary' as const,
      }
    case 'DEADLINE_REMINDER':
      return {
        label: 'Nhắc hạn nộp bài',
        icon: Clock,
        tone: 'danger' as const,
      }
    default:
      return {
        label: type === 'SYSTEM_ANNOUNCEMENT' ? 'Thông báo hệ thống' : 'Thông báo giảng viên',
        icon: Megaphone,
        tone: 'info' as const,
      }
  }
}

export function NotificationsPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('list')
  const [unreadOnly, setUnreadOnly] = useState(false)

  const listQuery = useNotifications(unreadOnly)
  const prefsQuery = useNotificationPreferences()

  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()
  const deleteNotif = useDeleteNotification()
  const updatePrefs = useUpdateNotificationPreferences()

  const items = listQuery.data ?? []
  const prefs = prefsQuery.data

  const handleOpen = (item: NotificationItem) => {
    if (!item.read) {
      markRead.mutate(item.id)
    }
    if (item.actionUrl) {
      navigate(item.actionUrl)
    }
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    try {
      await deleteNotif.mutateAsync(id)
      toast.success('Đã xóa thông báo')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const handleTogglePref = async (
    key: keyof UpdateNotificationPreferencesPayload,
    nextVal: boolean,
  ) => {
    try {
      await updatePrefs.mutateAsync({ [key]: nextVal })
      toast.success('Đã lưu cài đặt nhận Gmail')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <div className="space-y-6">
      <PageTitle
        title="Trung tâm Thông báo"
        subtitle="Theo dõi kết quả chấm điểm AI, lịch nhắc bài tập, thông báo từ giảng viên và cài đặt nhận Gmail."
        actions={
          tab === 'list' &&
          items.some((n) => !n.read) && (
            <Button
              variant="outline"
              loading={markAllRead.isPending}
              onClick={() =>
                markAllRead.mutate(undefined, {
                  onSuccess: () => toast.success('Đã đánh dấu tất cả là đã đọc'),
                })
              }
            >
              <CheckCheck /> Đánh dấu tất cả đã đọc
            </Button>
          )
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-2xl border bg-surface p-1">
          <button
            type="button"
            onClick={() => setTab('list')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
              tab === 'list'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Bell className="size-4" />
            Thông báo của tôi
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
              tab === 'settings'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Settings className="size-4" />
            Cài đặt nhận Gmail
          </button>
        </div>

        {tab === 'list' && (
          <div className="inline-flex rounded-xl border bg-surface p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setUnreadOnly(false)}
              className={cn(
                'rounded-lg px-3 py-1.5 transition-colors',
                !unreadOnly ? 'bg-primary-soft text-primary' : 'text-muted-foreground',
              )}
            >
              Tất cả
            </button>
            <button
              type="button"
              onClick={() => setUnreadOnly(true)}
              className={cn(
                'rounded-lg px-3 py-1.5 transition-colors',
                unreadOnly ? 'bg-primary-soft text-primary' : 'text-muted-foreground',
              )}
            >
              Chưa đọc
            </button>
          </div>
        )}
      </div>

      {tab === 'list' ? (
        listQuery.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : listQuery.isError ? (
          <ErrorState
            message={errorMessage(listQuery.error)}
            onRetry={() => listQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title={unreadOnly ? 'Không có thông báo chưa đọc' : 'Chưa có thông báo nào'}
            description="Mọi thông báo về kết quả chấm bài, nhắc hạn nộp và tin nhắn giảng viên sẽ xuất hiện tại đây."
          />
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const meta = TypeMeta({ type: item.type })
              const Icon = meta.icon
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleOpen(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleOpen(item)
                    }
                  }}
                  className={cn(
                    'card flex cursor-pointer items-start justify-between gap-4 p-5 transition-all hover:border-primary/40 hover:shadow-sm',
                    !item.read && 'border-l-4 border-l-primary bg-primary-soft/15',
                  )}
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-muted/70">
                      <Icon className="size-5 text-primary" />
                    </div>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {item.courseTitle && (
                          <Badge tone="muted">{item.courseTitle}</Badge>
                        )}
                        {item.emailStatus === 'SENT' && (
                          <Badge tone="success-soft">
                            <Mail className="size-3" /> Đã gửi Gmail
                          </Badge>
                        )}
                        {!item.read && (
                          <span className="inline-block size-2 rounded-full bg-primary" />
                        )}
                      </div>

                      <h3 className="text-base font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="whitespace-pre-line text-sm text-muted-foreground">
                        {item.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Từ: <strong>{item.senderName}</strong> · {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Xóa thông báo"
                    onClick={(e) => handleDelete(e, item.id)}
                  >
                    <Trash2 className="size-4 text-muted-foreground hover:text-danger" />
                  </Button>
                </div>
              )
            })}
          </div>
        )
      ) : prefsQuery.isLoading ? (
        <Skeleton className="h-64" />
      ) : prefsQuery.isError || !prefs ? (
        <ErrorState
          message={errorMessage(prefsQuery.error)}
          onRetry={() => prefsQuery.refetch()}
        />
      ) : (
        <div className="card space-y-5 p-6">
          <div
            className={cn(
              'flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm',
              prefs.mailServiceEnabled
                ? 'border-success/40 bg-success-soft/25 text-foreground'
                : 'border-warning/40 bg-warning-soft/25 text-foreground',
            )}
          >
            <div className="flex items-center gap-3">
              <Mail className="size-5 shrink-0 text-primary" />
              <div>
                <p className="font-bold">
                  {prefs.mailServiceEnabled
                    ? 'Dịch vụ gửi Gmail đang hoạt động'
                    : 'Dịch vụ Gmail server đang ở chế độ tắt (MAIL_ENABLED=false)'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {prefs.mailServiceEnabled
                    ? 'Bạn có thể tùy chọn loại thông báo muốn nhận qua Gmail bên dưới.'
                    : 'Thông báo vẫn hiển thị đầy đủ trên web; bật MAIL_ENABLED=true trên backend để gửi mail thật.'}
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y">
            {(
              [
                {
                  key: 'emailEnabled',
                  title: 'Cho phép gửi thông báo qua Gmail',
                  desc: 'Công tắc tổng bật/tắt toàn bộ email từ hệ thống IELTS HUST.',
                  checked: prefs.emailEnabled,
                },
                {
                  key: 'emailOnGraded',
                  title: 'Kết quả chấm điểm & Final Exam',
                  desc: 'Nhận email ngay khi bài Listening/Reading/Writing/Speaking được chấm xong.',
                  checked: prefs.emailOnGraded,
                },
                {
                  key: 'emailOnAnnouncement',
                  title: 'Thông báo từ Giảng viên & Hệ thống',
                  desc: 'Nhận email khi giảng viên gửi nhắc nhở hoặc tài liệu lớp học.',
                  checked: prefs.emailOnAnnouncement,
                },
                {
                  key: 'emailOnDeadline',
                  title: 'Nhắc hạn nộp bài & Mở khóa Final Exam',
                  desc: 'Nhắc trước 24h với bài tập sắp hết hạn và báo khi đủ điều kiện thi cuối khóa.',
                  checked: prefs.emailOnDeadline,
                },
                {
                  key: 'emailOnEnrollment',
                  title: 'Xác nhận đăng ký khóa học',
                  desc: 'Email chào mừng và hướng dẫn bắt đầu khi bạn đăng ký khóa học mới.',
                  checked: prefs.emailOnEnrollment,
                },
              ] as const
            ).map((row) => (
              <label
                key={row.key}
                className="flex cursor-pointer items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="text-sm font-bold text-foreground">{row.title}</p>
                  <p className="text-xs text-muted-foreground">{row.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={row.checked}
                  disabled={updatePrefs.isPending}
                  onChange={(e) => handleTogglePref(row.key, e.target.checked)}
                  className="size-5 rounded border accent-primary"
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

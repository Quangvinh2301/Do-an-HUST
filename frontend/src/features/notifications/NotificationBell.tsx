import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  Clock,
  GraduationCap,
  Mail,
  Megaphone,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/menu'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from '@/lib/queries'
import type { NotificationItem, NotificationType } from '@/lib/types'
import { cn, formatDateTime } from '@/lib/utils'

function NotificationTypeIcon({ type }: { type: NotificationType }) {
  switch (type) {
    case 'COURSE_ENROLLED':
      return <BookOpen className="size-4 text-primary" />
    case 'SUBMISSION_GRADED':
      return <Award className="size-4 text-success" />
    case 'FINAL_EXAM_UNLOCKED':
      return <Sparkles className="size-4 text-amber-500" />
    case 'FINAL_EXAM_RESULT':
      return <GraduationCap className="size-4 text-primary" />
    case 'DEADLINE_REMINDER':
      return <Clock className="size-4 text-danger" />
    default:
      return <Megaphone className="size-4 text-info" />
  }
}

export function NotificationBell({
  viewAllTo = '/notifications',
}: {
  viewAllTo?: string
}) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const countQuery = useUnreadNotificationCount()
  const listQuery = useNotifications(false)
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()

  const unread = countQuery.data ?? 0
  const items = (listQuery.data ?? []).slice(0, 5)

  const handleOpenItem = (item: NotificationItem) => {
    if (!item.read) {
      markRead.mutate(item.id)
    }
    setOpen(false)
    if (item.actionUrl) {
      navigate(item.actionUrl)
    } else {
      navigate(viewAllTo)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full text-muted-foreground hover:text-foreground"
          aria-label="Thông báo"
        >
          <Bell />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 sm:w-96">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm font-bold">Thông báo học tập</p>
            <p className="text-[11px] text-muted-foreground">
              {unread > 0 ? `${unread} thông báo chưa đọc` : 'Bạn đã đọc hết thông báo'}
            </p>
          </div>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markAllRead.mutate()}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-primary-soft/60"
            >
              <CheckCheck className="size-3.5" /> Đọc tất cả
            </button>
          )}
        </div>

        <div className="max-h-80 divide-y overflow-y-auto">
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-muted-foreground">
              Chưa có thông báo nào.
            </p>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenItem(item)}
                className={cn(
                  'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60',
                  !item.read && 'bg-primary-soft/20',
                )}
              >
                <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted/80">
                  <NotificationTypeIcon type={item.type} />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={cn(
                        'line-clamp-1 text-xs',
                        !item.read ? 'font-bold text-foreground' : 'font-semibold text-muted-foreground',
                      )}
                    >
                      {item.title}
                    </p>
                    {!item.read && (
                      <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                    {item.message}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                    <span>{formatDateTime(item.createdAt)}</span>
                    {item.emailStatus === 'SENT' && (
                      <span className="inline-flex items-center gap-0.5 font-semibold text-success">
                        <Mail className="size-2.5" /> Gmail
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="border-t px-4 py-2.5 text-center">
          <Link
            to={viewAllTo}
            onClick={() => setOpen(false)}
            className="text-xs font-bold text-primary hover:underline"
          >
            Xem tất cả thông báo & cài đặt Gmail →
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  )
}

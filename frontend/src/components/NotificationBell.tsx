import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Bell, CheckCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/menu'
import { api } from '@/lib/api'
import { useNotifications } from '@/lib/queries'
import { cn, formatDateTime } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

export function NotificationBell() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const { data } = useNotifications(Boolean(user))

  const unread = data?.unreadCount ?? 0
  const items = data?.items ?? []

  const handleOpenItem = async (id: string, read: boolean, linkUrl: string | null) => {
    if (!read) {
      try {
        await api.markNotificationRead(id)
        qc.invalidateQueries({ queryKey: ['notifications'] })
      } catch {
        // ignore transient error
      }
    }
    if (linkUrl) {
      navigate(linkUrl)
    }
  }

  const handleMarkAll = async () => {
    try {
      await api.markAllNotificationsRead()
      qc.invalidateQueries({ queryKey: ['notifications'] })
    } catch {
      // ignore
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full text-muted-foreground hover:text-foreground"
          aria-label="Thông báo"
        >
          <Bell />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0 sm:w-96">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="text-sm font-bold">Thông báo ({unread} mới)</p>
          {unread > 0 && (
            <button
              type="button"
              onClick={handleMarkAll}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <CheckCheck className="size-3.5" /> Đọc tất cả
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="p-4 text-center text-xs text-muted-foreground">
              Chưa có thông báo nào.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => handleOpenItem(n.id, n.read, n.linkUrl)}
                    className={cn(
                      'w-full rounded-xl p-3 text-left transition-colors',
                      n.read
                        ? 'bg-transparent hover:bg-muted/60'
                        : 'bg-primary-soft/60 hover:bg-primary-soft',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-foreground">{n.title}</p>
                      {!n.read && <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{n.message}</p>
                    <p className="mt-1.5 text-[10px] text-muted-foreground/80">
                      {formatDateTime(n.createdAt)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

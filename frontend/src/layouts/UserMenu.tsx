import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ChevronDown, LogOut, Moon, RefreshCw, Sun, UserRound } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Tooltip,
} from '@/components/ui/menu'
import { USE_MOCK } from '@/lib/api'
import { ROLE_LABEL } from '@/lib/utils'
import { mockDb } from '@/mocks/mockDb'
import { useAuthStore } from '@/stores/auth'
import { useSettingsStore } from '@/stores/settings'
import { toast } from '@/stores/toast'

export function ThemeToggle() {
  const { dark, toggleDark } = useSettingsStore()
  return (
    <Tooltip content={dark ? 'Giao diện sáng' : 'Giao diện tối'}>
      <Button
        variant="ghost"
        size="icon"
        className="rounded-full text-muted-foreground hover:text-foreground"
        onClick={toggleDark}
        aria-label="Đổi giao diện sáng/tối"
      >
        {dark ? <Sun /> : <Moon />}
      </Button>
    </Tooltip>
  )
}

export function UserMenu() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const qc = useQueryClient()

  if (!user) return null

  const handleLogout = () => {
    logout()
    qc.clear()
    toast.info('Đã đăng xuất', 'Phiên đăng nhập đã được kết thúc.')
    navigate('/login', { replace: true })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2.5 rounded-full border border-border/80 bg-surface py-1 pl-1.5 pr-3 text-left text-sm transition-all hover:border-primary/35 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Menu tài khoản"
        >
          <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
          <div className="hidden min-w-0 leading-tight sm:block">
            <p className="max-w-[128px] truncate text-xs font-bold text-foreground">
              {user.fullName}
            </p>
            <p className="text-[10px] font-medium text-muted-foreground">
              {ROLE_LABEL[user.role]}
            </p>
          </div>
          <ChevronDown className="hidden size-3.5 text-muted-foreground sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-2xl p-1.5">
        <div className="px-3 py-2">
          <p className="truncate text-sm font-bold text-foreground">{user.fullName}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <p className="mt-1.5 inline-flex rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
            {ROLE_LABEL[user.role]}
          </p>
        </div>
        <DropdownMenuSeparator />
        {user.role === 'STUDENT' && (
          <DropdownMenuItem onSelect={() => navigate('/profile')}>
            <UserRound /> Hồ sơ cá nhân
          </DropdownMenuItem>
        )}
        {USE_MOCK && (
          <DropdownMenuItem
            onSelect={() => {
              mockDb.reset()
              qc.invalidateQueries()
              toast.info('Đã khôi phục dữ liệu demo ban đầu')
            }}
          >
            <RefreshCw /> Đặt lại dữ liệu mẫu
          </DropdownMenuItem>
        )}
        <DropdownMenuItem className="text-danger" onSelect={handleLogout}>
          <LogOut /> Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

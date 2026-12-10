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
    <div className="flex items-center gap-1.5 sm:gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2 rounded-full py-1 pl-2 pr-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Menu tài khoản"
          >
            <span className="hidden max-w-[130px] truncate text-foreground sm:inline">
              {user.fullName}
            </span>
            <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
            <Avatar name={user.fullName} src={user.avatarUrl} size="sm" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <div className="px-3 py-2">
            <p className="truncate text-sm font-bold">{user.fullName}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-primary">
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

      <Tooltip content="Đăng xuất">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="text-danger hover:border-danger/40 hover:bg-danger-soft/50"
          aria-label="Đăng xuất"
        >
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Đăng xuất</span>
        </Button>
      </Tooltip>
    </div>
  )
}

import { Link, useRouteError } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

export function RouteError() {
  const err = useRouteError() as { message?: string } | null
  const role = useAuthStore((s) => s.user?.role)

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <div className="card max-w-md p-8">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
          <AlertTriangle className="size-7" />
        </div>
        <h1 className="mt-4 text-xl font-bold">Đã có sự cố hiển thị</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {err?.message || 'Ứng dụng gặp lỗi ngoài dự kiến. Vui lòng thử tải lại trang.'}
        </p>
        <div className="mt-6 flex justify-center gap-2.5">
          <Button variant="outline" onClick={() => window.location.reload()}>
            Tải lại trang
          </Button>
          <Button asChild>
            <Link to={homePathForRole(role)}>Về trang chủ</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

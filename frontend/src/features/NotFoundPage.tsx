import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

export function NotFoundPage() {
  const role = useAuthStore((s) => s.user?.role)
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <Compass className="size-8" />
      </div>
      <h1 className="mt-4 text-3xl font-extrabold">404 — Không tìm thấy trang</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
      </p>
      <Button className="mt-6" asChild>
        <Link to={homePathForRole(role)}>Quay về trang chủ</Link>
      </Button>
    </div>
  )
}

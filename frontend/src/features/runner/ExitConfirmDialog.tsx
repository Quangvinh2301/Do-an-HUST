import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

export function ExitConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  message = 'Bài làm hiện tại của bạn đã được lưu nháp trên trình duyệt. Bạn có chắc muốn rời khỏi phòng làm bài?',
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onConfirm: () => void
  message?: string
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className="text-lg font-bold">Rời khỏi phòng làm bài?</DialogTitle>
        <DialogDescription className="mt-2 text-sm text-muted-foreground">
          {message}
        </DialogDescription>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Ở lại làm tiếp
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            Thoát ra ngoài
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

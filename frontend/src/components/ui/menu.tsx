import * as DM from '@radix-ui/react-dropdown-menu'
import * as P from '@radix-ui/react-popover'
import * as T from '@radix-ui/react-tooltip'
import { cn } from '@/lib/utils'

export const DropdownMenu = DM.Root
export const DropdownMenuTrigger = DM.Trigger

export function DropdownMenuContent({
  className,
  align = 'end',
  ...props
}: DM.DropdownMenuContentProps) {
  return (
    <DM.Portal>
      <DM.Content
        align={align}
        sideOffset={8}
        className={cn(
          'z-50 min-w-48 rounded-2xl border bg-surface p-1.5 shadow-xl',
          className,
        )}
        {...props}
      />
    </DM.Portal>
  )
}

export function DropdownMenuItem({ className, ...props }: DM.DropdownMenuItemProps) {
  return (
    <DM.Item
      className={cn(
        'flex cursor-pointer select-none items-center gap-2.5 rounded-xl px-3 py-2 text-sm outline-none data-[highlighted]:bg-muted [&_svg]:size-4',
        className,
      )}
      {...props}
    />
  )
}

export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <DM.Separator className={cn('my-1 h-px bg-border', className)} />
}

export const Popover = P.Root
export const PopoverTrigger = P.Trigger

export function PopoverContent({ className, ...props }: P.PopoverContentProps) {
  return (
    <P.Portal>
      <P.Content
        sideOffset={8}
        className={cn('z-50 rounded-2xl border bg-surface p-4 shadow-xl', className)}
        {...props}
      />
    </P.Portal>
  )
}

export const TooltipProvider = T.Provider

export function Tooltip({
  content,
  children,
}: {
  content: string
  children: React.ReactNode
}) {
  return (
    <T.Root>
      <T.Trigger asChild>{children}</T.Trigger>
      <T.Portal>
        <T.Content
          sideOffset={6}
          className="z-50 rounded-lg bg-foreground px-2.5 py-1 text-xs font-medium text-surface shadow"
        >
          {content}
        </T.Content>
      </T.Portal>
    </T.Root>
  )
}

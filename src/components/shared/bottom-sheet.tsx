'use client';

import * as React from 'react';
import { Drawer } from 'vaul';
import { cn } from '@/lib/utils';

/* ═══════════════════════════════════════════════════════════
   Bottom Sheet — ZabanYar-styled Vaul wrapper
   Premium glass design, RTL-aware, dark-mode safe
   ═══════════════════════════════════════════════════════════ */

export type BottomSheetProps = React.ComponentProps<typeof Drawer.Root>;
export type BottomSheetTriggerProps = React.ComponentProps<typeof Drawer.Trigger>;
export type BottomSheetContentProps = React.ComponentProps<typeof Drawer.Content>;
export type BottomSheetHeaderProps = React.ComponentProps<'div'>;
export type BottomSheetTitleProps = React.ComponentProps<typeof Drawer.Title>;
export type BottomSheetCloseProps = React.ComponentProps<typeof Drawer.Close>;

/* ── Root ── */
export function BottomSheet({ children, ...props }: BottomSheetProps) {
  return (
    <Drawer.Root
      data-slot="bottom-sheet"
      {...props}
    >
      {children}
    </Drawer.Root>
  );
}

/* ── Trigger ── */
export function BottomSheetTrigger({ className, ...props }: BottomSheetTriggerProps) {
  return (
    <Drawer.Trigger
      data-slot="bottom-sheet-trigger"
      className={cn(className)}
      {...props}
    />
  );
}

/* ── Content ── */
export function BottomSheetContent({
  className,
  children,
  ...props
}: BottomSheetContentProps) {
  return (
    <Drawer.Portal>
      <Drawer.Overlay
        className={cn(
          'fixed inset-0 z-50',
          'bg-black/50 backdrop-blur-[2px]',
          'data-[state=open]:animate-in data-[state=open]:fade-in-0',
          'data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
        )}
      />
      <Drawer.Content
        data-slot="bottom-sheet-content"
        className={cn(
          'fixed z-50 flex flex-col',
          'inset-x-0 bottom-0',
          'rounded-t-2xl',
          'glass-strong',
          'border-t border-border/30',
          // Safe area bottom padding
          'pb-[var(--safe-bottom)]',
          // Text alignment respects direction
          'text-start',
          // Focus ring removal for the content container
          'outline-none',
          // Animation
          'data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom',
          'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom',
          className,
        )}
        {...props}
      >
        {/* Custom drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div
            className={cn(
              'h-1 w-10 rounded-full',
              'bg-foreground/20 dark:bg-foreground/25',
              'transition-colors duration-200',
              'group-data-[vaul-dragging=true]/bottom-sheet-content:bg-foreground/40',
            )}
          />
        </div>
        {children}
      </Drawer.Content>
    </Drawer.Portal>
  );
}

/* ── Header ── */
export function BottomSheetHeader({ className, ...props }: BottomSheetHeaderProps) {
  return (
    <div
      data-slot="bottom-sheet-header"
      className={cn(
        'flex flex-col gap-1.5',
        'px-5 pt-2 pb-3',
        className,
      )}
      {...props}
    />
  );
}

/* ── Title ── */
export function BottomSheetTitle({ className, ...props }: BottomSheetTitleProps) {
  return (
    <Drawer.Title
      data-slot="bottom-sheet-title"
      className={cn(
        'text-base font-semibold text-foreground',
        'leading-tight',
        className,
      )}
      {...props}
    />
  );
}

/* ── Close ── */
export function BottomSheetClose({ className, ...props }: BottomSheetCloseProps) {
  return (
    <Drawer.Close
      data-slot="bottom-sheet-close"
      className={cn(
        'absolute top-3 end-3',
        'flex h-8 w-8 items-center justify-center',
        'rounded-full',
        'text-muted-foreground',
        'hover:bg-accent hover:text-foreground',
        'transition-colors duration-200',
        'touch-target',
        className,
      )}
      aria-label="Close"
      {...props}
    />
  );
}
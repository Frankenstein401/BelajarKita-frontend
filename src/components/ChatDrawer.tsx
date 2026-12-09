import { X, MessageSquareText, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useAuth } from '@/contexts/AuthContext';
import { useUi } from '@/contexts/UiContext';
import { ChatPanel } from '@/components/ChatPanel';
import { buttonVariants } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/cn';

export function ChatDrawer() {
  const { isAuthenticated } = useAuth();
  const { chatDrawerOpen, chatRoom, closeChatDrawer, setChatRoom } = useUi();

  return (
    <Dialog
      open={chatDrawerOpen}
      onOpenChange={(next) => {
        if (!next) closeChatDrawer();
      }}
    >
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          data-slot="chat-drawer-content"
          className={cn(
            'fixed inset-y-0 right-0 z-50 flex h-dvh w-full max-w-md flex-col overflow-hidden overscroll-contain border-l-2 border-[#000000]/12 dark:border-border bg-white dark:bg-[#151720] text-card-foreground shadow-[0_16px_40px_rgba(0,0,0,0.16)] outline-none',
            'duration-[250ms] ease-[var(--ease-ui)] data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-right-6 data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-right-6',
          )}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-[#000000]/10 dark:border-border bg-[#F4F5FA] dark:bg-[#1A1D27] px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#A0FF83] text-[#000000]"
              >
                <MessageSquareText className="h-4 w-4" />
              </div>
              <div>
                <DialogTitle className="font-display text-[15px] font-extrabold text-foreground leading-tight">
                  Obrolan Pelajar Live
                </DialogTitle>
                <DialogDescription className="text-[12px] font-medium text-muted-foreground">
                  Ruang aktif: #{chatRoom}
                </DialogDescription>
              </div>
            </div>

            <DialogPrimitive.Close asChild>
              <button
                type="button"
                aria-label="Tutup panel obrolan"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-[#232736] text-foreground hover:bg-[#000000] hover:text-white transition-colors duration-150 ease-[var(--ease-ui)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </DialogPrimitive.Close>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden overscroll-contain">
            {isAuthenticated ? (
              <ChatPanel room={chatRoom} onRoomChange={setChatRoom} compact />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <div
                  aria-hidden="true"
                  className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#ED9AFF] text-[#000000]"
                >
                  <LogIn className="h-5 w-5" />
                </div>
                <h4 className="font-display text-[16px] font-extrabold text-foreground">
                  Masuk untuk Ikut Ngobrol
                </h4>
                <p className="mt-1.5 max-w-xs text-[13px] text-muted-foreground">
                  Diskusi soal UTBK, Matematika, dan OSN secara langsung bareng teman se-Indonesia dengan akun BelajarKita.
                </p>
                <Link
                  to="/login?redirect=%2Fcommunity%3Ftab%3Dchat"
                  onClick={closeChatDrawer}
                  className={cn(
                    buttonVariants({ variant: 'default', size: 'default' }),
                    'mt-5 h-11 rounded-full bg-[#000000] px-6 font-display text-[13px] font-extrabold text-white hover:bg-[#8044FF]',
                  )}
                >
                  Masuk ke Akun
                </Link>
              </div>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

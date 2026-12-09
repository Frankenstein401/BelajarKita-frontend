import React, { createContext, useContext, useState } from 'react';
import type { DiscussionCategory } from '@/types/api';

interface DiscussionPrefill {
  category: DiscussionCategory;
  tryoutQuestionId?: number;
  lessonId?: number;
  title?: string;
}

interface UiContextValue {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  toggleSidebar: () => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  chatDrawerOpen: boolean;
  chatRoom: string;
  openChatDrawer: (room?: string) => void;
  closeChatDrawer: () => void;
  setChatRoom: (room: string) => void;
  createDiscussionOpen: boolean;
  discussionPrefill: DiscussionPrefill | null;
  openCreateDiscussion: (prefill?: DiscussionPrefill) => void;
  closeCreateDiscussion: () => void;
}

const UiContext = createContext<UiContextValue | undefined>(undefined);

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [chatRoom, setChatRoom] = useState('GLOBAL');
  const [createDiscussionOpen, setCreateDiscussionOpen] = useState(false);
  const [discussionPrefill, setDiscussionPrefill] =
    useState<DiscussionPrefill | null>(null);

  const toggleSidebar = () => setSidebarCollapsed((p) => !p);

  const openChatDrawer = (room?: string) => {
    if (room && room.trim()) setChatRoom(room.trim());
    setChatDrawerOpen(true);
  };

  const closeChatDrawer = () => setChatDrawerOpen(false);

  const openCreateDiscussion = (prefill?: DiscussionPrefill) => {
    setDiscussionPrefill(prefill ?? null);
    setCreateDiscussionOpen(true);
  };

  const closeCreateDiscussion = () => {
    setCreateDiscussionOpen(false);
    setDiscussionPrefill(null);
  };

  return (
    <UiContext.Provider
      value={{
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebar,
        mobileMenuOpen,
        setMobileMenuOpen,
        chatDrawerOpen,
        chatRoom,
        openChatDrawer,
        closeChatDrawer,
        setChatRoom,
        createDiscussionOpen,
        discussionPrefill,
        openCreateDiscussion,
        closeCreateDiscussion,
      }}
    >
      {children}
    </UiContext.Provider>
  );
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used within UiProvider');
  return ctx;
}

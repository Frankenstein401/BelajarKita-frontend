import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { getErrorMessage, tokenStorage, WS_BASE_URL } from '@/lib/api';
import { chatService } from '@/services/community.service';
import type {
  ChatMessageDeletedPayload,
  ChatMessageItem,
  ClientToServerEvents,
  ServerToClientEvents,
  UserTypingEvent,
} from '@/types/api';

type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

function mergeMessagesById(
  primary: ChatMessageItem[],
  secondary: ChatMessageItem[],
): ChatMessageItem[] {
  const byId = new Map<number, ChatMessageItem>();
  for (const item of primary) {
    byId.set(item.id, item);
  }
  for (const item of secondary) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }
  return Array.from(byId.values()).sort((a, b) => a.id - b.id);
}

export function useGlobalChat(room = 'GLOBAL', enabled = true) {
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<number, string>>({});
  const [socketError, setSocketError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  const socketRef = useRef<ChatSocket | null>(null);
  const activeRoomRef = useRef<string>('GLOBAL');
  const normalizedRoom = room.trim().slice(0, 191) || 'GLOBAL';

  const loadHistory = useCallback(
    async (beforeId?: number) => {
      if (!enabled || !tokenStorage.get()) return;
      const targetRoom = normalizedRoom;
      setLoadingHistory(true);
      try {
        const data = await chatService.getMessages({
          room: targetRoom,
          limit: 50,
          ...(beforeId ? { beforeId } : {}),
        });
        if (activeRoomRef.current !== targetRoom) return;
        setHasMore(data.hasMore);
        setMessages((prev) => mergeMessagesById(data.data, prev));
      } catch (err) {
        if (activeRoomRef.current !== targetRoom) return;
        setSocketError(getErrorMessage(err));
      } finally {
        if (activeRoomRef.current === targetRoom) {
          setLoadingHistory(false);
        }
      }
    },
    [enabled, normalizedRoom],
  );

  useEffect(() => {
    activeRoomRef.current = normalizedRoom;
    const token = tokenStorage.get();
    if (!enabled || !token) {
      setConnected(false);
      setMessages([]);
      setHasMore(false);
      setTypingUsers({});
      setSocketError(null);
      return;
    }

    setMessages([]);
    setHasMore(false);
    setTypingUsers({});
    setSocketError(null);

    const baseWs = WS_BASE_URL.replace(/\/$/, '');
    const socketUrl =
      baseWs && !baseWs.startsWith('/') ? `${baseWs}/chat` : '/chat';

    const socket: ChatSocket = io(socketUrl, {
      auth: { token },
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setSocketError(null);
      socket.emit('joinRoom', { room: normalizedRoom }, (ack) => {
        if (ack && ack.status === 'error') {
          setSocketError(ack.message);
        }
      });
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('newMessage', (msg) => {
      if (msg.room !== normalizedRoom) return;
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : mergeMessagesById(prev, [msg]),
      );
    });

    socket.on('messageDeleted', (payload: ChatMessageDeletedPayload) => {
      if (payload.room !== normalizedRoom) return;
      setMessages((prev) => prev.filter((m) => m.id !== payload.id));
    });

    socket.on('userTyping', (evt: UserTypingEvent) => {
      if (evt.room !== normalizedRoom) return;
      setTypingUsers((prev) => {
        const next = { ...prev };
        if (evt.isTyping) next[evt.userId] = evt.username;
        else delete next[evt.userId];
        return next;
      });
    });

    socket.on('connect_error', (err) => {
      setConnected(false);
      setSocketError(err.message);
    });

    socket.on('error', (err) => {
      setSocketError(err.message);
    });

    void loadHistory();

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [enabled, normalizedRoom, loadHistory]);

  const sendMessage = useCallback(
    (message: string, replyToId?: number | null) => {
      return new Promise<ChatMessageItem>((resolve, reject) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          return reject(new Error('Koneksi chat belum tersambung'));
        }
        socket.emit(
          'sendMessage',
          { room: normalizedRoom, message, replyToId: replyToId ?? null },
          (ack) => {
            if (ack.status === 'ok') {
              setMessages((prev) =>
                prev.some((m) => m.id === ack.data.id)
                  ? prev
                  : mergeMessagesById(prev, [ack.data]),
              );
              resolve(ack.data);
            } else {
              reject(new Error(ack.message));
            }
          },
        );
      });
    },
    [normalizedRoom],
  );

  const emitTyping = useCallback(
    (isTyping: boolean) => {
      socketRef.current?.emit('typing', { room: normalizedRoom, isTyping });
    },
    [normalizedRoom],
  );

  const loadOlder = useCallback(() => {
    const oldestId = messages[0]?.id;
    if (oldestId && hasMore && !loadingHistory) {
      return loadHistory(oldestId);
    }
    return Promise.resolve();
  }, [messages, hasMore, loadingHistory, loadHistory]);

  const deleteMessage = useCallback(async (id: number) => {
    await chatService.deleteMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return {
    messages,
    hasMore,
    loadingHistory,
    connected,
    typingUsers: Object.values(typingUsers),
    socketError,
    sendMessage,
    emitTyping,
    loadOlder,
    deleteMessage,
  };
}

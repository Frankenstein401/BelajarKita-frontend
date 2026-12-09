import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '@/lib/api';
import { attemptService } from '@/services/tryout.service';
import type {
  AttemptExamResponse,
  SaveAnswerDto,
  UserTryoutAttempt,
} from '@/types/api';

export type AnswerMap = Record<
  number,
  { selectedOptionId: number | null; isDoubtful: boolean }
>;

export function useCbtExam(
  attemptId: number,
  onAutoSubmitted?: (result: UserTryoutAttempt) => void,
) {
  const [exam, setExam] = useState<AttemptExamResponse | null>(null);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingQuestionId, setSavingQuestionId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [reloadSeq, setReloadSeq] = useState(0);

  const deadlineRef = useRef<number | null>(null);
  const timersRef = useRef<Record<number, number>>({});
  const pendingPayloadsRef = useRef<Record<number, SaveAnswerDto>>({});
  const inFlightSavesRef = useRef<Set<Promise<unknown>>>(new Set());
  const submittingRef = useRef(false);
  const autoSubmittedRef = useRef(false);
  const onAutoSubmittedRef = useRef(onAutoSubmitted);
  onAutoSubmittedRef.current = onAutoSubmitted;

  const reload = useCallback(() => {
    setReloadSeq((s) => s + 1);
  }, []);

  useEffect(() => {
    let active = true;
    autoSubmittedRef.current = false;
    pendingPayloadsRef.current = {};
    Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
    timersRef.current = {};

    if (!Number.isFinite(attemptId) || attemptId <= 0) {
      setExam(null);
      setLoading(false);
      setError('ID sesi ujian tidak valid');
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError(null);

    (async () => {
      try {
        const [examData, savedData] = await Promise.all([
          attemptService.getExam(attemptId),
          attemptService.getAnswers(attemptId),
        ]);
        if (!active) return;

        setExam(examData);
        deadlineRef.current = Date.now() + examData.remainingSeconds * 1000;
        setSecondsLeft(Math.max(0, examData.remainingSeconds));

        const initial: AnswerMap = {};
        for (const a of savedData) {
          initial[a.questionId] = {
            selectedOptionId: a.selectedOptionId,
            isDoubtful: a.isDoubtful,
          };
        }
        setAnswers(initial);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Gagal memuat sesi ujian'));
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
      timersRef.current = {};
    };
  }, [attemptId, reloadSeq]);

  const executeSave = useCallback(
    (payload: SaveAnswerDto) => {
      setSavingQuestionId(payload.questionId);
      const promise = attemptService
        .saveAnswer(attemptId, payload)
        .catch((err) => {
          setSaveError(getErrorMessage(err, 'Gagal menyimpan jawaban'));
        })
        .finally(() => {
          inFlightSavesRef.current.delete(promise);
          setSavingQuestionId((curr) =>
            curr === payload.questionId ? null : curr,
          );
        });
      inFlightSavesRef.current.add(promise);
      return promise;
    },
    [attemptId],
  );

  const flushPendingSaves = useCallback(async () => {
    const pendingEntries = Object.entries(pendingPayloadsRef.current);
    pendingPayloadsRef.current = {};
    Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
    timersRef.current = {};

    const flushPromises = pendingEntries.map(([, payload]) =>
      executeSave(payload),
    );
    await Promise.allSettled([
      ...Array.from(inFlightSavesRef.current),
      ...flushPromises,
    ]);
  }, [executeSave]);

  const submitExam = useCallback(async (): Promise<UserTryoutAttempt | null> => {
    if (submittingRef.current) return null;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      await flushPendingSaves();
      const res = await attemptService.submit(attemptId);
      setExam((prev) => (prev ? { ...prev, status: res.status } : prev));
      return res;
    } catch (err) {
      setSaveError(getErrorMessage(err, 'Gagal mensubmit tryout'));
      return null;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }, [attemptId, flushPendingSaves]);

  // Drift-free deadlineMs countdown
  useEffect(() => {
    if (!exam || exam.status !== 'ONGOING') return;
    const intervalId = window.setInterval(() => {
      if (!deadlineRef.current) return;
      const next = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000),
      );
      setSecondsLeft(next);
      if (next === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void submitExam().then((res) => {
          if (res) onAutoSubmittedRef.current?.(res);
        });
      }
    }, 500);
    return () => window.clearInterval(intervalId);
  }, [exam, submitExam]);

  const saveAnswerDebounced = useCallback(
    (payload: SaveAnswerDto, delayMs = 300) => {
      setSaveError(null);
      setAnswers((prev) => ({
        ...prev,
        [payload.questionId]: {
          selectedOptionId:
            payload.selectedOptionId !== undefined
              ? payload.selectedOptionId
              : (prev[payload.questionId]?.selectedOptionId ?? null),
          isDoubtful:
            payload.isDoubtful !== undefined
              ? payload.isDoubtful
              : Boolean(prev[payload.questionId]?.isDoubtful),
        },
      }));

      const prevPending = pendingPayloadsRef.current[payload.questionId];
      const mergedPayload: SaveAnswerDto = {
        questionId: payload.questionId,
        selectedOptionId:
          payload.selectedOptionId !== undefined
            ? payload.selectedOptionId
            : prevPending?.selectedOptionId,
        isDoubtful:
          payload.isDoubtful !== undefined
            ? payload.isDoubtful
            : prevPending?.isDoubtful,
      };
      pendingPayloadsRef.current[payload.questionId] = mergedPayload;

      if (timersRef.current[payload.questionId]) {
        window.clearTimeout(timersRef.current[payload.questionId]);
      }

      timersRef.current[payload.questionId] = window.setTimeout(() => {
        delete timersRef.current[payload.questionId];
        const latestPayload = pendingPayloadsRef.current[payload.questionId];
        delete pendingPayloadsRef.current[payload.questionId];
        if (latestPayload) {
          void executeSave(latestPayload);
        }
      }, delayMs);
    },
    [executeSave],
  );

  return {
    exam,
    answers,
    secondsLeft,
    loading,
    error,
    savingQuestionId,
    saveError,
    submitting,
    saveAnswerDebounced,
    submitExam,
    reload,
  };
}

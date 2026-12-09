import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, LogIn, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { getErrorMessage } from '@/lib/api';
import { Button, Input } from '@/components/ui/Primitives';
import { BrandMark } from '@/components/BrandMark';
import { AuthSplitLayout } from '@/components/AuthSplitLayout';

function getSafeRedirect(raw: string | null): string {
  if (!raw) return '/dashboard';
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\')
  ) {
    return '/dashboard';
  }
  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (parsed.origin !== 'http://localhost') {
      return '/dashboard';
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return '/dashboard';
  }
}

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get('redirect'));

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await login({ identifier: identifier.trim(), password });
      toast.success('Berhasil masuk ke BelajarKita');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Gagal masuk');
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      heroLead="Belajar rutin,"
      heroHighlight="paham konsep,"
      heroTrail="siap tembus PTN."
      heroSubtitle="Buka kembali bab terakhir yang kamu pelajari, lanjutkan latihan tryout CBT, dan berdiskusi bersama pelajar SMA se-Indonesia."
    >
      <div className="animate-fade-up">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="font-display text-[15px] font-extrabold text-foreground">
              BelajarKita
            </span>
          </div>
          <span className="rounded-full bg-[#A0FF83] px-3 py-0.5 text-[11px] font-extrabold text-[#000000]">
            Masuk Akun
          </span>
        </div>

        <h1 className="font-display text-[24px] sm:text-[26px] font-extrabold leading-tight tracking-tight text-foreground">
          Selamat datang kembali,
          <span className="block text-[#8044FF] dark:text-[#A0FF83]">
            lanjutkan catatanmu.
          </span>
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          Masuk dengan username atau email untuk mengakses ruang Kursus Saya, simulasi CBT, forum tanya jawab, dan dompet koin.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-[12px] font-semibold text-destructive"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-identifier"
              className="mb-1.5 block text-[12px] font-extrabold text-foreground"
            >
              Username atau Email
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="login-identifier"
                name="identifier"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="budi_santoso atau budi@belajarkita.id"
                autoComplete="username"
                spellCheck={false}
                className="h-11 rounded-xl border-[#000000]/15 dark:border-white/15 bg-white dark:bg-[#1E212D] pl-10 text-foreground"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-[12px] font-extrabold text-foreground"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                spellCheck={false}
                className="h-11 rounded-xl border-[#000000]/15 dark:border-white/15 bg-white dark:bg-[#1E212D] pr-11 pl-10 text-foreground"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={
                  showPassword
                    ? 'Sembunyikan kata sandi'
                    : 'Tampilkan kata sandi'
                }
                aria-pressed={showPassword}
                className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-[#F4F5FA] dark:hover:bg-white/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="h-12 w-full rounded-full bg-[#000000] font-display text-[14px] font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF] dark:hover:bg-[#6D35EB]"
            disabled={submitting}
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Memproses…' : 'Masuk ke Ruang Belajar'}
          </Button>
        </form>

        <div className="mt-6 rounded-2xl bg-[#F4F5FA]/90 dark:bg-[#1E212D]/90 px-4 py-3 text-center text-[12px] text-muted-foreground">
          Belum punya akun BelajarKita?{' '}
          <Link
            to={`/register?redirect=${encodeURIComponent(redirectTo)}`}
            className="rounded px-1 py-0.5 font-extrabold text-[#8044FF] dark:text-[#A0FF83] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Buat akun pelajar gratis
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}

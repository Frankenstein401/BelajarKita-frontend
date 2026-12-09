import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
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

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get('redirect'));

  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
        ...(fullName.trim() ? { fullName: fullName.trim() } : {}),
      });
      toast.success('Akun pelajar berhasil dibuat');
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(getErrorMessage(err, 'Registrasi gagal'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      heroLead="Catat materi,"
      heroHighlight="mulai hari ini,"
      heroTrail="raih kampus impian."
      heroSubtitle="Daftar gratis untuk membuka materi SMA & UTBK-SNBT, mencoba simulasi CBT berwaktu, dan berdiskusi soal bersama teman belajar."
    >
      <div className="animate-fade-up">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BrandMark size={28} />
            <span className="font-display text-[15px] font-extrabold text-foreground">
              BelajarKita
            </span>
          </div>
          <span className="rounded-full bg-[#ED9AFF] px-3 py-0.5 text-[11px] font-extrabold text-[#000000]">
            Daftar Gratis
          </span>
        </div>

        <h1 className="font-display text-[24px] sm:text-[26px] font-extrabold leading-tight tracking-tight text-foreground">
          Buat akun pelajar,
          <span className="block text-[#8044FF] dark:text-[#A0FF83]">
            susun target belajarmu.
          </span>
        </h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
          Dapatkan ruang Kursus Saya, avatar ilustrasi pelajar, dompet koin, dan akses latihan CBT.
        </p>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-[12px] font-semibold text-destructive"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label
              htmlFor="register-username"
              className="mb-1 block text-[12px] font-extrabold text-foreground"
            >
              Username (min. 3 karakter)
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="register-username"
                name="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                minLength={3}
                placeholder="mis. aulia_sman1"
                autoComplete="username"
                spellCheck={false}
                className="h-11 rounded-xl border-[#000000]/15 dark:border-white/15 bg-white dark:bg-[#1E212D] pl-10 text-foreground"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-full-name"
              className="mb-1 block text-[12px] font-extrabold text-foreground"
            >
              Nama Lengkap (opsional)
            </label>
            <Input
              id="register-full-name"
              name="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama lengkap kamu"
              autoComplete="name"
              className="h-11 rounded-xl border-[#000000]/15 dark:border-white/15 bg-white dark:bg-[#1E212D] text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1 block text-[12px] font-extrabold text-foreground"
            >
              Email Aktif
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="register-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@sekolah.sch.id"
                autoComplete="email"
                spellCheck={false}
                className="h-11 rounded-xl border-[#000000]/15 dark:border-white/15 bg-white dark:bg-[#1E212D] pl-10 text-foreground"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1 block text-[12px] font-extrabold text-foreground"
            >
              Kata Sandi (min. 6 karakter)
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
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
            className="mt-2 h-12 w-full rounded-full bg-[#000000] font-display text-[14px] font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF] dark:hover:bg-[#6D35EB]"
            disabled={submitting}
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Mendaftarkan…' : 'Buat Akun Sekarang'}
          </Button>
        </form>

        <div className="mt-5 rounded-2xl bg-[#F4F5FA]/90 dark:bg-[#1E212D]/90 px-4 py-3 text-center text-[12px] text-muted-foreground">
          Sudah punya akun BelajarKita?{' '}
          <Link
            to={`/login?redirect=${encodeURIComponent(redirectTo)}`}
            className="rounded px-1 py-0.5 font-extrabold text-[#8044FF] dark:text-[#A0FF83] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Masuk di sini
          </Link>
        </div>
      </div>
    </AuthSplitLayout>
  );
}

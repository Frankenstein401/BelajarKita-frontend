import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  Save,
  KeyRound,
  Mail,
  Trash2,
  Upload,
  X,
  Award,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { userService } from '@/services/user.service';
import { getErrorMessage } from '@/lib/api';
import { getAvatarUrl } from '@/lib/format';
import {
  PRESET_AVATAR_STYLES,
  type PresetAvatarStyle,
} from '@/types/api';
import { AppShell } from '@/components/AppShell';
import { Button, Input, Modal, Textarea } from '@/components/ui/Primitives';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export function ProfilePage() {
  const { user, refreshMe, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [noHandphone, setNoHandphone] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [bio, setBio] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Avatar studio (defaults to 'notionists' student illustration style)
  const [presetStyle, setPresetStyle] = useState<PresetAvatarStyle>('notionists');
  const [presetSeed, setPresetSeed] = useState('');
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(
    null,
  );
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(
    null,
  );
  const [savingAvatar, setSavingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Security forms
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submittingPassword, setSubmittingPassword] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [emailVerifyPassword, setEmailVerifyPassword] = useState('');
  const [submittingEmail, setSubmittingEmail] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName(user.profile?.fullName ?? '');
    setNoHandphone(user.profile?.noHandphone ?? '');
    setGradeLevel(user.profile?.gradeLevel ?? '');
    setSchoolName(user.profile?.schoolName ?? '');
    setBio(user.profile?.bio ?? '');
    setPresetSeed(user.username);
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await userService.updateProfile({
        fullName: fullName.trim(),
        noHandphone: noHandphone.trim() || undefined,
        gradeLevel: gradeLevel.trim() || undefined,
        schoolName: schoolName.trim() || undefined,
        bio: bio.trim() || undefined,
      });
      toast.success('Profil pelajar berhasil diperbarui');
      await refreshMe();
    } catch (err) {
      toast.error('Gagal memperbarui profil', getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  useEffect(() => {
    return () => {
      if (uploadedPreviewUrl) {
        URL.revokeObjectURL(uploadedPreviewUrl);
      }
    };
  }, [uploadedPreviewUrl]);

  const handleSelectAvatarFile = (file: File | null) => {
    if (!file) return;
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      toast.error(
        'Format file tidak didukung',
        'Gunakan gambar PNG, JPG, WebP, atau GIF.',
      );
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran file terlalu besar', 'Maksimal ukuran foto 2 MB.');
      return;
    }
    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }
    setSelectedAvatarFile(file);
    setUploadedPreviewUrl(URL.createObjectURL(file));
  };

  const clearSelectedAvatarFile = () => {
    if (uploadedPreviewUrl) {
      URL.revokeObjectURL(uploadedPreviewUrl);
    }
    setSelectedAvatarFile(null);
    setUploadedPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveAvatar = async (useFileUpload: boolean) => {
    setSavingAvatar(true);
    try {
      if (useFileUpload && selectedAvatarFile) {
        await userService.uploadAvatarFile(selectedAvatarFile);
        clearSelectedAvatarFile();
      } else {
        await userService.updateAvatar({
          presetStyle,
          presetSeed: presetSeed.trim() || user?.username || 'belajarkita',
        });
      }
      toast.success('Avatar berhasil diperbarui');
      await refreshMe();
    } catch (err) {
      toast.error('Gagal mengganti avatar', getErrorMessage(err));
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingPassword(true);
    try {
      const res = await userService.changePassword({
        currentPassword,
        newPassword,
      });
      toast.success(res.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      toast.error('Gagal mengubah kata sandi', getErrorMessage(err));
    } finally {
      setSubmittingPassword(false);
    }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingEmail(true);
    try {
      const res = await userService.changeEmail({
        newEmail: newEmail.trim(),
        password: emailVerifyPassword,
      });
      toast.success(res.message);
      setNewEmail('');
      setEmailVerifyPassword('');
      await refreshMe();
    } catch (err) {
      toast.error('Gagal mengubah email', getErrorMessage(err));
    } finally {
      setSubmittingEmail(false);
    }
  };

  const handleDeactivateAccount = async () => {
    setDeactivating(true);
    try {
      const res = await userService.deleteAccount();
      toast.info(res.message);
      logout();
      navigate('/');
    } catch (err) {
      toast.error('Gagal menonaktifkan akun', getErrorMessage(err));
    } finally {
      setDeactivating(false);
    }
  };

  if (!user) return null;

  const presetPreviewUrl = `https://api.dicebear.com/9.x/${presetStyle}/svg?seed=${encodeURIComponent(
    presetSeed.trim() || user.username,
  )}&backgroundColor=e9d5ff`;
  const previewUrl = uploadedPreviewUrl ?? presetPreviewUrl;

  return (
    <AppShell title="Profil & Pengaturan Akun">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6 space-y-6">
        {/* Ronas IT Student Identity Header Card */}
        <div className="animate-fade-up flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-[#E9D5FF] p-6 text-[#000000]">
          <div className="flex flex-wrap items-center gap-4">
            <img
              src={getAvatarUrl(
                user.profile?.avatarUrl,
                user.profile?.fullName || user.username,
              )}
              alt={user.username}
              width={72}
              height={72}
              className="h-18 w-18 rounded-full border-2 border-[#000000]/15 bg-white object-cover"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-[20px] sm:text-[22px] font-extrabold text-[#000000]">
                  {user.profile?.fullName || user.username}
                </h1>
                <span className="rounded-full bg-[#8044FF] px-3 py-0.5 text-[11px] font-extrabold text-white">
                  {user.role === 'ADMIN' ? 'Mentor' : user.profile?.gradeLevel || 'Pelajar'}
                </span>
              </div>
              <p className="mt-0.5 text-[12.5px] font-medium text-[#000000]/75">
                @{user.username} · {user.email}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#000000] px-3 py-1 text-[11px] font-extrabold text-[#A0FF83] tabular-nums">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                {user.profile?.reputationPoints ?? 0} Poin Reputasi
              </div>
            </div>
          </div>

          <Link
            to={`/u/${user.uuid}`}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'h-10 rounded-full border-0 bg-white px-4 font-display text-[12px] font-extrabold text-[#000000] hover:bg-[#000000] hover:text-white',
            )}
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Lihat Profil Publik
          </Link>
        </div>

        {/* Avatar Studio & Upload Foto */}
        <section className="animate-fade-up stagger-1 rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-[16px] font-extrabold text-foreground">
            Avatar Pelajar &amp; Foto Profil
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
            <div className="flex flex-col items-center gap-2 rounded-2xl bg-[#F4F5FA] dark:bg-[#181B26] p-5">
              <img
                src={previewUrl}
                alt="Pratinjau avatar"
                width={96}
                height={96}
                className="h-24 w-24 rounded-full border-2 border-[#000000]/12 bg-[#E9D5FF] object-cover"
              />
              <span className="max-w-full truncate text-center text-[11px] font-bold text-muted-foreground">
                {selectedAvatarFile
                  ? selectedAvatarFile.name
                  : `Gaya: ${presetStyle}`}
              </span>
            </div>

            <div className="md:col-span-2 space-y-4">
              {/* Upload Foto dari Perangkat */}
              <div className="space-y-2">
                <label
                  htmlFor="profile-avatar-file"
                  className="block text-[12px] font-bold text-foreground"
                >
                  Unggah Foto dari Perangkat
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    id="profile-avatar-file"
                    name="avatarFile"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={(e) =>
                      handleSelectAvatarFile(e.target.files?.[0] ?? null)
                    }
                    className="peer sr-only"
                  />
                  <label
                    htmlFor="profile-avatar-file"
                    className="flex min-w-[200px] flex-1 items-center justify-between gap-2 rounded-full border border-dashed border-[#000000]/25 dark:border-border bg-[#F4F5FA] dark:bg-[#1D202B] px-4 py-2.5 text-[12px] font-medium text-foreground/80 transition-colors duration-150 hover:border-[#8044FF] peer-focus-visible:ring-2 peer-focus-visible:ring-ring cursor-pointer"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <Upload
                        className="h-3.5 w-3.5 shrink-0 text-[#8044FF] dark:text-[#A0FF83]"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {selectedAvatarFile
                          ? `${selectedAvatarFile.name} (${Math.max(1, Math.round(selectedAvatarFile.size / 1024))} KB)`
                          : 'Pilih foto PNG, JPG, WebP (maks. 2 MB)'}
                      </span>
                    </span>
                  </label>
                  {selectedAvatarFile && (
                    <button
                      type="button"
                      onClick={clearSelectedAvatarFile}
                      aria-label="Batalkan pilihan foto"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F4F5FA] dark:bg-[#232736] text-muted-foreground hover:text-foreground transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <Button
                    type="button"
                    disabled={savingAvatar || !selectedAvatarFile}
                    onClick={() => void handleSaveAvatar(true)}
                    className="rounded-full bg-[#000000] px-4 font-display font-extrabold text-white hover:bg-[#8044FF]"
                  >
                    {savingAvatar && selectedAvatarFile
                      ? 'Mengunggah…'
                      : 'Unggah Foto'}
                  </Button>
                </div>
              </div>

              {/* Preset DiceBear */}
              <div className="border-t border-[#000000]/10 dark:border-border pt-3.5 space-y-3">
                <div>
                  <span
                    id="profile-preset-style-label"
                    className="mb-1.5 block text-[12px] font-bold text-foreground"
                  >
                    Atau Pilih Ilustrasi Karakter Pelajar
                  </span>
                  <div
                    role="group"
                    aria-labelledby="profile-preset-style-label"
                    className="flex flex-wrap gap-1.5"
                  >
                    {PRESET_AVATAR_STYLES.map((style) => {
                      const active =
                        !selectedAvatarFile && presetStyle === style;
                      return (
                        <button
                          key={style}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            clearSelectedAvatarFile();
                            setPresetStyle(style);
                          }}
                          className={cn(
                            'rounded-full px-3 py-1 text-[12px] font-extrabold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            active
                              ? 'bg-[#000000] text-white dark:bg-[#A0FF83] dark:text-[#000000]'
                              : 'bg-[#F4F5FA] dark:bg-[#1D202B] text-muted-foreground hover:text-foreground',
                          )}
                        >
                          {style}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-end gap-2">
                  <div className="min-w-[160px] flex-1">
                    <label
                      htmlFor="profile-preset-seed"
                      className="mb-1 block text-[12px] font-bold text-foreground"
                    >
                      Variasi Karakter (Seed)
                    </label>
                    <Input
                      id="profile-preset-seed"
                      name="presetSeed"
                      value={presetSeed}
                      onChange={(e) => {
                        clearSelectedAvatarFile();
                        setPresetSeed(e.target.value);
                      }}
                      placeholder="budi_santoso"
                      autoComplete="off"
                      spellCheck={false}
                      className="rounded-xl"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={savingAvatar}
                    onClick={() => void handleSaveAvatar(false)}
                    className="h-10 rounded-full px-4 font-bold"
                  >
                    {savingAvatar && !selectedAvatarFile
                      ? 'Menyimpan…'
                      : 'Pakai Karakter Ini'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="animate-fade-up stagger-2 rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-card p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-display text-[16px] font-extrabold text-foreground">
            Biodata Sekolah &amp; Target PTN
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="profile-full-name"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                Nama Lengkap
              </label>
              <Input
                id="profile-full-name"
                name="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                className="rounded-xl"
                required
              />
            </div>
            <div>
              <label
                htmlFor="profile-phone"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                No. WhatsApp / HP
              </label>
              <Input
                id="profile-phone"
                name="noHandphone"
                type="tel"
                value={noHandphone}
                onChange={(e) => setNoHandphone(e.target.value)}
                placeholder="0812…"
                autoComplete="tel"
                className="rounded-xl"
              />
            </div>
            <div>
              <label
                htmlFor="profile-grade-level"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                Kelas / Jenjang
              </label>
              <Input
                id="profile-grade-level"
                name="gradeLevel"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                placeholder="12 SMA"
                autoComplete="off"
                className="rounded-xl"
              />
            </div>
            <div>
              <label
                htmlFor="profile-school-name"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                Asal Sekolah
              </label>
              <Input
                id="profile-school-name"
                name="schoolName"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="SMAN 8 Jakarta"
                autoComplete="organization"
                className="rounded-xl"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="profile-bio"
              className="mb-1 block text-[12px] font-bold text-foreground"
            >
              Catatan Target Belajar (maks. 500 karakter)
            </label>
            <Textarea
              id="profile-bio"
              name="bio"
              rows={3}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan jurusan PTN impian atau mata pelajaran favoritmu…"
              className="rounded-2xl"
            />
          </div>
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={savingProfile}
              className="h-11 rounded-full bg-[#000000] px-6 font-display font-extrabold text-white hover:bg-[#8044FF] dark:bg-[#8044FF]"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              {savingProfile ? 'Menyimpan…' : 'Simpan Biodata'}
            </Button>
          </div>
        </form>

        {/* Security Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <form
            onSubmit={handleChangePassword}
            className="animate-fade-up stagger-3 rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-card p-5 sm:p-6 space-y-3.5"
          >
            <h2 className="inline-flex items-center gap-2 font-display text-[15px] font-extrabold text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#A0FF83] text-[#000000]">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Ubah Kata Sandi
            </h2>
            <div>
              <label
                htmlFor="profile-current-password"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                Kata Sandi Saat Ini
              </label>
              <Input
                id="profile-current-password"
                name="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Kata sandi saat ini"
                autoComplete="current-password"
                spellCheck={false}
                className="rounded-xl"
                required
              />
            </div>
            <div>
              <label
                htmlFor="profile-new-password"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                Kata Sandi Baru (min. 6 karakter)
              </label>
              <Input
                id="profile-new-password"
                name="newPassword"
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
                spellCheck={false}
                className="rounded-xl"
                required
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              className="h-10 w-full rounded-full font-bold"
              disabled={submittingPassword}
            >
              {submittingPassword ? 'Menyimpan…' : 'Perbarui Kata Sandi'}
            </Button>
          </form>

          <form
            onSubmit={handleChangeEmail}
            className="animate-fade-up stagger-4 rounded-[24px] border-2 border-[#000000]/10 dark:border-border bg-card p-5 sm:p-6 space-y-3.5"
          >
            <h2 className="inline-flex items-center gap-2 font-display text-[15px] font-extrabold text-foreground">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ED9AFF] text-[#000000]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Ubah Alamat Email
            </h2>
            <div>
              <label
                htmlFor="profile-new-email"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                Email Baru
              </label>
              <Input
                id="profile-new-email"
                name="newEmail"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="nama@sekolah.sch.id"
                autoComplete="email"
                spellCheck={false}
                className="rounded-xl"
                required
              />
            </div>
            <div>
              <label
                htmlFor="profile-email-verify-password"
                className="mb-1 block text-[12px] font-bold text-foreground"
              >
                Konfirmasi Kata Sandi
              </label>
              <Input
                id="profile-email-verify-password"
                name="emailVerifyPassword"
                type="password"
                value={emailVerifyPassword}
                onChange={(e) => setEmailVerifyPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                autoComplete="current-password"
                spellCheck={false}
                className="rounded-xl"
                required
              />
            </div>
            <Button
              type="submit"
              variant="outline"
              className="h-10 w-full rounded-full font-bold"
              disabled={submittingEmail}
            >
              {submittingEmail ? 'Memperbarui…' : 'Perbarui Email'}
            </Button>
          </form>
        </div>

        {/* Danger Zone */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border-2 border-destructive/25 bg-destructive/5 p-5">
          <div>
            <h2 className="font-display text-[15px] font-extrabold text-destructive">
              Nonaktifkan Akun
            </h2>
            <p className="text-[12px] text-muted-foreground">
              Akun akan dinonaktifkan dan sesi login saat ini akan langsung diakhiri.
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setDeleteConfirmOpen(true)}
            className="rounded-full px-4 font-bold"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Nonaktifkan Akun
          </Button>
        </section>
      </div>

      <Modal
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Konfirmasi Nonaktifkan Akun"
      >
        <p className="text-[13px] text-muted-foreground">
          Apakah kamu yakin ingin menonaktifkan akun @{user.username}?
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setDeleteConfirmOpen(false)}
            disabled={deactivating}
            className="rounded-full px-4 font-bold"
          >
            Batal
          </Button>
          <Button
            variant="danger"
            disabled={deactivating}
            onClick={() => void handleDeactivateAccount()}
            className="rounded-full px-5 font-bold"
          >
            {deactivating ? 'Menonaktifkan…' : 'Ya, Nonaktifkan'}
          </Button>
        </div>
      </Modal>
    </AppShell>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { BrandMark } from '@/components/BrandMark';
import {
  NotebookFlowerDoodle,
  NotebookStarburstDoodle,
} from '@/components/NotebookDoodles';

export interface AuthSplitLayoutProps {
  heroLead: string;
  heroHighlight: string;
  heroTrail: string;
  heroSubtitle: string;
  children: React.ReactNode;
}

const STUDY_PILLARS = [
  '14 Modul SMA & 7 Subtes UTBK-SNBT terstruktur',
  '6 Paket Simulasi CBT berwaktu + pembahasan langkah demi langkah',
  'Forum Tanya Jawab berhadiah bounty koin & Global Chat pelajar',
];

/**
 * Student Notebook Split-Screen Auth Shell with Selective Glassmorphism (antislop R-10: max 2 glass elements).
 * Glass #1: Dark-scrim floating study summary card on the #8044FF Ronas IT poster stage (>= 10:1 white text contrast).
 * Glass #2: Frosted glass auth form card over a soft lavender paper backdrop, with opaque high-contrast inputs inside.
 */
export function AuthSplitLayout({
  heroLead,
  heroHighlight,
  heroTrail,
  heroSubtitle,
  children,
}: AuthSplitLayoutProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row bg-[#F6F4FF] dark:bg-[#0E0F14] text-foreground">
      {/* Mobile Compact Ronas IT Violet Top Header */}
      <header className="relative overflow-hidden rounded-b-[28px] bg-[#8044FF] px-5 pt-4 pb-6 text-white lg:hidden">
        <NotebookFlowerDoodle className="pointer-events-none absolute -top-4 -right-5 h-20 w-20 opacity-90" />
        <NotebookStarburstDoodle className="pointer-events-none absolute bottom-2 right-16 h-11 w-11 opacity-90" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3.5 py-1.5 text-[12px] font-bold text-white transition-colors duration-150 hover:bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Beranda
          </Link>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 text-[12px] font-extrabold text-white">
              <BrandMark size={18} />
              BelajarKita
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === 'light'
                  ? 'Aktifkan mode gelap'
                  : 'Aktifkan mode terang'
              }
              title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white transition-colors duration-150 hover:bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-4 max-w-sm">
          <p className="font-display text-[24px] font-extrabold leading-[1.12] tracking-tight text-white">
            {heroLead}{' '}
            <span className="inline-block -rotate-1 rounded-lg bg-white px-2 py-0.5 text-[#000000]">
              {heroHighlight}
            </span>{' '}
            {heroTrail}
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-white/90">
            {heroSubtitle}
          </p>
        </div>
      </header>

      {/* Desktop Left 50% Ronas IT Electric Violet Poster Stage */}
      <div className="hidden lg:flex lg:w-1/2 shrink-0 p-4">
        <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-[32px] bg-[#8044FF] p-9 xl:p-11 text-white">
          {/* Ronas IT Notebook Doodles */}
          <NotebookFlowerDoodle className="pointer-events-none absolute top-20 right-8 h-28 w-28" />
          <NotebookStarburstDoodle className="pointer-events-none absolute top-[54%] left-8 h-16 w-16" />

          {/* Top Navigation Row */}
          <div className="relative z-10 flex items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/25 bg-black/25 px-4 py-1.5 text-[12px] font-bold text-white transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Kembali ke Beranda
            </Link>

            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 font-display text-[13px] font-extrabold tracking-tight text-[#000000]">
              <BrandMark size={20} />
              BelajarKita
            </span>
          </div>

          {/* Center Poster Typography + Interactive Subject Stickers */}
          <div className="relative z-10 my-auto max-w-lg py-8">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Link
                to="/learn?tab=courses&category=UTBK-SNBT"
                className="-rotate-2 rounded-full bg-[#A0FF83] px-3.5 py-1 text-[12px] font-extrabold text-[#000000] transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                UTBK-SNBT
              </Link>
              <Link
                to="/learn?tab=courses&category=Matematika"
                className="rotate-2 rounded-full bg-[#000000] px-3.5 py-1 text-[12px] font-extrabold text-white transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Matematika Lanjut
              </Link>
              <Link
                to="/learn?tab=courses&category=OSN"
                className="-rotate-1 rounded-full bg-[#ED9AFF] px-3.5 py-1 text-[12px] font-extrabold text-[#000000] transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                OSN Sains
              </Link>
            </div>

            <h2 className="font-display text-[40px] xl:text-[46px] font-extrabold leading-[1.06] tracking-tight text-white">
              {heroLead}{' '}
              <span className="inline-block -rotate-1 rounded-2xl bg-white px-3.5 py-0.5 text-[#000000]">
                {heroHighlight}
              </span>{' '}
              <span className="block mt-1">{heroTrail}</span>
            </h2>

            <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-white/92">
              {heroSubtitle}
            </p>
          </div>

          {/* Glass Element #1 (1 of 2): High-contrast Dark-Scrim Frosted Study Summary Card */}
          <div className="relative z-10 rounded-[24px] border border-white/25 bg-[#12072B]/60 p-5 backdrop-blur-md shadow-[0_16px_36px_rgba(0,0,0,0.2)]">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="font-display text-[13px] font-extrabold text-white">
                Satu Buku Catatan Digital Pelajar SMA
              </span>
              <span className="rounded-full bg-[#A0FF83] px-2.5 py-0.5 text-[11px] font-extrabold text-[#000000]">
                Kurikulum 2026
              </span>
            </div>
            <ul className="space-y-2 text-[12.5px] text-white/95">
              {STUDY_PILLARS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#A0FF83]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Right 50% Form Panel with Ambient Highlighter Accents & Frosted Glass Card (#2 of 2) */}
      <main className="relative flex flex-1 flex-col justify-between overflow-hidden px-4 py-6 sm:px-8 lg:w-1/2 lg:px-12 overflow-y-auto">
        {/* Subtle Mint & Orchid Pink color shapes behind the frosted glass form card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-14 right-8 h-48 w-48 rounded-full bg-[#A0FF83]/40 dark:bg-[#A0FF83]/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-14 left-6 h-52 w-52 rounded-full bg-[#ED9AFF]/45 dark:bg-[#8044FF]/22 blur-3xl"
        />

        {/* Desktop Theme Toggle Top Row */}
        <div className="relative z-10 hidden items-center justify-end lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'light'
                ? 'Aktifkan mode gelap'
                : 'Aktifkan mode terang'
            }
            title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#000000]/12 dark:border-white/15 bg-white/80 dark:bg-[#181A24] text-foreground transition-colors duration-150 ease-[var(--ease-ui)] hover:bg-[#000000] hover:text-white dark:hover:bg-[#A0FF83] dark:hover:text-[#000000] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Glass Element #2 (2 of 2): Frosted Glass Auth Form Card */}
        <div className="relative z-10 mx-auto my-auto w-full max-w-[440px] py-2 sm:py-4">
          <div className="rounded-[28px] border border-white/85 dark:border-white/14 bg-white/86 dark:bg-[#151720]/88 p-6 sm:p-8 backdrop-blur-xl shadow-[0_20px_50px_rgba(96,68,255,0.12)]">
            {children}
          </div>
        </div>

        <div className="relative z-10 pt-3 text-center text-[11px] font-medium text-muted-foreground">
          BelajarKita · Ruang Belajar SMA, UTBK-SNBT &amp; OSN
        </div>
      </main>
    </div>
  );
}

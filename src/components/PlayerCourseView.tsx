import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Download,
  Dumbbell,
  Link2Off,
  MessageCircle,
  Play,
  ShieldAlert,
} from 'lucide-react';
import { CoursePayload } from '../types/course';
import {
  buildEnglishYoutubeQuery,
  DAY_NAMES,
  NUTRITION_NOTE,
} from '../utils/courseUtils';
import { BrandLogo } from './BrandLogo';

interface PlayerCourseViewProps {
  payload: CoursePayload | null;
  isPreview?: boolean;
  onExitToCoach: () => void;
}

const COACH_WHATSAPP = '9647800550736';

const COACH_ACHIEVEMENTS = [
  'مدرب كمال أجسام حائز على شهادة تدريبية معتمدة.',
  'مشارك في 17 بطولة كمال أجسام.',
  'بطل بطولة NBC بوزن 70.',
  'بطل بطولة العراق بالمركز الأول.',
  'بطل بطولة الفرات الأوسط أربع مرات بالمركز الأول.',
  'بطل بطولة محافظة الديوانية خمس مرات بالمركز الأول.',
  'مدرب لمئات اللاعبين ومشرف على أغلب الصالات الرياضية في مركز الديوانية.',
];

export const PlayerCourseView: React.FC<PlayerCourseViewProps> = ({
  payload,
  isPreview = false,
  onExitToCoach,
}) => {
  const [activeDay, setActiveDay] = useState(0);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

  const toggleExerciseDone = (dayIdx: number, exIdx: number) => {
    const key = `${dayIdx}_${exIdx}`;
    setCompletedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const p = payload?.p;
  const days = payload?.d || [];
  const safeDayIdx = activeDay < days.length ? activeDay : 0;
  const currentDay = days[safeDayIdx];
  const dayExercises = currentDay?.e || [];
  const doneCount = dayExercises.filter((_, idx) => completedMap[`${safeDayIdx}_${idx}`]).length;
  const hasInjury = !!(p?.in && !/^(لا|لا يوجد|ماكو|سليم|-)$/i.test(p.in.trim()));

  return (
    <div className="min-h-screen bg-[#101010] text-white pb-12">
      <div className="max-w-[920px] mx-auto px-4 pt-6">
        {/* Header */}
        <header className="relative overflow-hidden rounded-[18px] border border-[rgba(198,164,91,0.34)] bg-gradient-to-br from-[#181818] to-[#111111] p-5 sm:p-6 mb-5 shadow-[0_18px_42px_rgba(0,0,0,0.55)]">
          <div
            className="absolute top-0 right-0 left-0 h-[3px]"
            style={{
              background:
                'linear-gradient(90deg, transparent, #C6A45B, #dfb968, #C6A45B, transparent)',
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-[14px] bg-[#101010] border border-[rgba(198,164,91,0.34)] flex items-center justify-center shrink-0">
                <BrandLogo size={42} />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  BLACK <span className="text-[#C6A45B]">GYM 1</span>
                </h1>
                <p className="text-sm font-semibold text-[#dfb968] mt-0.5">
                  برنامجي التدريبي المخصص
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] rounded-full px-4 py-1.5 text-sm text-[#dfb968] font-bold whitespace-nowrap">
                إشراف: كابتن حمزة
              </div>

              <a
                href="/course.html"
                download="BLACK_GYM_1_course.html"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] bg-[#1f1f1f] border border-[rgba(255,255,255,0.12)] text-xs font-semibold text-[#d4d4d4] hover:text-white hover:border-[#C6A45B] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#C6A45B]" />
                ملف الصفحة (HTML)
              </a>

              <button
                type="button"
                onClick={onExitToCoach}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[9px] bg-[#1f1f1f] border border-[rgba(255,255,255,0.12)] text-xs font-semibold text-[#d4d4d4] hover:text-white hover:border-[#C6A45B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5 text-[#C6A45B]" />
                {isPreview ? 'العودة للوحة المدرب' : 'لوحة المدرب'}
              </button>
            </div>
          </div>
        </header>

        {!payload || !p || days.length === 0 ? (
          <section className="rounded-[18px] bg-[#171717] border border-[rgba(198,164,91,0.34)] px-6 py-9 text-center mb-5">
            <div className="w-14 h-14 rounded-2xl bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] text-[#dfb968] inline-flex items-center justify-center mb-3.5">
              <Link2Off className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-extrabold text-white mb-2">
              لم يتم العثور على بيانات كورس صالحة في الرابط
            </h2>
            <p className="text-sm text-[#b3b3b3] max-w-md mx-auto mb-5 leading-relaxed">
              يرجى فتح الرابط الكامل الذي أرسله لك كابتن حمزة عبر واتساب أو مسح رمز الباركود (QR) الخاص بك لعرض جدول التمارين المخصص.
            </p>
            <a
              href={`https://wa.me/${COACH_WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#1fa855] hover:brightness-105 text-white rounded-[12px] px-5 py-3 text-sm font-extrabold transition-all"
            >
              <MessageCircle className="w-5 h-5" />
              تواصل مع كابتن حمزة على واتساب
            </a>
          </section>
        ) : (
          <>
            {/* Athlete Profile Card */}
            <section className="rounded-[18px] bg-[#171717] border border-[rgba(255,255,255,0.09)] p-5 mb-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-3.5 border-b border-[rgba(255,255,255,0.08)]">
                <div>
                  <span className="text-xs font-bold text-[#C6A45B] block">ملف اللاعب</span>
                  <h2 className="text-xl font-extrabold text-white">
                    {p.n || 'لاعب BLACK GYM 1'}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-sm">
                <div className="bg-[#141414] border border-[rgba(255,255,255,0.07)] rounded-[10px] px-3 py-2.5">
                  <div className="text-xs text-[#9e9e9e]">الهدف الأساسي</div>
                  <div className="font-bold text-[#dfb968] mt-0.5">{p.g || '—'}</div>
                </div>
                <div className="bg-[#141414] border border-[rgba(255,255,255,0.07)] rounded-[10px] px-3 py-2.5">
                  <div className="text-xs text-[#9e9e9e]">العمر</div>
                  <div className="font-bold text-white tabular-nums mt-0.5">
                    {p.a ? `${p.a} سنة` : '—'}
                  </div>
                </div>
                <div className="bg-[#141414] border border-[rgba(255,255,255,0.07)] rounded-[10px] px-3 py-2.5">
                  <div className="text-xs text-[#9e9e9e]">الوزن / الطول</div>
                  <div className="font-bold text-white tabular-nums mt-0.5">
                    {p.w || '—'} كغم / {p.h || '—'} سم
                  </div>
                </div>
                <div className="bg-[#141414] border border-[rgba(255,255,255,0.07)] rounded-[10px] px-3 py-2.5">
                  <div className="text-xs text-[#9e9e9e]">مدة التمرين</div>
                  <div className="font-bold text-white tabular-nums mt-0.5">
                    {p.mo ? `${p.mo} شهر` : '—'}
                  </div>
                </div>
                <div className="bg-[#141414] border border-[rgba(255,255,255,0.07)] rounded-[10px] px-3 py-2.5">
                  <div className="text-xs text-[#9e9e9e]">المستوى</div>
                  <div className="font-bold text-white mt-0.5">{p.ex || '—'}</div>
                </div>
                <div className="col-span-2 sm:col-span-3 bg-[#141414] border border-[rgba(255,255,255,0.07)] rounded-[10px] px-3 py-2.5">
                  <div className="text-xs text-[#9e9e9e]">تفضيل الأداء</div>
                  <div className="font-bold text-white mt-0.5">{p.eq || '—'}</div>
                </div>
              </div>

              {hasInjury && (
                <div className="mt-3 flex items-start gap-2.5 rounded-[10px] bg-[rgba(224,90,90,0.12)] border border-[rgba(224,90,90,0.38)] px-3.5 py-2.5 text-sm text-[#ffb0b0]">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#e05a5a]" />
                  <div>
                    <span className="font-bold">تنبيه الإصابات: </span>
                    <span>{p.in}</span>
                  </div>
                </div>
              )}
            </section>

            {/* Day Selector Tabs */}
            <nav className="flex items-center gap-2 overflow-x-auto pb-2 mb-3.5" aria-label="أيام التمرين">
              {days.map((day, idx) => {
                const isActive = idx === safeDayIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveDay(idx)}
                    className={`px-4 py-2.5 rounded-[12px] border text-right transition-all whitespace-nowrap shrink-0 cursor-pointer flex flex-col gap-0.5 ${
                      isActive
                        ? 'bg-gradient-to-br from-[#dfb968] to-[#C6A45B] text-[#101010] border-[#C6A45B]'
                        : 'bg-[#171717] text-[#b3b3b3] border-[rgba(255,255,255,0.09)] hover:text-white hover:border-[rgba(198,164,91,0.35)]'
                    }`}
                  >
                    <span className="text-sm font-extrabold">
                      {day.t || DAY_NAMES[idx] || `اليوم ${idx + 1}`}
                    </span>
                    <span className={`text-xs font-semibold ${isActive ? 'text-[#101010]/80' : 'text-[#8c8c8c]'}`}>
                      {day.f || 'تمارين اليوم'}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Active Day Exercises Card */}
            {currentDay && (
              <section className="rounded-[18px] bg-[#171717] border border-[rgba(255,255,255,0.09)] overflow-hidden mb-5">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-[#1f1f1f] border-b border-[rgba(198,164,91,0.25)]">
                  <div className="flex items-center gap-2.5">
                    <Dumbbell className="w-5 h-5 text-[#C6A45B]" />
                    <h3 className="text-base sm:text-lg font-extrabold text-[#dfb968]">
                      {currentDay.t || DAY_NAMES[safeDayIdx] || `اليوم ${safeDayIdx + 1}`}
                      {currentDay.f ? ` — ${currentDay.f}` : ''}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-[#b3b3b3] tabular-nums">
                    المُنجز في الحصة: {doneCount} / {dayExercises.length}
                  </span>
                </div>

                {/* Desktop Table Header */}
                <div className="hidden md:grid grid-cols-[75px_2.1fr_1.2fr_1.7fr_155px] gap-3 px-5 py-2.5 bg-[#141414] border-b border-[rgba(255,255,255,0.08)] text-xs font-bold text-[#C6A45B]">
                  <div>الإنجاز</div>
                  <div>التمرين</div>
                  <div>المجموعات × التكرارات</div>
                  <div>ملاحظة الكابتن</div>
                  <div>فيديو التمرين</div>
                </div>

                <div className="divide-y divide-[rgba(255,255,255,0.06)]">
                  {dayExercises.map((ex, eIdx) => {
                    const isDone = !!completedMap[`${safeDayIdx}_${eIdx}`];
                    const englishQuery = buildEnglishYoutubeQuery(ex.n);
                    const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
                      englishQuery
                    )}`;

                    return (
                      <div
                        key={eIdx}
                        className={`grid grid-cols-1 md:grid-cols-[75px_2.1fr_1.2fr_1.7fr_155px] gap-2.5 md:gap-3 items-center px-4 sm:px-5 py-3.5 transition-colors ${
                          isDone ? 'bg-[rgba(52,199,123,0.06)]' : 'hover:bg-[rgba(255,255,255,0.02)]'
                        }`}
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => toggleExerciseDone(safeDayIdx, eIdx)}
                            className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-[8px] border text-xs font-bold transition-colors cursor-pointer ${
                              isDone
                                ? 'bg-[#34c77b] border-[#34c77b] text-[#101010]'
                                : 'bg-[#141414] border-[rgba(255,255,255,0.16)] text-[#b3b3b3] hover:border-[#C6A45B] hover:text-white'
                            }`}
                          >
                            {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            تم
                          </button>
                        </div>

                        <div
                          className={`text-[0.95rem] font-bold ${
                            isDone ? 'line-through text-[#808080]' : 'text-white'
                          }`}
                        >
                          <span className="text-xs text-[#C6A45B] ml-1.5 tabular-nums">
                            {eIdx + 1}.
                          </span>
                          {ex.n}
                        </div>

                        <div>
                          <span className="md:hidden text-xs font-bold text-[#C6A45B] ml-1.5">
                            المجموعات × التكرارات:
                          </span>
                          <span
                            dir="ltr"
                            className="inline-block px-2.5 py-1 rounded-[8px] bg-[#141414] border border-[rgba(198,164,91,0.34)] text-sm font-extrabold text-[#dfb968] tabular-nums"
                          >
                            {ex.s || '—'}
                          </span>
                        </div>

                        <div className="text-sm text-[#b3b3b3]">
                          <span className="md:hidden text-xs font-bold text-[#C6A45B] ml-1.5">
                            ملاحظة الكابتن:
                          </span>
                          {ex.m || '—'}
                        </div>

                        <div>
                          <a
                            href={ytUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#1f1f1f] border border-[rgba(255,255,255,0.12)] text-xs font-bold text-[#e4e4e4] hover:text-[#dfb968] hover:border-[#C6A45B] hover:bg-[rgba(198,164,91,0.12)] transition-colors whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5 text-[#C6A45B] fill-[#C6A45B]" />
                            شرح الحركة (YouTube)
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}

        {/* Pinned Coach Bio & Nutrition Note */}
        <section className="rounded-[18px] bg-[#171717] border border-[rgba(198,164,91,0.34)] p-5 mb-4">
          <h2 className="flex items-center gap-2 mb-3 text-[#dfb968] font-extrabold text-base sm:text-lg">
            <Award className="w-5 h-5 text-[#C6A45B]" />
            إشراف وإعداد: كابتن حمزة
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mb-4 text-sm text-[#dedede]">
            {COACH_ACHIEVEMENTS.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-[#C6A45B] font-extrabold">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="p-3.5 rounded-[12px] bg-[rgba(198,164,91,0.08)] border border-[rgba(198,164,91,0.28)] text-sm text-[#e8d5a7] text-center leading-relaxed">
            {NUTRITION_NOTE}
          </div>
        </section>

        <footer className="mt-7 pt-4 border-t border-[rgba(255,255,255,0.09)] text-center text-[0.82rem] font-light text-[#808080]">
          اعداد كرار مجيد
        </footer>
      </div>
    </div>
  );
};

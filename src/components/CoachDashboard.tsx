import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { toPng } from 'html-to-image';
import {
  Check,
  ClipboardList,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { AthleteProfile, CoursePayload, DayPlan } from '../types/course';
import {
  buildCoursePayload,
  countDayStats,
  createEmptyDay,
  createEmptyExercise,
  createId,
  DAY_NAMES,
  EMPTY_ATHLETE,
  encodePayload,
  formatWhatsAppUrl,
  generateSmartAlerts,
  normalizeSetsReps,
  parseAthleteSummary,
  SAMPLE_ATHLETE_SUMMARY,
  WORKOUT_TEMPLATES,
} from '../utils/courseUtils';
import { BrandLogo } from './BrandLogo';
import { PrintSheet } from './PrintSheet';

interface CoachDashboardProps {
  onPreviewCourse: (payload: CoursePayload, encodedKey: string) => void;
  onOpenIntakeForm: () => void;
  onLockDashboard: () => void;
}

const DRAFT_STORAGE_KEY = 'bg1_coach_draft_v2';
const DEFAULT_NETLIFY_URL = 'https://black-gym-1.netlify.app';

function getDefaultBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host && host !== 'localhost' && host !== '127.0.0.1' && !host.startsWith('ais-dev-')) {
      return `${window.location.origin}${window.location.pathname}`;
    }
  }
  return DEFAULT_NETLIFY_URL;
}

export const CoachDashboard: React.FC<CoachDashboardProps> = ({
  onPreviewCourse,
  onOpenIntakeForm,
  onLockDashboard,
}) => {
  const [rawSummary, setRawSummary] = useState('');
  const [athlete, setAthlete] = useState<AthleteProfile>(EMPTY_ATHLETE);
  const [daysCount, setDaysCount] = useState<number>(4);
  const [days, setDays] = useState<DayPlan[]>(() =>
    Array.from({ length: 4 }, () => createEmptyDay(3))
  );
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [baseUrl, setBaseUrl] = useState<string>(getDefaultBaseUrl);

  const [generatedUrl, setGeneratedUrl] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [exportError, setExportError] = useState<string>('');
  const [parseStatus, setParseStatus] = useState<{ text: string; isError?: boolean }>({ text: '' });
  const [deliveryStatus, setDeliveryStatus] = useState<{ text: string; isError?: boolean }>({
    text: '',
  });
  const [isExportingPng, setIsExportingPng] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const printSheetRef = useRef<HTMLDivElement | null>(null);
  const hydratedRef = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          athlete?: AthleteProfile;
          days?: DayPlan[];
          daysCount?: number;
          rawSummary?: string;
        };
        if (parsed.athlete) setAthlete({ ...EMPTY_ATHLETE, ...parsed.athlete });
        if (Array.isArray(parsed.days) && parsed.days.length > 0) {
          setDays(parsed.days);
          setDaysCount(parsed.daysCount || parsed.days.length);
        }
        if (typeof parsed.rawSummary === 'string') setRawSummary(parsed.rawSummary);
      }
    } catch {
      // ignore invalid draft
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ athlete, days, daysCount, rawSummary })
      );
    } catch {
      // ignore quota error
    }
  }, [athlete, days, daysCount, rawSummary]);

  const smartAlerts = useMemo(() => generateSmartAlerts(athlete), [athlete]);

  const flashParseStatus = (text: string, isError = false) => {
    setParseStatus({ text, isError });
    window.setTimeout(() => {
      setParseStatus((prev) => (prev.text === text ? { text: '' } : prev));
    }, 3200);
  };

  const flashDeliveryStatus = (text: string, isError = false) => {
    setDeliveryStatus({ text, isError });
    window.setTimeout(() => {
      setDeliveryStatus((prev) => (prev.text === text ? { text: '' } : prev));
    }, 3500);
  };

  const updateAthleteField = (field: keyof AthleteProfile, value: string) => {
    setAthlete((prev) => ({ ...prev, [field]: value }));
    if (exportError) setExportError('');
  };

  const handleParseSummary = (textOverride?: string) => {
    const source = typeof textOverride === 'string' ? textOverride : rawSummary;
    if (!source.trim()) {
      flashParseStatus('يرجى لصق نص الاستمارة أولاً.', true);
      return;
    }
    const extracted = parseAthleteSummary(source);
    if (Object.keys(extracted).length === 0) {
      flashParseStatus('لم يتم التعرف على حقول واضحة في النص.', true);
      return;
    }
    setAthlete((prev) => ({ ...prev, ...extracted }));
    setExportError('');
    flashParseStatus('تم توزيع البيانات بنجاح');
  };

  const handlePasteAndParse = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        flashParseStatus('الحافظة فارغة.', true);
        return;
      }
      setRawSummary(text);
      const extracted = parseAthleteSummary(text);
      if (Object.keys(extracted).length > 0) {
        setAthlete((prev) => ({ ...prev, ...extracted }));
        setExportError('');
        flashParseStatus('تم اللصق والتوزيع بنجاح');
      } else {
        flashParseStatus('تم اللصق، ولم يتم العثور على حقول مطابقة.', true);
      }
    } catch {
      flashParseStatus('تعذر الوصول للحافظة تلقائياً؛ الصق النص يدوياً في المربع.', true);
    }
  };

  const handleLoadSample = () => {
    setRawSummary(SAMPLE_ATHLETE_SUMMARY);
    handleParseSummary(SAMPLE_ATHLETE_SUMMARY);
  };

  const handleDaysCountChange = (newCount: number) => {
    setDaysCount(newCount);
    setDays((prev) => {
      if (prev.length < newCount) {
        const extra = Array.from({ length: newCount - prev.length }, () => createEmptyDay(3));
        return [...prev, ...extra];
      }
      return prev.slice(0, newCount);
    });
  };

  const handleApplyTemplate = (templateId: string) => {
    setSelectedTemplate(templateId);
    const tpl = WORKOUT_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setDaysCount(tpl.daysCount);
    setDays(
      tpl.days.map((d) => ({
        focus: d.focus,
        exercises: d.exercises.map((ex) => ({
          id: createId(),
          name: ex.name,
          setsReps: ex.setsReps,
          note: ex.note,
        })),
      }))
    );
    setExportError('');
    flashDeliveryStatus(`تم تطبيق قالب: ${tpl.name}`);
  };

  const updateDayFocus = (dayIdx: number, focus: string) => {
    setDays((prev) => prev.map((d, i) => (i === dayIdx ? { ...d, focus } : d)));
  };

  const updateExerciseField = (
    dayIdx: number,
    exIdx: number,
    field: 'name' | 'setsReps' | 'note',
    value: string
  ) => {
    setDays((prev) =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d;
        const nextEx = d.exercises.map((ex, j) => (j === exIdx ? { ...ex, [field]: value } : ex));
        return { ...d, exercises: nextEx };
      })
    );
    if (exportError) setExportError('');
  };

  const normalizeExerciseSets = (dayIdx: number, exIdx: number) => {
    setDays((prev) =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d;
        const nextEx = d.exercises.map((ex, j) =>
          j === exIdx ? { ...ex, setsReps: normalizeSetsReps(ex.setsReps) } : ex
        );
        return { ...d, exercises: nextEx };
      })
    );
  };

  const addExerciseRow = (dayIdx: number) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx ? { ...d, exercises: [...d.exercises, createEmptyExercise()] } : d
      )
    );
  };

  const deleteExerciseRow = (dayIdx: number, exIdx: number) => {
    setDays((prev) =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d;
        if (d.exercises.length > 1) {
          return { ...d, exercises: d.exercises.filter((_, j) => j !== exIdx) };
        }
        return { ...d, exercises: [createEmptyExercise()] };
      })
    );
  };

  const copyFromPreviousDay = (dayIdx: number) => {
    if (dayIdx === 0) return;
    setDays((prev) =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d;
        const prevDay = prev[dayIdx - 1];
        return {
          focus: prevDay.focus,
          exercises: prevDay.exercises.map((ex) => ({ ...ex, id: createId() })),
        };
      })
    );
  };

  const clearDay = (dayIdx: number) => {
    setDays((prev) => prev.map((d, i) => (i === dayIdx ? createEmptyDay(2) : d)));
  };

  const validateBeforeExport = (): boolean => {
    if (!athlete.name.trim()) {
      setExportError('يرجى إدخال اسم اللاعب قبل التصدير أو الإرسال.');
      return false;
    }
    const hasAnyExercise = days.some((d) => d.exercises.some((ex) => ex.name.trim() !== ''));
    if (!hasAnyExercise) {
      setExportError('يرجى إضافة تمرين واحد على الأقل في جدول الأيام.');
      return false;
    }
    setExportError('');
    return true;
  };

  const buildInteractiveLinkAndQR = async (
    silent = false
  ): Promise<{
    url: string;
    encoded: string;
    payload: CoursePayload;
  } | null> => {
    if (!validateBeforeExport()) return null;

    const cleanBase = (baseUrl.trim() || getDefaultBaseUrl()).split('#')[0];
    const payload = buildCoursePayload(athlete, days);
    const encoded = encodePayload(payload);
    const finalUrl = `${cleanBase}#c=${encoded}`;

    setGeneratedUrl(finalUrl);
    try {
      const qr = await QRCode.toDataURL(finalUrl, {
        width: 200,
        margin: 1,
        color: {
          dark: '#101010',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'M',
      });
      setQrDataUrl(qr);
      if (!silent) {
        flashDeliveryStatus('تم تجهيز رابط الكورس وباركود QR بنجاح');
      }
    } catch {
      setExportError('تعذر توليد رمز QR؛ يرجى المحاولة مرة أخرى.');
    }
    return { url: finalUrl, encoded, payload };
  };

  const handleCopyLink = async () => {
    const res = await buildInteractiveLinkAndQR(true);
    if (!res) return;
    try {
      await navigator.clipboard.writeText(res.url);
      setCopiedLink(true);
      flashDeliveryStatus('تم نسخ رابط الكورس الخاص باللاعب');
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      flashDeliveryStatus('تعذر النسخ التلقائي؛ يمكنك نسخ الرابط من الصندوق أعلاه.', true);
    }
  };

  const handlePreviewPlayerPage = async () => {
    const res = await buildInteractiveLinkAndQR(true);
    if (!res) return;
    onPreviewCourse(res.payload, res.encoded);
  };

  const handleSendWhatsApp = async () => {
    const res = await buildInteractiveLinkAndQR(true);
    if (!res) return;
    const waUrl = formatWhatsAppUrl(
      athlete.phone,
      athlete.name.trim(),
      athlete.goal.trim(),
      res.url
    );
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const handleDownloadPng = async () => {
    if (!validateBeforeExport()) return;
    if (!printSheetRef.current) return;

    setIsExportingPng(true);
    flashDeliveryStatus('جاري تجهيز صورة المطبعة عالية الدقة...');
    try {
      const dataUrl = await toPng(printSheetRef.current, {
        pixelRatio: 3,
        backgroundColor: '#101010',
        cacheBust: true,
      });
      const link = document.createElement('a');
      const safeName = athlete.name.trim().replace(/\s+/g, '_') || 'player_course';
      link.download = `BLACK_GYM_1_${safeName}.png`;
      link.href = dataUrl;
      link.click();
      flashDeliveryStatus('تم حفظ صورة الكورس عالية الدقة بنجاح');
    } catch {
      flashDeliveryStatus('حدث خطأ أثناء توليد الصورة؛ يرجى المحاولة مرة أخرى.', true);
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    const safeName = athlete.name.trim().replace(/\s+/g, '_') || 'player';
    link.download = `QR_BLACK_GYM_1_${safeName}.png`;
    link.href = qrDataUrl;
    link.click();
  };

  const handleClearAll = () => {
    setRawSummary('');
    setAthlete(EMPTY_ATHLETE);
    setSelectedTemplate('');
    setDaysCount(4);
    setDays(Array.from({ length: 4 }, () => createEmptyDay(3)));
    setGeneratedUrl('');
    setQrDataUrl('');
    setExportError('');
    setParseStatus({ text: '' });
    setDeliveryStatus({ text: '' });
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const inputClass =
    'w-full bg-[#141414] border border-[rgba(255,255,255,0.09)] rounded-[9px] text-white text-[0.92rem] px-3 py-2.5 outline-none transition-all focus:border-[#C6A45B] focus:ring-3 focus:ring-[rgba(198,164,91,0.13)] placeholder:text-[#6e6e6e]';

  const labelClass = 'block text-[0.85rem] font-semibold text-[#b3b3b3] mb-1.5';

  return (
    <div className="min-h-screen text-white">
      <div className="max-w-[980px] mx-auto px-[18px] pt-[26px] pb-[48px]">
        {/* Header */}
        <header className="relative overflow-hidden rounded-[18px] border border-[rgba(198,164,91,0.34)] bg-gradient-to-br from-[#181818] to-[#111111] p-6 mb-[22px] shadow-[0_18px_42px_rgba(0,0,0,0.55)]">
          <div
            className="absolute top-0 right-0 left-0 h-[3px]"
            style={{
              background:
                'linear-gradient(90deg, transparent, #C6A45B, #dfb968, #C6A45B, transparent)',
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-[15px]">
              <div className="w-16 h-16 rounded-[14px] bg-[#101010] border border-[rgba(198,164,91,0.34)] flex items-center justify-center shrink-0">
                <BrandLogo size={44} />
              </div>
              <div>
                <h1 className="text-[1.35rem] font-extrabold text-white leading-[1.2]">
                  BLACK <span className="text-[#C6A45B]">GYM 1</span>
                </h1>
                <p className="text-[0.92rem] font-semibold text-[#C6A45B] mt-0.5">
                  لوحة المدرب لإعداد الكورسات المخصصة
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenIntakeForm}
                className="inline-flex items-center gap-1.5 bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] rounded-[10px] px-3.5 py-2 text-[0.84rem] text-[#dfb968] font-bold hover:bg-[rgba(198,164,91,0.22)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ClipboardList className="w-4 h-4" />
                استمارة اللاعب
              </button>
              <a
                href="/assessment.html"
                download="BLACK_GYM_1_assessment.html"
                className="inline-flex items-center gap-1.5 bg-[#1f1f1f] border border-[rgba(255,255,255,0.12)] rounded-[10px] px-3 py-2 text-[0.82rem] text-[#d4d4d4] font-semibold hover:text-white hover:border-[#C6A45B] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#C6A45B]" />
                ملف الاستمارة
              </a>
              <a
                href="/course.html"
                download="BLACK_GYM_1_course.html"
                className="inline-flex items-center gap-1.5 bg-[#1f1f1f] border border-[rgba(255,255,255,0.12)] rounded-[10px] px-3 py-2 text-[0.82rem] text-[#d4d4d4] font-semibold hover:text-white hover:border-[#C6A45B] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#C6A45B]" />
                ملف الكورس
              </a>
              <div className="bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] rounded-full px-[15px] py-[7px] text-[0.85rem] text-[#dfb968] font-bold whitespace-nowrap">
                إشراف: كابتن حمزة
              </div>
              <button
                type="button"
                onClick={onLockDashboard}
                className="inline-flex items-center gap-1.5 bg-[rgba(224,90,90,0.1)] border border-[rgba(224,90,90,0.32)] rounded-[10px] px-3 py-2 text-[0.82rem] text-[#ffb0b0] font-bold hover:bg-[rgba(224,90,90,0.2)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5" />
                قفل اللوحة
              </button>
            </div>
          </div>
        </header>

        {/* Section 1: بيانات اللاعب */}
        <section className="rounded-[18px] bg-[#171717] border border-[rgba(255,255,255,0.09)] px-5 py-[22px] mb-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-[10px] mb-4 border-b border-[rgba(255,255,255,0.09)]">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-[8px] bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] text-[#C6A45B] font-bold text-[0.88rem] inline-flex items-center justify-center shrink-0 tabular-nums">
                1
              </span>
              <h2 className="text-[1.06rem] font-bold text-white">بيانات اللاعب</h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-xs font-semibold text-[#dfb968] hover:underline px-2 py-1 cursor-pointer"
              >
                تجربة نموذج جاهز
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 bg-[#1f1f1f] text-[#b3b3b3] border border-[rgba(255,255,255,0.09)] rounded-[9px] px-3.5 py-2 text-[0.86rem] font-semibold hover:text-white hover:border-[rgba(255,255,255,0.25)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                بدء لاعب جديد
              </button>
            </div>
          </div>

          {/* Paste Box */}
          <div className="bg-[#1f1f1f] border border-dashed border-[rgba(198,164,91,0.34)] rounded-[12px] p-3.5 mb-[18px]">
            <p className="text-[0.84rem] text-[#b3b3b3] mb-2.5">
              الصق ملخص استمارة اللاعب هنا لتوزيعه تلقائياً في الحقول أدناه مع إمكانية تعديل أي خانة يدوياً:
            </p>
            <textarea
              value={rawSummary}
              onChange={(e) => setRawSummary(e.target.value)}
              placeholder="الصق نص ملخص اللاعب القادم من واتساب..."
              className={`${inputClass} min-h-[88px] resize-y leading-relaxed`}
            />
            <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
              <button
                type="button"
                onClick={() => handleParseSummary()}
                className="inline-flex items-center gap-2 bg-gradient-to-br from-[#dfb968] to-[#C6A45B] text-[#101010] rounded-[9px] px-[18px] py-2.5 text-[0.92rem] font-extrabold hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
              >
                <Wand2 className="w-4 h-4" />
                توزيع البيانات تلقائياً
              </button>

              <button
                type="button"
                onClick={handlePasteAndParse}
                className="inline-flex items-center gap-2 bg-[rgba(198,164,91,0.12)] text-[#dfb968] border border-[rgba(198,164,91,0.34)] rounded-[9px] px-[15px] py-[9px] text-[0.88rem] font-bold hover:bg-[rgba(198,164,91,0.22)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ClipboardPaste className="w-4 h-4" />
                لصق وتوزيع
              </button>

              {parseStatus.text && (
                <span
                  className={`text-[0.86rem] font-semibold ${
                    parseStatus.isError ? 'text-[#ff9b9b]' : 'text-[#34c77b]'
                  }`}
                >
                  {parseStatus.text}
                </span>
              )}
            </div>
          </div>

          {/* Row 1: 3 columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[13px] mb-3">
            <div>
              <label htmlFor="pName" className={labelClass}>
                اسم اللاعب
              </label>
              <input
                id="pName"
                type="text"
                value={athlete.name}
                onChange={(e) => updateAthleteField('name', e.target.value)}
                placeholder="الاسم الكامل"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pPhone" className={labelClass}>
                رقم واتساب اللاعب
              </label>
              <input
                id="pPhone"
                type="tel"
                dir="ltr"
                value={athlete.phone}
                onChange={(e) => updateAthleteField('phone', e.target.value)}
                placeholder="07XXXXXXXXX"
                className={`${inputClass} text-right tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="pGoal" className={labelClass}>
                الهدف الأساسي
              </label>
              <input
                id="pGoal"
                type="text"
                value={athlete.goal}
                onChange={(e) => updateAthleteField('goal', e.target.value)}
                placeholder="تضخيم / تنشيف / لياقة..."
                className={inputClass}
              />
            </div>
          </div>

          {/* Row 2: 4 columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-[13px] mb-3">
            <div>
              <label htmlFor="pAge" className={labelClass}>
                العمر (سنة)
              </label>
              <input
                id="pAge"
                type="text"
                value={athlete.age}
                onChange={(e) => updateAthleteField('age', e.target.value)}
                placeholder="24"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="pWeight" className={labelClass}>
                الوزن (كغم)
              </label>
              <input
                id="pWeight"
                type="text"
                value={athlete.weight}
                onChange={(e) => updateAthleteField('weight', e.target.value)}
                placeholder="78"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="pHeight" className={labelClass}>
                الطول (سم)
              </label>
              <input
                id="pHeight"
                type="text"
                value={athlete.height}
                onChange={(e) => updateAthleteField('height', e.target.value)}
                placeholder="176"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="pMonths" className={labelClass}>
                مدة التمرين (أشهر)
              </label>
              <input
                id="pMonths"
                type="text"
                value={athlete.months}
                onChange={(e) => updateAthleteField('months', e.target.value)}
                placeholder="2"
                className={`${inputClass} tabular-nums`}
              />
            </div>
          </div>

          {/* Row 3: 3 columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[13px] mb-3">
            <div>
              <label htmlFor="pExperience" className={labelClass}>
                مستوى الخبرة
              </label>
              <input
                id="pExperience"
                type="text"
                value={athlete.experience}
                onChange={(e) => updateAthleteField('experience', e.target.value)}
                placeholder="مبتدئ / متوسط / متقدم"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pMobility" className={labelClass}>
                المدى الحركي
              </label>
              <input
                id="pMobility"
                type="text"
                value={athlete.mobility}
                onChange={(e) => updateAthleteField('mobility', e.target.value)}
                placeholder="جيد ومرن..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pEquipment" className={labelClass}>
                تفضيل الأداء
              </label>
              <input
                id="pEquipment"
                type="text"
                value={athlete.equipment}
                onChange={(e) => updateAthleteField('equipment', e.target.value)}
                placeholder="حرة / أجهزة / مزيج"
                className={inputClass}
              />
            </div>
          </div>

          {/* Row 4: 3 columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[13px] mb-3">
            <div>
              <label htmlFor="pInjuries" className={labelClass}>
                الإصابات
              </label>
              <input
                id="pInjuries"
                type="text"
                value={athlete.injuries}
                onChange={(e) => updateAthleteField('injuries', e.target.value)}
                placeholder="لا / تفاصيل الإصابة"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pSleep" className={labelClass}>
                النوم 8 ساعات أو أكثر
              </label>
              <input
                id="pSleep"
                type="text"
                value={athlete.sleep}
                onChange={(e) => updateAthleteField('sleep', e.target.value)}
                placeholder="نعم / لا"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pWork" className={labelClass}>
                جهد العمل عالٍ
              </label>
              <input
                id="pWork"
                type="text"
                value={athlete.work}
                onChange={(e) => updateAthleteField('work', e.target.value)}
                placeholder="نعم / لا"
                className={inputClass}
              />
            </div>
          </div>

          {/* Row 5: 4 columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-[13px]">
            <div>
              <label htmlFor="pSmoking" className={labelClass}>
                التدخين
              </label>
              <input
                id="pSmoking"
                type="text"
                value={athlete.smoking}
                onChange={(e) => updateAthleteField('smoking', e.target.value)}
                placeholder="نعم / لا"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pDiet" className={labelClass}>
                نظام غذاء متكامل
              </label>
              <input
                id="pDiet"
                type="text"
                value={athlete.diet}
                onChange={(e) => updateAthleteField('diet', e.target.value)}
                placeholder="نعم / لا"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pSupplements" className={labelClass}>
                المكملات الغذائية
              </label>
              <input
                id="pSupplements"
                type="text"
                value={athlete.supplements}
                onChange={(e) => updateAthleteField('supplements', e.target.value)}
                placeholder="نعم / لا"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="pSteroids" className={labelClass}>
                المنشطات
              </label>
              <input
                id="pSteroids"
                type="text"
                value={athlete.steroids}
                onChange={(e) => updateAthleteField('steroids', e.target.value)}
                placeholder="نعم / لا"
                className={inputClass}
              />
            </div>
          </div>

          {/* Smart Alerts Strip */}
          {smartAlerts.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3.5 pt-3 border-t border-[rgba(255,255,255,0.09)]">
              {smartAlerts.map((al) => (
                <span
                  key={al.id}
                  className={`text-[0.82rem] font-bold px-3 py-1 rounded-full border ${
                    al.danger
                      ? 'bg-[rgba(224,90,90,0.15)] border-[rgba(224,90,90,0.45)] text-[#ff9b9b]'
                      : 'bg-[rgba(230,169,71,0.14)] border-[rgba(230,169,71,0.45)] text-[#f3c677]'
                  }`}
                >
                  {al.text}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: تصميم جداول التمارين المخصصة */}
        <section className="rounded-[18px] bg-[#171717] border border-[rgba(255,255,255,0.09)] px-5 py-[22px] mb-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-[10px] mb-4 border-b border-[rgba(255,255,255,0.09)]">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-[8px] bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] text-[#C6A45B] font-bold text-[0.88rem] inline-flex items-center justify-center shrink-0 tabular-nums">
                2
              </span>
              <h2 className="text-[1.06rem] font-bold text-white">تصميم جداول التمارين المخصصة</h2>
            </div>

            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C6A45B]" />
              <select
                aria-label="تطبيق قالب جاهز"
                value={selectedTemplate}
                onChange={(e) => handleApplyTemplate(e.target.value)}
                className="bg-[#141414] border border-[rgba(198,164,91,0.34)] rounded-[9px] text-[#dfb968] text-[0.84rem] font-semibold px-3 py-1.5 outline-none focus:border-[#C6A45B]"
              >
                <option value="">قالب جاهز (اختياري)...</option>
                {WORKOUT_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 mb-[18px] bg-[#1f1f1f] px-[15px] py-[13px] rounded-[12px] border border-[rgba(255,255,255,0.09)]">
            <label htmlFor="daysCountSelect" className="text-[0.92rem] font-bold text-white">
              عدد أيام التمرين في الأسبوع:
            </label>
            <select
              id="daysCountSelect"
              value={daysCount}
              onChange={(e) => handleDaysCountChange(Number(e.target.value))}
              className="bg-[#141414] border border-[rgba(255,255,255,0.12)] rounded-[9px] text-white text-[0.92rem] px-3 py-2 outline-none focus:border-[#C6A45B] min-w-[145px]"
            >
              <option value="2">يومان (2)</option>
              <option value="3">3 أيام</option>
              <option value="4">4 أيام</option>
              <option value="5">5 أيام</option>
              <option value="6">6 أيام</option>
              <option value="7">7 أيام</option>
            </select>
            <span className="text-[0.84rem] text-[#b3b3b3]">
              اكتب التمرين بالعربي وسيتم ربطه تلقائياً ببحث يوتيوب الإنجليزي في نسخة الرابط.
            </span>
          </div>

          <div className="space-y-4">
            {days.map((day, dIdx) => {
              const { exercisesCount, totalSets } = countDayStats(day);
              return (
                <div
                  key={dIdx}
                  className="bg-[#1f1f1f] border border-[rgba(255,255,255,0.09)] rounded-[12px] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 mb-3 border-b border-[rgba(255,255,255,0.09)]">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="bg-[#C6A45B] text-[#101010] font-extrabold text-[0.85rem] px-3 py-1 rounded-[8px]">
                        {DAY_NAMES[dIdx] || `اليوم ${dIdx + 1}`}
                      </span>

                      <input
                        type="text"
                        value={day.focus}
                        onChange={(e) => updateDayFocus(dIdx, e.target.value)}
                        placeholder="العضلة المستهدفة (مثال: صدر + تراي)"
                        className="bg-[#141414] border border-[rgba(255,255,255,0.09)] rounded-[9px] text-white text-[0.86rem] px-2.5 py-1.5 w-full sm:w-[220px] outline-none focus:border-[#C6A45B]"
                      />

                      <span className="text-[0.8rem] font-semibold text-[#C6A45B] tabular-nums">
                        {exercisesCount} تمارين • {totalSets} جولات
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-[7px]">
                      {dIdx > 0 && (
                        <button
                          type="button"
                          onClick={() => copyFromPreviousDay(dIdx)}
                          className="bg-[#141414] border border-[rgba(255,255,255,0.09)] text-[#b3b3b3] hover:text-white hover:border-[rgba(198,164,91,0.34)] text-[0.78rem] font-semibold px-2.5 py-[5px] rounded-[7px] transition-colors cursor-pointer"
                        >
                          نسخ من اليوم السابق
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => clearDay(dIdx)}
                        className="bg-[#141414] border border-[rgba(255,255,255,0.09)] text-[#b3b3b3] hover:text-white hover:border-[rgba(198,164,91,0.34)] text-[0.78rem] font-semibold px-2.5 py-[5px] rounded-[7px] transition-colors cursor-pointer"
                      >
                        تفريغ اليوم
                      </button>
                    </div>
                  </div>

                  {/* Table Header */}
                  <div className="hidden md:grid grid-cols-[2.2fr_1.1fr_1.8fr_38px] gap-2 px-1 pb-1.5 text-[0.8rem] font-bold text-[#C6A45B]">
                    <div>اسم التمرين (عربي / دارج)</div>
                    <div>المجموعات × التكرارات</div>
                    <div>ملاحظة الكابتن</div>
                    <div></div>
                  </div>

                  {/* Exercise Rows */}
                  <div className="space-y-2">
                    {day.exercises.map((ex, eIdx) => (
                      <div
                        key={ex.id}
                        className="grid grid-cols-1 md:grid-cols-[2.2fr_1.1fr_1.8fr_38px] gap-2 items-center bg-[#141414] md:bg-transparent p-2.5 md:p-0 rounded-[10px] border border-[rgba(255,255,255,0.09)] md:border-0"
                      >
                        <input
                          type="text"
                          value={ex.name}
                          onChange={(e) => updateExerciseField(dIdx, eIdx, 'name', e.target.value)}
                          placeholder="مثال: بنش بريس مستوي دمبل"
                          className="w-full bg-[#141414] border border-[rgba(255,255,255,0.09)] rounded-[9px] text-white text-[0.88rem] px-2.5 py-[9px] outline-none focus:border-[#C6A45B]"
                        />

                        <input
                          type="text"
                          value={ex.setsReps}
                          onChange={(e) =>
                            updateExerciseField(dIdx, eIdx, 'setsReps', e.target.value)
                          }
                          onBlur={() => normalizeExerciseSets(dIdx, eIdx)}
                          placeholder="مثال: 4 × 10-12"
                          className="w-full bg-[#141414] border border-[rgba(255,255,255,0.09)] rounded-[9px] text-[#dfb968] font-semibold text-[0.88rem] px-2.5 py-[9px] outline-none focus:border-[#C6A45B] tabular-nums"
                        />

                        <input
                          type="text"
                          value={ex.note}
                          onChange={(e) => updateExerciseField(dIdx, eIdx, 'note', e.target.value)}
                          placeholder="توجيه الأداء أو تنبيه خاص..."
                          className="w-full bg-[#141414] border border-[rgba(255,255,255,0.09)] rounded-[9px] text-white text-[0.88rem] px-2.5 py-[9px] outline-none focus:border-[#C6A45B]"
                        />

                        <button
                          type="button"
                          onClick={() => deleteExerciseRow(dIdx, eIdx)}
                          title="حذف التمرين"
                          className="w-full md:w-[36px] h-[36px] rounded-[8px] border border-[rgba(224,90,90,0.3)] bg-[rgba(224,90,90,0.1)] text-[#ff9b9b] hover:bg-[rgba(224,90,90,0.22)] font-bold inline-flex items-center justify-center cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => addExerciseRow(dIdx)}
                    className="mt-2 w-full py-2 rounded-[8px] border border-dashed border-[rgba(198,164,91,0.34)] bg-[rgba(198,164,91,0.06)] text-[#dfb968] hover:bg-[rgba(198,164,91,0.14)] text-[0.86rem] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    إضافة تمرين جديد لهذا اليوم
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: تجهيز وإرسال الكورس */}
        <section className="rounded-[18px] bg-[#171717] border border-[rgba(255,255,255,0.09)] px-5 py-[22px] mb-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-[10px] mb-4 border-b border-[rgba(255,255,255,0.09)]">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-[8px] bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] text-[#C6A45B] font-bold text-[0.88rem] inline-flex items-center justify-center shrink-0 tabular-nums">
                3
              </span>
              <h2 className="text-[1.06rem] font-bold text-white">تجهيز وإرسال الكورس</h2>
            </div>
          </div>

          <div className="mb-3.5">
            <label htmlFor="playerPageBaseUrl" className={labelClass}>
              رابط صفحة عرض الكورس للاعب (بعد رفع الملف على الاستضافة المجانية)
            </label>
            <input
              id="playerPageBaseUrl"
              type="url"
              dir="ltr"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://black-gym-1.netlify.app"
              className={`${inputClass} text-left`}
            />
          </div>

          {exportError && (
            <div className="mb-3 p-3 rounded-[9px] bg-[rgba(224,90,90,0.14)] border border-[rgba(224,90,90,0.45)] text-[#ff9b9b] text-[0.88rem] font-semibold">
              {exportError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-4 items-start">
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => buildInteractiveLinkAndQR(false)}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-br from-[#dfb968] to-[#C6A45B] text-[#101010] rounded-[9px] px-[18px] py-2.5 text-[0.92rem] font-extrabold hover:brightness-105 transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                تحديث الرابط وباركود الكورس
              </button>

              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="inline-flex items-center justify-center gap-2 bg-[#1fa855] hover:brightness-105 text-white rounded-[12px] px-5 py-[13px] text-[0.96rem] font-extrabold transition-all cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                إرسال رابط الكورس عبر واتساب إلى رقم اللاعب
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-2 bg-[rgba(198,164,91,0.12)] text-[#dfb968] border border-[rgba(198,164,91,0.34)] rounded-[9px] px-[15px] py-[9px] text-[0.88rem] font-bold hover:bg-[rgba(198,164,91,0.22)] transition-colors cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-[#34c77b]" /> : <Copy className="w-4 h-4" />}
                نسخ رابط الكورس الخاص باللاعب
              </button>

              <button
                type="button"
                onClick={handlePreviewPlayerPage}
                className="inline-flex items-center justify-center gap-2 bg-[#1f1f1f] text-[#dfb968] border border-[rgba(255,255,255,0.1)] rounded-[9px] px-[15px] py-[9px] text-[0.88rem] font-bold hover:border-[#C6A45B] transition-colors cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                معاينة صفحة اللاعب التفاعلية
              </button>

              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isExportingPng}
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-br from-[#dfb968] to-[#C6A45B] hover:brightness-105 disabled:opacity-60 text-[#101010] rounded-[12px] px-5 py-[13px] text-[0.96rem] font-extrabold transition-all cursor-pointer"
              >
                <ImageIcon className="w-5 h-5" />
                {isExportingPng
                  ? 'جاري تجهيز صورة المطبعة عالية الدقة...'
                  : 'حفظ صورة PNG عالية الدقة للمطبعة (بدون روابط يوتيوب)'}
              </button>

              <div
                dir="ltr"
                className="bg-[#141414] border border-[rgba(255,255,255,0.09)] rounded-[9px] px-3 py-2.5 text-[0.8rem] text-[#b3b3b3] break-all max-h-[76px] overflow-y-auto text-left"
              >
                {generatedUrl || 'سيظهر رابط الكورس الخاص باللاعب هنا بعد الضغط على التحديث...'}
              </div>

              {deliveryStatus.text && (
                <span
                  className={`text-[0.86rem] font-semibold mt-1 ${
                    deliveryStatus.isError ? 'text-[#ff9b9b]' : 'text-[#34c77b]'
                  }`}
                >
                  {deliveryStatus.text}
                </span>
              )}
            </div>

            {/* QR Panel */}
            <div className="bg-[#1f1f1f] border border-[rgba(198,164,91,0.34)] rounded-[12px] p-3.5 text-center flex flex-col items-center justify-center min-h-[195px]">
              {qrDataUrl ? (
                <>
                  <div className="bg-white p-2.5 rounded-[10px] inline-flex items-center justify-center mb-2">
                    <img src={qrDataUrl} alt="باركود الكورس التفاعلي" className="w-[150px] h-[150px]" />
                  </div>
                  <div className="text-[0.8rem] text-[#b3b3b3] mb-2">
                    باركود الكورس التفاعلي — يمسحه اللاعب بكاميرا الهاتف
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#dfb968] hover:underline cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    حفظ صورة الباركود
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 text-[#808080]">
                  <QrCode className="w-12 h-12 text-[rgba(198,164,91,0.45)]" />
                  <div className="text-[0.8rem] text-[#b3b3b3]">
                    باركود الكورس التفاعلي — يمسحه اللاعب بكاميرا الهاتف
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-[34px] pt-4 border-t border-[rgba(255,255,255,0.09)] text-center text-[0.82rem] font-light text-[#808080]">
          اعداد كرار مجيد
        </footer>
      </div>

      {/* Hidden High-Res Print Sheet for PNG Export (NO YouTube Links) */}
      <PrintSheet sheetRef={printSheetRef} athlete={athlete} days={days} />
    </div>
  );
};

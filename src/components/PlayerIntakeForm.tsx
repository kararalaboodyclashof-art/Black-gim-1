import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Download, MessageCircle } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface PlayerIntakeFormProps {
  onBackToCoach?: () => void;
}

const COACH_WHATSAPP = '9647800550736';

export const PlayerIntakeForm: React.FC<PlayerIntakeFormProps> = ({ onBackToCoach }) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [months, setMonths] = useState('');

  const [goal, setGoal] = useState('تضخيم عضلي');
  const [experience, setExperience] = useState('مبتدئ');
  const [mobility, setMobility] = useState('جيد ومرن');
  const [equipment, setEquipment] = useState('مزيج بين الأوزان الحرة والأجهزة');

  const [hasInjuries, setHasInjuries] = useState<'لا' | 'نعم'>('لا');
  const [injuryDetails, setInjuryDetails] = useState('');
  const [sleep8, setSleep8] = useState<'نعم' | 'لا'>('نعم');
  const [hardWork, setHardWork] = useState<'نعم' | 'لا'>('لا');
  const [smoking, setSmoking] = useState<'نعم' | 'لا'>('لا');
  const [diet, setDiet] = useState<'نعم' | 'لا'>('لا');
  const [supplements, setSupplements] = useState<'نعم' | 'لا'>('لا');
  const [steroids, setSteroids] = useState<'نعم' | 'لا'>('لا');

  const [nameError, setNameError] = useState(false);
  const [phoneError, setPhoneError] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; type: 'error' | 'success' } | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  const validate = (): boolean => {
    setNameError(false);
    setPhoneError(false);

    if (!fullName.trim()) {
      setNameError(true);
      setFeedback({ text: 'يرجى إدخال الاسم الكامل قبل المتابعة.', type: 'error' });
      return false;
    }

    if (!phone.trim()) {
      setPhoneError(true);
      setFeedback({
        text: 'يرجى إدخال رقم واتساب اللاعب بصيغة 07XXXXXXXXX قبل المتابعة.',
        type: 'error',
      });
      return false;
    }

    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setPhoneError(true);
      setFeedback({
        text: 'يرجى التحقق من صحة رقم الهاتف (مثال: 07801234567).',
        type: 'error',
      });
      return false;
    }

    return true;
  };

  const buildSummaryText = (): string => {
    const injuryText =
      hasInjuries === 'نعم' ? injuryDetails.trim() || 'نعم (يوجد إصابة)' : 'لا';

    return [
      'استمارة لاعب — BLACK GYM 1',
      `الاسم: ${fullName.trim()}`,
      `رقم الهاتف: ${phone.trim()}`,
      `العمر: ${age.trim() || '—'} سنة`,
      `الوزن: ${weight.trim() || '—'} كغم | الطول: ${height.trim() || '—'} سم`,
      `مدة التمرين بالأشهر: ${months.trim() || '0'} شهر`,
      `الهدف الأساسي: ${goal}`,
      `مستوى الخبرة: ${experience}`,
      `المدى الحركي: ${mobility}`,
      `تفضيل الأداء: ${equipment}`,
      `الإصابات: ${injuryText}`,
      `النوم 8 ساعات أو أكثر: ${sleep8}`,
      `جهد العمل عالٍ: ${hardWork}`,
      `التدخين: ${smoking}`,
      `نظام غذاء متكامل: ${diet}`,
      `المكملات الغذائية: ${supplements}`,
      `المنشطات: ${steroids}`,
    ].join('\n');
  };

  const handleSendWhatsApp = () => {
    if (!validate()) return;
    const summary = buildSummaryText();
    const waUrl = `https://wa.me/${COACH_WHATSAPP}?text=${encodeURIComponent(summary)}`;
    setFeedback({ text: 'تم تجهيز الاستمارة؛ جاري فتح واتساب كابتن حمزة...', type: 'success' });
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  const handleCopySummary = async () => {
    if (!validate()) return;
    const summary = buildSummaryText();
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setFeedback({
        text: 'تم نسخ ملخص البيانات بنجاح! يمكنك الآن لصقه وإرساله للكابتن.',
        type: 'success',
      });
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setFeedback({ text: 'تعذر النسخ التلقائي؛ يرجى المحاولة مرة أخرى.', type: 'error' });
    }
  };

  const inputBase =
    'w-full bg-[#141414] border border-[rgba(255,255,255,0.09)] rounded-[9px] text-white text-[0.94rem] px-3.5 py-2.5 outline-none transition-all focus:border-[#C6A45B] focus:ring-3 focus:ring-[rgba(198,164,91,0.14)] placeholder:text-[#6b6b6b]';

  const labelBase = 'block text-[0.88rem] font-semibold text-[#b3b3b3] mb-1.5';

  const renderYesNo = (
    label: string,
    value: 'نعم' | 'لا',
    onChange: (val: 'نعم' | 'لا') => void
  ) => (
    <div>
      <span className={labelBase}>{label}</span>
      <div className="grid grid-cols-2 gap-2.5">
        {(['نعم', 'لا'] as const).map((opt) => {
          const active = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={`min-h-[44px] rounded-[9px] border font-bold text-[0.92rem] transition-all cursor-pointer ${
                active
                  ? 'bg-[rgba(198,164,91,0.14)] border-[#C6A45B] text-[#dfb968] ring-2 ring-[rgba(198,164,91,0.14)]'
                  : 'bg-[#141414] border-[rgba(255,255,255,0.09)] text-[#b3b3b3] hover:text-white hover:border-[rgba(198,164,91,0.34)]'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#101010] text-white">
      <div className="max-w-[780px] mx-auto px-4 pt-6 pb-12">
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
              <div className="w-16 h-16 rounded-[14px] bg-[#101010] border border-[rgba(198,164,91,0.34)] flex items-center justify-center shrink-0">
                <BrandLogo size={44} />
              </div>
              <div>
                <h1 className="text-[1.35rem] font-extrabold text-white leading-tight">
                  BLACK <span className="text-[#C6A45B]">GYM 1</span>
                </h1>
                <p className="text-[0.92rem] font-semibold text-[#dfb968] mt-1">
                  استمارة إعداد الكورس التدريبي — إشراف كابتن حمزة
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href="/assessment.html"
                download="BLACK_GYM_1_assessment.html"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[9px] bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] text-xs font-bold text-[#dfb968] hover:bg-[rgba(198,164,91,0.22)] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                تحميل ملف HTML مستقل
              </a>
              {onBackToCoach && (
                <button
                  type="button"
                  onClick={onBackToCoach}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[9px] bg-[#1f1f1f] border border-[rgba(255,255,255,0.12)] text-xs font-semibold text-[#d4d4d4] hover:text-white hover:border-[#C6A45B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-[#C6A45B]" />
                  لوحة المدرب
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Card 1: البيانات الأساسية */}
        <section className="rounded-[18px] bg-[#171717] border border-[rgba(255,255,255,0.09)] p-5 sm:p-6 mb-[18px]">
          <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-[rgba(255,255,255,0.09)]">
            <span className="w-7 h-7 rounded-[8px] bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] text-[#C6A45B] font-bold text-sm inline-flex items-center justify-center shrink-0 tabular-nums">
              1
            </span>
            <h2 className="text-[1.06rem] font-bold text-white">البيانات الأساسية</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label htmlFor="intakeName" className={labelBase}>
                الاسم الكامل <span className="text-[#dfb968]">*</span>
              </label>
              <input
                id="intakeName"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setNameError(false);
                }}
                placeholder="اكتب اسمك الكامل"
                className={`${inputBase} ${
                  nameError ? '!border-[rgba(224,90,90,0.8)] !ring-3 !ring-[rgba(224,90,90,0.14)]' : ''
                }`}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="intakePhone" className={labelBase}>
                رقم واتساب اللاعب <span className="text-[#dfb968]">*</span>
              </label>
              <input
                id="intakePhone"
                type="tel"
                dir="ltr"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setPhoneError(false);
                }}
                placeholder="07XXXXXXXXX"
                className={`${inputBase} text-right tabular-nums ${
                  phoneError
                    ? '!border-[rgba(224,90,90,0.8)] !ring-3 !ring-[rgba(224,90,90,0.14)]'
                    : ''
                }`}
              />
            </div>

            <div>
              <label htmlFor="intakeAge" className={labelBase}>
                العمر بالسنوات
              </label>
              <input
                id="intakeAge"
                type="number"
                min={10}
                max={90}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="مثال: 24"
                className={`${inputBase} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="intakeWeight" className={labelBase}>
                الوزن بالكغم
              </label>
              <input
                id="intakeWeight"
                type="number"
                min={25}
                max={250}
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="مثال: 78"
                className={`${inputBase} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="intakeHeight" className={labelBase}>
                الطول بالسم
              </label>
              <input
                id="intakeHeight"
                type="number"
                min={100}
                max={240}
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="مثال: 176"
                className={`${inputBase} tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="intakeMonths" className={labelBase}>
                مدة التمرين السابقة بالأشهر
              </label>
              <input
                id="intakeMonths"
                type="number"
                min={0}
                max={360}
                value={months}
                onChange={(e) => setMonths(e.target.value)}
                placeholder="مثال: 6 (أو 0 للمبتدئ)"
                className={`${inputBase} tabular-nums`}
              />
            </div>
          </div>
        </section>

        {/* Card 2: الهدف والأسلوب التدريبي */}
        <section className="rounded-[18px] bg-[#171717] border border-[rgba(255,255,255,0.09)] p-5 sm:p-6 mb-[18px]">
          <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-[rgba(255,255,255,0.09)]">
            <span className="w-7 h-7 rounded-[8px] bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] text-[#C6A45B] font-bold text-sm inline-flex items-center justify-center shrink-0 tabular-nums">
              2
            </span>
            <h2 className="text-[1.06rem] font-bold text-white">الهدف والأسلوب التدريبي</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="intakeGoal" className={labelBase}>
                الهدف الأساسي
              </label>
              <select
                id="intakeGoal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className={inputBase}
              >
                <option value="تضخيم عضلي">تضخيم عضلي</option>
                <option value="تنشيف وحرق دهون">تنشيف وحرق دهون</option>
                <option value="إعادة تشكيل الجسم">إعادة تشكيل الجسم</option>
                <option value="زيادة القوة واللياقة">زيادة القوة واللياقة</option>
              </select>
            </div>

            <div>
              <label htmlFor="intakeExp" className={labelBase}>
                مستوى الخبرة
              </label>
              <select
                id="intakeExp"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className={inputBase}
              >
                <option value="مبتدئ">مبتدئ</option>
                <option value="متوسط">متوسط</option>
                <option value="متقدم">متقدم</option>
              </select>
            </div>

            <div>
              <label htmlFor="intakeMob" className={labelBase}>
                المدى الحركي والمرونة
              </label>
              <select
                id="intakeMob"
                value={mobility}
                onChange={(e) => setMobility(e.target.value)}
                className={inputBase}
              >
                <option value="جيد ومرن">جيد ومرن</option>
                <option value="متوسط">متوسط</option>
                <option value="محدود في بعض المفاصل">محدود في بعض المفاصل</option>
              </select>
            </div>

            <div>
              <label htmlFor="intakeEq" className={labelBase}>
                تفضيل أداء التمارين
              </label>
              <select
                id="intakeEq"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                className={inputBase}
              >
                <option value="مزيج بين الأوزان الحرة والأجهزة">مزيج بين الأوزان الحرة والأجهزة</option>
                <option value="الأوزان الحرة">الأوزان الحرة</option>
                <option value="الأجهزة">الأجهزة</option>
              </select>
            </div>
          </div>
        </section>

        {/* Card 3: الحالة الصحية ونمط الحياة */}
        <section className="rounded-[18px] bg-[#171717] border border-[rgba(255,255,255,0.09)] p-5 sm:p-6 mb-[18px]">
          <div className="flex items-center gap-2.5 pb-2.5 mb-4 border-b border-[rgba(255,255,255,0.09)]">
            <span className="w-7 h-7 rounded-[8px] bg-[rgba(198,164,91,0.12)] border border-[rgba(198,164,91,0.34)] text-[#C6A45B] font-bold text-sm inline-flex items-center justify-center shrink-0 tabular-nums">
              3
            </span>
            <h2 className="text-[1.06rem] font-bold text-white">الحالة الصحية ونمط الحياة</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              {renderYesNo('هل توجد إصابات سابقة أو حالية؟', hasInjuries, setHasInjuries)}
              {hasInjuries === 'نعم' && (
                <div className="mt-2.5 p-3 rounded-[12px] bg-[#1f1f1f] border border-[rgba(198,164,91,0.34)]">
                  <label htmlFor="intakeInjuryDetails" className={labelBase}>
                    تفاصيل الإصابة وموضعها:
                  </label>
                  <textarea
                    id="intakeInjuryDetails"
                    value={injuryDetails}
                    onChange={(e) => setInjuryDetails(e.target.value)}
                    placeholder="اذكر موضع الإصابة وطبيعتها (مثال: ألم في الكتف الأيمن أو أسفل الظهر)..."
                    className={`${inputBase} min-h-[82px] resize-y`}
                  />
                </div>
              )}
            </div>

            {renderYesNo('هل تنام 8 ساعات أو أكثر يومياً؟', sleep8, setSleep8)}
            {renderYesNo('هل طبيعة عملك تتطلب جهداً بدنياً عالياً؟', hardWork, setHardWork)}
            {renderYesNo('هل أنت مدخن؟', smoking, setSmoking)}
            {renderYesNo('هل تلتزم حالياً بنظام غذائي؟', diet, setDiet)}
            {renderYesNo('هل تستخدم مكملات غذائية؟', supplements, setSupplements)}
            {renderYesNo('هل تستخدم منشطات هرمونية؟', steroids, setSteroids)}
          </div>
        </section>

        {feedback && (
          <div
            role="alert"
            className={`mb-4 px-4 py-3 rounded-[12px] border text-[0.9rem] font-semibold ${
              feedback.type === 'error'
                ? 'bg-[rgba(224,90,90,0.12)] border-[rgba(224,90,90,0.45)] text-[#ff9e9e]'
                : 'bg-[rgba(52,199,123,0.12)] border-[rgba(52,199,123,0.42)] text-[#6ee7a8]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={handleSendWhatsApp}
            className="w-full min-h-[50px] bg-[#1fa855] hover:brightness-105 text-white rounded-[12px] px-5 py-3.5 text-[1rem] font-extrabold inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
            إرسال البيانات مباشرة إلى واتساب كابتن حمزة
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className="w-full min-h-[48px] bg-[rgba(198,164,91,0.12)] hover:bg-[rgba(198,164,91,0.22)] text-[#dfb968] border border-[rgba(198,164,91,0.34)] rounded-[12px] px-5 py-3 text-[0.96rem] font-bold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-5 h-5 text-[#34c77b]" /> : <Copy className="w-5 h-5" />}
            نسخ ملخص البيانات
          </button>
        </div>

        <footer className="mt-8 pt-4 border-t border-[rgba(255,255,255,0.09)] text-center text-[0.82rem] font-light text-[#808080]">
          اعداد كرار مجيد
        </footer>
      </div>
    </div>
  );
};

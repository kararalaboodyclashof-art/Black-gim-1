import {
  AthleteProfile,
  CoursePayload,
  DayPlan,
  ExerciseRow,
  SmartAlert,
  WorkoutTemplate,
} from '../types/course';

export const DAY_NAMES = [
  'اليوم الأول',
  'اليوم الثاني',
  'اليوم الثالث',
  'اليوم الرابع',
  'اليوم الخامس',
  'اليوم السادس',
  'اليوم السابع',
];

export const COACH_BIO =
  'مدرب كمال أجسام حائز على شهادة تدريبية معتمدة، ومشرف على أغلب الصالات الرياضية في مركز الديوانية، ومدرب لمئات اللاعبين. مشارك في 17 بطولة كمال أجسام • بطل بطولة NBC بوزن 70 • بطل بطولة العراق (المركز الأول) • بطل بطولة الفرات الأوسط 4 مرات (المركز الأول) • بطل بطولة محافظة الديوانية 5 مرات (المركز الأول).';

export const NUTRITION_NOTE =
  'يعتمد هذا الكورس على الأداء والالتزام داخل الصالة، وفي حال رغبتك في إسناده بخطة تغذية منفصلة، يوفر الكابتن برامج غذائية مخصصة تُبنى بحسب هدفك.';

export const EMPTY_ATHLETE: AthleteProfile = {
  name: '',
  phone: '',
  goal: '',
  age: '',
  weight: '',
  height: '',
  months: '',
  experience: '',
  mobility: '',
  equipment: '',
  injuries: '',
  sleep: '',
  work: '',
  smoking: '',
  diet: '',
  supplements: '',
  steroids: '',
};

export const SAMPLE_ATHLETE_SUMMARY = `استمارة لاعب — BLACK GYM 1
الاسم: علي حسين كريم
رقم الهاتف: 07801234567
العمر: 24 سنة
الوزن: 76 كغم | الطول: 178 سم
مدة التمرين بالأشهر: 8 شهر
الهدف الأساسي: تضخيم عضلي
مستوى الخبرة: متوسط
المدى الحركي: جيد ومرن
تفضيل الأداء: مزيج بين الأوزان الحرة والأجهزة
الإصابات: لا
النوم 8 ساعات أو أكثر: لا
جهد العمل عالٍ: نعم
التدخين: لا
نظام غذاء متكامل: نعم
المكملات الغذائية: نعم
المنشطات: لا`;

export function createId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function createEmptyExercise(): ExerciseRow {
  return { id: createId(), name: '', setsReps: '', note: '' };
}

export function createEmptyDay(rowCount = 3): DayPlan {
  return {
    focus: '',
    exercises: Array.from({ length: rowCount }, () => createEmptyExercise()),
  };
}

export function normalizeSetsReps(raw: string): string {
  if (!raw) return '';
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[*xX×في]+/g, ' × ')
    .replace(/\s*×\s*/g, ' × ');
}

export function countDayStats(day: DayPlan): { exercisesCount: number; totalSets: number } {
  const validExercises = day.exercises.filter((e) => e.name.trim() !== '');
  let totalSets = 0;
  for (const ex of validExercises) {
    const match = ex.setsReps.trim().match(/^(\d+)/);
    if (match) {
      totalSets += parseInt(match[1], 10);
    }
  }
  return { exercisesCount: validExercises.length, totalSets };
}

/**
 * Parses pasted Arabic WhatsApp/form summary into AthleteProfile fields.
 * Matches every key produced by the player intake form verbatim.
 */
export function parseAthleteSummary(rawText: string): Partial<AthleteProfile> {
  const result: Partial<AthleteProfile> = {};
  if (!rawText.trim()) return result;

  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const assignIfMatch = (
    line: string,
    patterns: RegExp[],
    key: keyof AthleteProfile,
    cleanRegex?: RegExp
  ) => {
    for (const pat of patterns) {
      const m = line.match(pat);
      if (m && m[1]) {
        let val = m[1].trim();
        if (cleanRegex) {
          val = val.replace(cleanRegex, '').trim();
        }
        if (val) {
          result[key] = val;
        }
        return true;
      }
    }
    return false;
  };

  for (const line of lines) {
    const wMatch = line.match(/(?:الوزن|وزن)\s*[:：\-]?\s*([^\s|]+(?:\s*كغم|\s*كيلو)?)/i);
    const hMatch = line.match(/(?:الطول|طول)\s*[:：\-]?\s*([^\s|]+(?:\s*سم)?)/i);
    if (wMatch && wMatch[1]) {
      result.weight = wMatch[1].replace(/(?:كغم|كيلو|kg)/gi, '').trim();
    }
    if (hMatch && hMatch[1]) {
      result.height = hMatch[1].replace(/(?:سم|cm)/gi, '').trim();
    }
    if (wMatch || hMatch) continue;

    if (assignIfMatch(line, [/^(?:الاسم|اسم اللاعب|الإسم)\s*[:：\-]\s*(.+)$/i], 'name')) continue;
    if (
      assignIfMatch(
        line,
        [/^(?:رقم الهاتف|الهاتف|الموبايل|الرقم|واتساب|رقم واتساب اللاعب)\s*[:：\-]\s*(.+)$/i],
        'phone'
      )
    )
      continue;
    if (assignIfMatch(line, [/^(?:العمر|السن)\s*[:：\-]\s*(.+)$/i], 'age', /سنة|عام/gi))
      continue;
    if (
      assignIfMatch(
        line,
        [/^(?:مدة التمرين بالأشهر|مدة التمرين|المدة|أشهر التدريب)\s*[:：\-]\s*(.+)$/i],
        'months',
        /أشهر|شهر/gi
      )
    )
      continue;
    if (assignIfMatch(line, [/^(?:الهدف الأساسي|الهدف|هدف اللاعب)\s*[:：\-]\s*(.+)$/i], 'goal'))
      continue;
    if (
      assignIfMatch(line, [/^(?:مستوى الخبرة|الخبرة|المستوى)\s*[:：\-]\s*(.+)$/i], 'experience')
    )
      continue;
    if (
      assignIfMatch(
        line,
        [/^(?:المدى الحركي|الحركة|الحركية|المرونة)\s*[:：\-]\s*(.+)$/i],
        'mobility'
      )
    )
      continue;
    if (
      assignIfMatch(
        line,
        [/^(?:تفضيل الأداء|المعدات|الأجهزة|الأدوات)\s*[:：\-]\s*(.+)$/i],
        'equipment'
      )
    )
      continue;
    if (assignIfMatch(line, [/^(?:الإصابات|إصابات|الآلام|إصابة)\s*[:：\-]\s*(.+)$/i], 'injuries'))
      continue;
    if (
      assignIfMatch(
        line,
        [/^(?:النوم 8 ساعات أو أكثر|النوم|ساعات النوم)\s*[:：\-]\s*(.+)$/i],
        'sleep'
      )
    )
      continue;
    if (
      assignIfMatch(
        line,
        [/^(?:جهد العمل عالٍ|جهد العمل عال|العمل|طبيعة العمل)\s*[:：\-]\s*(.+)$/i],
        'work'
      )
    )
      continue;
    if (assignIfMatch(line, [/^(?:التدخين|تدخين)\s*[:：\-]\s*(.+)$/i], 'smoking')) continue;
    if (
      assignIfMatch(
        line,
        [/^(?:نظام غذاء متكامل|النظام الغذائي|الغذاء|الأكل)\s*[:：\-]\s*(.+)$/i],
        'diet'
      )
    )
      continue;
    if (
      assignIfMatch(
        line,
        [/^(?:المكملات الغذائية|المكملات|مكملات)\s*[:：\-]\s*(.+)$/i],
        'supplements'
      )
    )
      continue;
    if (
      assignIfMatch(line, [/^(?:المنشطات|الهرمونات|الستيرويدات)\s*[:：\-]\s*(.+)$/i], 'steroids')
    )
      continue;
  }

  return result;
}

/**
 * Generates smart coaching alert chips matching coach rules.
 */
export function generateSmartAlerts(athlete: AthleteProfile): SmartAlert[] {
  const alerts: SmartAlert[] = [];

  const injuries = athlete.injuries.trim();
  const mobility = athlete.mobility.trim();
  const sleep = athlete.sleep.trim();
  const work = athlete.work.trim();
  const equipment = athlete.equipment.trim();
  const smoking = athlete.smoking.trim();
  const diet = athlete.diet.trim();
  const steroids = athlete.steroids.trim();

  if (injuries && !/^(لا|لا يوجد|ماكو|سليم|-)$/i.test(injuries)) {
    alerts.push({
      id: 'injury',
      text: `تنبيه إصابة: ${injuries}`,
      danger: true,
    });
  }

  if (steroids === 'نعم') {
    alerts.push({
      id: 'steroids',
      text: 'يستخدم منشطات هرمونية (راقب الحمل والاستشفاء)',
      danger: true,
    });
  }

  if (mobility && mobility !== 'جيد ومرن') {
    alerts.push({
      id: 'mobility',
      text: `المدى الحركي: ${mobility}`,
      danger: false,
    });
  }

  const sleepNum = parseFloat(sleep.replace(/[^\d.]/g, ''));
  if (sleep === 'لا' || (!Number.isNaN(sleepNum) && sleepNum > 0 && sleepNum < 7)) {
    alerts.push({
      id: 'sleep',
      text: 'النوم أقل من 8 ساعات (راعِ الاستشفاء)',
      danger: false,
    });
  }

  if (work === 'نعم') {
    alerts.push({
      id: 'work',
      text: 'جهد عمل عالٍ (تجنب الإجهاد الزائد)',
      danger: false,
    });
  }

  if (smoking === 'نعم') {
    alerts.push({
      id: 'smoking',
      text: 'اللاعب مدخن (يفضل زيادة فترات الراحة قليلاً)',
      danger: false,
    });
  }

  if (diet === 'لا') {
    alerts.push({
      id: 'diet',
      text: 'غير ملتزم بنظام غذائي حالياً',
      danger: false,
    });
  }

  if (equipment) {
    alerts.push({
      id: 'equipment',
      text: `تفضيل الأداء: ${equipment}`,
      danger: false,
    });
  }

  return alerts;
}

/**
 * Translates common Arabic / Iraqi gym exercise terms to clean English YouTube search queries.
 */
export function buildEnglishYoutubeQuery(arabicExercise: string): string {
  const text = arabicExercise.trim();
  if (!text) return 'gym exercise proper form';

  if (/^[a-zA-Z0-9\s\-+()]+$/.test(text)) {
    return `${text} exercise proper form`;
  }

  const dictionary: Array<[RegExp, string]> = [
    [/بنش\s*بر[سي]س?\s*(مستوي|فلات)?\s*بار|صدر\s*مستوي\s*بار/i, 'barbell flat bench press form'],
    [/بنش\s*بر[سي]س?\s*(مستوي|فلات)?\s*دمبل|صدر\s*مستوي\s*دمبل/i, 'flat dumbbell bench press form'],
    [/بنش\s*بر[سي]س?\s*مائل\s*بار|صدر\s*(عالي|علوي|مائل)\s*بار/i, 'incline barbell bench press form'],
    [/بنش\s*بر[سي]س?\s*مائل\s*دمبل|صدر\s*(عالي|علوي|مائل)\s*دمبل/i, 'incline dumbbell bench press form'],
    [/صدر\s*سفلي|بنش\s*مائل\s*سفلي/i, 'decline bench press form'],
    [/تفتيح\s*(صدر)?\s*(كيبل|كابل|فراشة)|فراشة\s*صدر/i, 'cable chest fly exercise form'],
    [/تفتيح\s*(صدر)?\s*دمبل/i, 'dumbbell chest fly form'],
    [/غطس|ديبس/i, 'chest dips exercise form'],
    [/سحب\s*عالي\s*(أمامي|امامي|واسع|ضيق)?/i, 'lat pulldown exercise form'],
    [/سحب\s*(أرضي|ارضي|كيبل\s*جالس)/i, 'seated cable row exercise form'],
    [/تجديف\s*بار|منشار\s*بار/i, 'bent over barbell row form'],
    [/سحب\s*دمبل\s*(تك|واحد|ذراع)|منشار\s*دمبل/i, 'one arm dumbbell row form'],
    [/تي\s*بار|T-Bar/i, 't bar row exercise form'],
    [/بول\s*(أوفر|اوفر)/i, 'cable straight arm pulldown form'],
    [/ديدلفت\s*روماني/i, 'romanian deadlift exercise form'],
    [/ديدلفت/i, 'deadlift exercise proper form'],
    [/ضغط\s*كتف\s*(دمبل|دمبلز)/i, 'seated dumbbell shoulder press form'],
    [/ضغط\s*كتف\s*(بار|سميث|أمامي|امامي)/i, 'overhead barbell shoulder press form'],
    [/رفرفة\s*جانبي/i, 'dumbbell lateral raise form'],
    [/رفرفة\s*أمامي|رفرفة\s*امامي/i, 'dumbbell front raise form'],
    [/كتف\s*خلفي|فراشة\s*عكسي/i, 'rear delt reverse fly form'],
    [/شراغز|ترابيس/i, 'dumbbell shrugs trapezius form'],
    [/سكوات\s*هاك|هاك\s*سكوات/i, 'hack squat machine form'],
    [/سكوات/i, 'barbell back squat proper form'],
    [/دفع\s*رجل|ليج\s*برس|Leg\s*Press/i, 'leg press machine proper form'],
    [/رفرفة\s*(رجل|أرجل)?\s*أمامي|رجل\s*أمامي/i, 'leg extension machine form'],
    [/ثني\s*(رجل|أرجل)?\s*خلفي|رجل\s*خلفي/i, 'lying leg curl machine form'],
    [/لانجز|طعن/i, 'walking dumbbell lunges form'],
    [/بطات|سمانة/i, 'standing calf raise exercise form'],
    [/باي\s*(بار|زقزاق|مستقيم)/i, 'barbell bicep curl proper form'],
    [/باي\s*هامر|مطرقة/i, 'hammer curl dumbbell form'],
    [/باي\s*(دمبل|تبادل)/i, 'alternating dumbbell bicep curl form'],
    [/لاري\s*سكوت|بريتشر/i, 'preacher curl exercise form'],
    [/تراي\s*(حبل|كيبل|بوش)/i, 'tricep cable rope pushdown form'],
    [/تراي\s*فرنسي|زقزاق/i, 'ez bar skull crusher tricep form'],
    [/تراي\s*(خلف\s*الرأس|دمبل)/i, 'overhead dumbbell tricep extension form'],
    [/رفع\s*(أرجل|ارجل)|معدة|بطن|كرانش/i, 'hanging leg raise abs crunch form'],
    [/سواعد/i, 'forearm wrist curl exercise form'],
  ];

  for (const [pattern, english] of dictionary) {
    if (pattern.test(text)) {
      return english;
    }
  }

  const wordMap: Record<string, string> = {
    صدر: 'chest',
    ظهر: 'back',
    كتف: 'shoulder',
    أكتاف: 'shoulder',
    رجل: 'leg',
    أرجل: 'legs',
    باي: 'bicep',
    تراي: 'tricep',
    معدة: 'abs',
    بطن: 'abs',
    دمبل: 'dumbbell',
    دمبلز: 'dumbbell',
    بار: 'barbell',
    كيبل: 'cable',
    جهاز: 'machine',
    سميث: 'smith machine',
    مائل: 'incline',
    مستوي: 'flat',
    سفلي: 'decline',
    عالي: 'high',
    خلفي: 'rear',
    أمامي: 'front',
    جانبي: 'lateral',
    ضغط: 'press',
    سحب: 'pulldown',
    رفرفة: 'raise',
    تفتيح: 'fly',
  };

  const tokens = text.split(/\s+/);
  const translated = tokens.map((tok) => wordMap[tok] || '').filter(Boolean);
  if (translated.length > 0) {
    return `${Array.from(new Set(translated)).join(' ')} gym exercise form`;
  }

  return `${text} exercise form`;
}

export function buildCoursePayload(athlete: AthleteProfile, days: DayPlan[]): CoursePayload {
  const cleanedDays = days
    .map((day, idx) => ({
      t: DAY_NAMES[idx] || `اليوم ${idx + 1}`,
      f: day.focus.trim(),
      e: day.exercises
        .filter((ex) => ex.name.trim() !== '')
        .map((ex) => ({
          n: ex.name.trim(),
          s: normalizeSetsReps(ex.setsReps) || '3 × 10',
          m: ex.note.trim(),
        })),
    }))
    .filter((d) => d.f !== '' || d.e.length > 0);

  return {
    v: 1,
    p: {
      n: athlete.name.trim(),
      g: athlete.goal.trim(),
      a: athlete.age.trim(),
      w: athlete.weight.trim(),
      h: athlete.height.trim(),
      mo: athlete.months.trim(),
      ex: athlete.experience.trim(),
      mb: athlete.mobility.trim(),
      eq: athlete.equipment.trim(),
      in: athlete.injuries.trim(),
    },
    dt: new Date().toISOString().slice(0, 10),
    d: cleanedDays,
  };
}

export function encodePayload(payload: CoursePayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodePayload(encoded: string): CoursePayload | null {
  try {
    let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const raw = JSON.parse(json) as Record<string, unknown>;
    if (!raw || !Array.isArray(raw.d)) return null;

    if (raw.p && typeof raw.p === 'object') {
      return raw as unknown as CoursePayload;
    }
    return {
      v: Number(raw.v) || 1,
      p: {
        n: String(raw.n || ''),
        g: String(raw.g || ''),
        a: raw.a ? String(raw.a) : '',
        w: raw.w ? String(raw.w) : '',
        h: raw.h ? String(raw.h) : '',
        mo: raw.mo ? String(raw.mo) : '',
        ex: raw.ex ? String(raw.ex) : '',
        mb: raw.mb ? String(raw.mb) : '',
        eq: raw.eq ? String(raw.eq) : '',
        in: raw.in ? String(raw.in) : '',
      },
      dt: raw.dt ? String(raw.dt) : undefined,
      d: raw.d as CoursePayload['d'],
    };
  } catch {
    return null;
  }
}

export function formatPhoneForWhatsApp(rawPhone: string): string {
  let digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('07') && digits.length === 11) {
    digits = '964' + digits.slice(1);
  } else if (digits.startsWith('7') && digits.length === 10) {
    digits = '964' + digits;
  }
  return digits;
}

export function formatWhatsAppUrl(
  phone: string,
  athleteName: string,
  goal: string,
  courseUrl: string
): string {
  const waPhone = formatPhoneForWhatsApp(phone);

  const msgLines = [
    `مرحباً ${athleteName}،`,
    `تم إعداد برنامجك التدريبي المخصص في BLACK GYM 1 بإشراف كابتن حمزة${
      goal ? ` (الهدف: ${goal})` : ''
    }.`,
    '',
    'افتح الرابط التالي لاستعراض جدول تمارينك الكامل وملاحظات الكابتن:',
    courseUrl,
  ];

  const encodedMsg = encodeURIComponent(msgLines.join('\n'));
  return waPhone
    ? `https://wa.me/${waPhone}?text=${encodedMsg}`
    : `https://wa.me/?text=${encodedMsg}`;
}

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'upper_lower_4',
    name: '4 أيام: علوي / سفلي (Upper / Lower)',
    daysCount: 4,
    days: [
      {
        focus: 'علوي (تركيز صدر وظهر)',
        exercises: [
          { name: 'بنش برس مستوي بار', setsReps: '4 × 8-10', note: 'نزول بطيء 2 ثانية' },
          { name: 'سحب أرضي مسكة واسعة', setsReps: '4 × 10', note: 'سحب بالظهر بدون مرجحة' },
          { name: 'بنش برس مائل دمبل', setsReps: '3 × 10-12', note: 'أقصى مدى حركي' },
          { name: 'سحب عالي أمامي', setsReps: '3 × 10-12', note: 'عصر اللاتس بالأسفل' },
          { name: 'رفرفة جانبي دمبلز', setsReps: '4 × 12-15', note: 'تحكم كامل بالهبوط' },
          { name: 'باي بار مستقيم + تراي حبل', setsReps: '3 × 12', note: 'سوبر سيت' },
        ],
      },
      {
        focus: 'سفلي (تركيز أمامي وبطات)',
        exercises: [
          { name: 'سكوات هاك أو سميث', setsReps: '4 × 8-10', note: 'نزول عميق بتحكم' },
          { name: 'دفع رجلين جهاز', setsReps: '4 × 12', note: 'عدم قفل الركبة بالكامل' },
          { name: 'رفرفة رجل أمامي جهاز', setsReps: '3 × 12-15', note: 'ثبات ثانية بالأعلى' },
          { name: 'ثني رجل خلفي جهاز', setsReps: '3 × 12', note: 'أداء بطيء' },
          { name: 'بطات واقف جهاز', setsReps: '4 × 15-20', note: 'إطالة كاملة بالأسفل' },
        ],
      },
      {
        focus: 'علوي (تركيز أكتاف وذراع)',
        exercises: [
          { name: 'ضغط كتف جالس دمبلز', setsReps: '4 × 10', note: 'ثبات الظهر على المسند' },
          { name: 'تجديف جهاز T-Bar أو بار', setsReps: '4 × 10', note: 'تحكم بالإرجاع' },
          { name: 'تفتيح صدر كيبل (فراشة)', setsReps: '3 × 12-15', note: 'عصر الصدر بالمنتصف' },
          { name: 'كتف خلفي جهاز أو كيبل', setsReps: '4 × 15', note: 'تركيز على الخلفي' },
          { name: 'باي هامر دمبلز', setsReps: '3 × 12', note: 'تركيز عالي' },
          { name: 'تراي فرنسي زقزاق', setsReps: '3 × 12', note: 'ثبات المرفقين' },
        ],
      },
      {
        focus: 'سفلي (تركيز خلفي ومعدة)',
        exercises: [
          { name: 'ديدلفت روماني دمبلز أو بار', setsReps: '4 × 10', note: 'استقامة الظهر دائماً' },
          { name: 'لانجز مشي دمبلز', setsReps: '3 × 12 لكل رجل', note: 'خطوة متوازنة' },
          { name: 'ثني رجل خلفي جالس', setsReps: '4 × 12-15', note: 'أقصى انقباض' },
          { name: 'بطات جالس جهاز', setsReps: '4 × 15-20', note: 'إيقاف ثانية بالأسفل' },
          { name: 'معدة رفع أرجل معلق + كرانش', setsReps: '3 × 15', note: 'زفير عند الانقباض' },
        ],
      },
    ],
  },
  {
    id: 'ppl_3',
    name: '3 أيام: دفع / سحب / أرجل (PPL)',
    daysCount: 3,
    days: [
      {
        focus: 'دفع (صدر + كتف أمامي وجانبي + تراي)',
        exercises: [
          { name: 'بنش برس مائل دمبل', setsReps: '4 × 10', note: 'زاوية 30 درجة' },
          { name: 'صدر مستوي جهاز', setsReps: '3 × 12', note: 'عصر كامل' },
          { name: 'ضغط كتف جهاز أو دمبلز', setsReps: '3 × 10', note: 'مدى حركي كامل' },
          { name: 'رفرفة جانبي دمبلز', setsReps: '4 × 15', note: 'بدون مرجحة' },
          { name: 'تراي بوش داون كيبل', setsReps: '3 × 12-15', note: 'ثبات الكوعين' },
        ],
      },
      {
        focus: 'سحب (ظهر + كتف خلفي + باي)',
        exercises: [
          { name: 'سحب عالي مسكة متوسطة', setsReps: '4 × 10', note: 'فتح الصدر للأعلى' },
          { name: 'سحب أرضي ضيق', setsReps: '4 × 10-12', note: 'ثبات الظهر' },
          { name: 'بول أوفر كيبل حبل', setsReps: '3 × 12-15', note: 'إطالة كاملة للظهر' },
          { name: 'كتف خلفي كيبل عكسي', setsReps: '4 × 15', note: 'تحكم بطيء' },
          { name: 'باي تبادل دمبلز جالس', setsReps: '3 × 12', note: 'لف المعصم للأعلى' },
        ],
      },
      {
        focus: 'أرجل + معدة',
        exercises: [
          { name: 'دفع رجلين جهاز', setsReps: '4 × 12', note: 'تركيز بالهبوط' },
          { name: 'رفرفة أمامي جهاز', setsReps: '3 × 15', note: 'ثبات ثانية بالأعلى' },
          { name: 'ثني خلفي جهاز', setsReps: '4 × 12', note: 'أداء متحكم به' },
          { name: 'بطات جهاز', setsReps: '4 × 15-20', note: 'مدى كامل' },
          { name: 'كرانش جهاز أو أرضي', setsReps: '3 × 15-20', note: 'تركيز على البطن' },
        ],
      },
    ],
  },
  {
    id: 'bro_split_5',
    name: '5 أيام: كمال أجسام تقليدي (Bro Split)',
    daysCount: 5,
    days: [
      {
        focus: 'صدر + معدة',
        exercises: [
          { name: 'بنش برس مائل بار', setsReps: '4 × 10', note: 'تركيز على الصدر العلوي' },
          { name: 'بنش برس مستوي دمبل', setsReps: '4 × 10', note: 'توازن كامل' },
          { name: 'تفتيح كيبل علوي وسفلي', setsReps: '3 × 12-15', note: 'عصر الصدر' },
          { name: 'غطس صدر', setsReps: '3 × 10-12', note: 'ميلان خفيف للأمام' },
          { name: 'معدة رفع أرجل', setsReps: '3 × 15', note: 'بدون مرجحة' },
        ],
      },
      {
        focus: 'ظهر + سواعد',
        exercises: [
          { name: 'سحب عالي واسع', setsReps: '4 × 10', note: 'سحب بالمرفقين للأسفل' },
          { name: 'تجديف بار منحني', setsReps: '4 × 10', note: 'استقامة الظهر' },
          { name: 'سحب دمبل تك ذراع', setsReps: '3 × 10-12', note: 'إطالة كاملة' },
          { name: 'سحب أرضي واسع', setsReps: '3 × 12', note: 'عصر منتصف الظهر' },
          { name: 'سواعد بار معكوس', setsReps: '3 × 15', note: 'تحكم بالمعصم' },
        ],
      },
      {
        focus: 'أكتاف + ترابيس',
        exercises: [
          { name: 'ضغط كتف أمامي سميث', setsReps: '4 × 10', note: 'نزول لمستوى الذقن' },
          { name: 'رفرفة جانبي دمبلز', setsReps: '4 × 15', note: 'أداء بطيء' },
          { name: 'رفرفة أمامي دمبلز تبادل', setsReps: '3 × 12', note: 'بدون تأرجح' },
          { name: 'كتف خلفي فراشة عكسي', setsReps: '4 × 15', note: 'تركيز تام' },
          { name: 'شراغز ترابيس دمبلز', setsReps: '4 × 12-15', note: 'ثبات ثانية بالأعلى' },
        ],
      },
      {
        focus: 'أرجل كاملة + بطات',
        exercises: [
          { name: 'سكوات حر أو سميث', setsReps: '4 × 10', note: 'تحكم بالنزول' },
          { name: 'دفع رجلين جهاز', setsReps: '4 × 12', note: 'أوزان متدرجة' },
          { name: 'رفرفة أمامي + ثني خلفي', setsReps: '3 × 12', note: 'سوبر سيت' },
          { name: 'بطات واقف جهاز', setsReps: '4 × 18', note: 'مدى كامل' },
        ],
      },
      {
        focus: 'ذراع (باي + تراي)',
        exercises: [
          { name: 'باي بار زقزاق لاري سكوت', setsReps: '4 × 10-12', note: 'مد كامل' },
          { name: 'باي تبادل دمبلز مائل', setsReps: '3 × 12', note: 'عصر القمة' },
          { name: 'تراي حبل كيبل', setsReps: '4 × 12-15', note: 'فتح الحبل بالأسفل' },
          { name: 'تراي ضغط دمبل خلف الرأس', setsReps: '3 × 12', note: 'إطالة التراي' },
          { name: 'باي كيبل سحب مطرقة', setsReps: '3 × 12', note: 'إنهاء الضخ الدموي' },
        ],
      },
    ],
  },
];

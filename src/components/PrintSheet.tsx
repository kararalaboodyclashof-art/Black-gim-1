import React from 'react';
import { AthleteProfile, DayPlan } from '../types/course';
import { COACH_BIO, DAY_NAMES, NUTRITION_NOTE, normalizeSetsReps } from '../utils/courseUtils';
import { BrandLogo } from './BrandLogo';

interface PrintSheetProps {
  sheetRef: React.RefObject<HTMLDivElement | null>;
  athlete: AthleteProfile;
  days: DayPlan[];
}

export const PrintSheet: React.FC<PrintSheetProps> = ({ sheetRef, athlete, days }) => {
  const validDays = days
    .map((day, idx) => ({
      idx,
      focus: day.focus.trim(),
      exercises: day.exercises.filter((ex) => ex.name.trim() !== ''),
    }))
    .filter((d) => d.exercises.length > 0);

  return (
    <div
      style={{
        position: 'fixed',
        left: '-99999px',
        top: 0,
        width: '900px',
        zIndex: -1,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <div
        ref={sheetRef}
        dir="rtl"
        style={{
          width: '900px',
          background: '#101010',
          color: '#ffffff',
          fontFamily: 'Cairo, sans-serif',
          padding: '34px 36px 26px',
          border: '2px solid #C6A45B',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(198, 164, 91, 0.4)',
            paddingBottom: '18px',
            marginBottom: '20px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '62px',
                height: '62px',
                borderRadius: '14px',
                background: '#171717',
                border: '1px solid rgba(198, 164, 91, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BrandLogo size={48} />
            </div>
            <div>
              <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
                BLACK <span style={{ color: '#C6A45B' }}>GYM 1</span>
              </div>
              <div style={{ fontSize: '0.95rem', color: '#C6A45B', fontWeight: 600 }}>
                برنامج تدريبي مخصص — نسخة الطباعة
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'left', fontSize: '0.9rem', color: '#d4d4d4' }}>
            <strong style={{ display: 'block', color: '#C6A45B', fontSize: '1.02rem' }}>
              كابتن حمزة
            </strong>
            <span>مدرب كمال أجسام معتمد</span>
          </div>
        </div>

        {/* Athlete Box */}
        <div
          style={{
            background: '#171717',
            border: '1px solid rgba(198, 164, 91, 0.35)',
            borderRadius: '12px',
            padding: '14px 18px',
            marginBottom: '20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px 16px',
            fontSize: '0.9rem',
          }}
        >
          <div>
            <span style={{ color: '#C6A45B', fontWeight: 700 }}>الاسم: </span>
            {athlete.name || '—'}
          </div>
          <div>
            <span style={{ color: '#C6A45B', fontWeight: 700 }}>الهدف: </span>
            {athlete.goal || '—'}
          </div>
          <div>
            <span style={{ color: '#C6A45B', fontWeight: 700 }}>العمر: </span>
            {athlete.age ? `${athlete.age} سنة` : '—'}
          </div>
          <div>
            <span style={{ color: '#C6A45B', fontWeight: 700 }}>الوزن / الطول: </span>
            {athlete.weight || '—'} كغم / {athlete.height || '—'} سم
          </div>
          <div>
            <span style={{ color: '#C6A45B', fontWeight: 700 }}>مدة التمرين: </span>
            {athlete.months ? `${athlete.months} شهر` : '—'}
          </div>
          <div>
            <span style={{ color: '#C6A45B', fontWeight: 700 }}>المستوى: </span>
            {athlete.experience || '—'}
          </div>
          <div>
            <span style={{ color: '#C6A45B', fontWeight: 700 }}>تفضيل الأداء: </span>
            {athlete.equipment || '—'}
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <span style={{ color: '#C6A45B', fontWeight: 700 }}>ملاحظة الإصابات: </span>
            {athlete.injuries || 'لا'}
          </div>
        </div>

        {/* Days (NO YouTube Links) */}
        {validDays.map((day) => {
          const dayLabel = DAY_NAMES[day.idx] || `اليوم ${day.idx + 1}`;
          const dayTitle = day.focus ? `${dayLabel} — ${day.focus}` : dayLabel;
          return (
            <div
              key={day.idx}
              style={{
                background: '#161616',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                marginBottom: '16px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  background:
                    'linear-gradient(90deg, rgba(198, 164, 91, 0.22), rgba(198, 164, 91, 0.06))',
                  padding: '9px 16px',
                  fontWeight: 800,
                  color: '#dfb968',
                  fontSize: '1rem',
                  borderBottom: '1px solid rgba(198, 164, 91, 0.25)',
                }}
              >
                {dayTitle}
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem' }}>
                <thead>
                  <tr>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '9px 14px',
                        color: '#C6A45B',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                        fontWeight: 700,
                        width: '44px',
                      }}
                    >
                      #
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '9px 14px',
                        color: '#C6A45B',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                        fontWeight: 700,
                      }}
                    >
                      التمرين
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '9px 14px',
                        color: '#C6A45B',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                        fontWeight: 700,
                        width: '165px',
                      }}
                    >
                      المجموعات × التكرارات
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '9px 14px',
                        color: '#C6A45B',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                        fontWeight: 700,
                      }}
                    >
                      ملاحظة الكابتن
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {day.exercises.map((ex, eIdx) => (
                    <tr key={ex.id}>
                      <td
                        style={{
                          padding: '9px 14px',
                          borderBottom:
                            eIdx === day.exercises.length - 1
                              ? 'none'
                              : '1px solid rgba(255, 255, 255, 0.06)',
                          color: '#C6A45B',
                          fontWeight: 700,
                        }}
                      >
                        {eIdx + 1}
                      </td>
                      <td
                        style={{
                          padding: '9px 14px',
                          borderBottom:
                            eIdx === day.exercises.length - 1
                              ? 'none'
                              : '1px solid rgba(255, 255, 255, 0.06)',
                          color: '#ffffff',
                          fontWeight: 700,
                        }}
                      >
                        {ex.name}
                      </td>
                      <td
                        style={{
                          padding: '9px 14px',
                          borderBottom:
                            eIdx === day.exercises.length - 1
                              ? 'none'
                              : '1px solid rgba(255, 255, 255, 0.06)',
                          color: '#dfb968',
                          fontWeight: 700,
                        }}
                        dir="ltr"
                      >
                        <span style={{ display: 'inline-block', textAlign: 'right', width: '100%' }}>
                          {normalizeSetsReps(ex.setsReps) || '—'}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: '9px 14px',
                          borderBottom:
                            eIdx === day.exercises.length - 1
                              ? 'none'
                              : '1px solid rgba(255, 255, 255, 0.06)',
                          color: '#d4d4d4',
                        }}
                      >
                        {ex.note || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}

        {/* Coach Bio */}
        <div
          style={{
            marginTop: '20px',
            background: '#151515',
            border: '1px solid rgba(198, 164, 91, 0.35)',
            borderRadius: '12px',
            padding: '15px 18px',
          }}
        >
          <div style={{ color: '#C6A45B', fontWeight: 800, fontSize: '1rem', marginBottom: '6px' }}>
            إشراف وإعداد: كابتن حمزة
          </div>
          <div style={{ fontSize: '0.85rem', color: '#d9d9d9', lineHeight: 1.7 }}>{COACH_BIO}</div>
        </div>

        {/* Nutrition Note */}
        <div
          style={{
            marginTop: '12px',
            padding: '11px 16px',
            borderRadius: '10px',
            background: 'rgba(198, 164, 91, 0.08)',
            border: '1px solid rgba(198, 164, 91, 0.28)',
            color: '#e6d3a3',
            fontSize: '0.86rem',
            textAlign: 'center',
          }}
        >
          {NUTRITION_NOTE}
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: '18px',
            paddingTop: '10px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            textAlign: 'center',
            fontSize: '0.82rem',
            fontWeight: 300,
            color: '#8c8c8c',
          }}
        >
          اعداد كرار مجيد
        </div>
      </div>
    </div>
  );
};

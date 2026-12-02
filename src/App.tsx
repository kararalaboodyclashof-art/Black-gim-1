/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CoachDashboard } from './components/CoachDashboard';
import { CoachLockScreen } from './components/CoachLockScreen';
import { PlayerCourseView } from './components/PlayerCourseView';
import { PlayerIntakeForm } from './components/PlayerIntakeForm';
import { CoursePayload } from './types/course';
import { decodePayload } from './utils/courseUtils';

const COACH_AUTH_STORAGE_KEY = 'bg1_coach_unlocked_v1';

type UrlMode =
  | { type: 'course'; payload: CoursePayload | null }
  | { type: 'form' }
  | { type: 'coach' };

function detectUrlMode(): UrlMode {
  if (typeof window === 'undefined') return { type: 'coach' };

  const hash = window.location.hash || '';
  const searchParams = new URLSearchParams(window.location.search);

  // Strict player course mode (#c=...)
  if (hash.startsWith('#c=')) {
    const decoded = decodePayload(hash.slice(3));
    return { type: 'course', payload: decoded };
  }

  // Strict player intake form mode (#form or ?form / ?page=form / ?mode=form)
  if (
    hash === '#form' ||
    searchParams.has('form') ||
    searchParams.get('page') === 'form' ||
    searchParams.get('mode') === 'form'
  ) {
    return { type: 'form' };
  }

  return { type: 'coach' };
}

export default function App() {
  const [urlMode, setUrlMode] = useState<UrlMode>(() => detectUrlMode());
  const [isCoachUnlocked, setIsCoachUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COACH_AUTH_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // In-memory preview states only available after Coach unlocks dashboard
  const [coachPreviewCourse, setCoachPreviewCourse] = useState<CoursePayload | null>(null);
  const [coachPreviewForm, setCoachPreviewForm] = useState<boolean>(false);

  useEffect(() => {
    const syncFromUrl = () => {
      const next = detectUrlMode();
      setUrlMode(next);
      if (next.type !== 'coach') {
        setCoachPreviewCourse(null);
        setCoachPreviewForm(false);
      }
    };

    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  // 1. Player Course Link (#c=...) — completely isolated, zero access to Coach Dashboard
  if (urlMode.type === 'course') {
    return <PlayerCourseView payload={urlMode.payload} isPreview={false} />;
  }

  // 2. Player Intake Form (#form or ?form) — completely isolated, zero access to Coach Dashboard
  if (urlMode.type === 'form') {
    return <PlayerIntakeForm isCoachPreview={false} />;
  }

  // 3. Coach Area — gated by 4-digit PIN lock screen (default PIN: 2026)
  if (!isCoachUnlocked) {
    return (
      <CoachLockScreen
        onUnlock={() => {
          try {
            localStorage.setItem(COACH_AUTH_STORAGE_KEY, 'true');
          } catch {
            // ignore storage errors
          }
          setIsCoachUnlocked(true);
        }}
      />
    );
  }

  // Coach-initiated previews (authenticated)
  if (coachPreviewCourse) {
    return (
      <PlayerCourseView
        payload={coachPreviewCourse}
        isPreview={true}
        onExitToCoach={() => setCoachPreviewCourse(null)}
      />
    );
  }

  if (coachPreviewForm) {
    return (
      <PlayerIntakeForm
        isCoachPreview={true}
        onBackToCoach={() => setCoachPreviewForm(false)}
      />
    );
  }

  return (
    <CoachDashboard
      onPreviewCourse={(payload) => setCoachPreviewCourse(payload)}
      onOpenIntakeForm={() => setCoachPreviewForm(true)}
      onLockDashboard={() => {
        try {
          localStorage.removeItem(COACH_AUTH_STORAGE_KEY);
        } catch {
          // ignore
        }
        setCoachPreviewCourse(null);
        setCoachPreviewForm(false);
        setIsCoachUnlocked(false);
      }}
    />
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CoachDashboard } from './components/CoachDashboard';
import { PlayerCourseView } from './components/PlayerCourseView';
import { PlayerIntakeForm } from './components/PlayerIntakeForm';
import { CoursePayload } from './types/course';
import { decodePayload } from './utils/courseUtils';

export default function App() {
  const [sharedCourse, setSharedCourse] = useState<{
    payload: CoursePayload | null;
    isPreview: boolean;
  } | null>(null);
  const [showIntakeForm, setShowIntakeForm] = useState(false);

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash;
      if (hash === '#form') {
        setSharedCourse(null);
        setShowIntakeForm(true);
        return;
      }
      setShowIntakeForm(false);

      if (hash && hash.startsWith('#c=')) {
        const encoded = hash.slice(3);
        const decoded = decodePayload(encoded);
        setSharedCourse({ payload: decoded, isPreview: false });
        return;
      }
      setSharedCourse(null);
    };

    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  if (showIntakeForm) {
    return (
      <PlayerIntakeForm
        onBackToCoach={() => {
          if (window.location.hash === '#form') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
          setShowIntakeForm(false);
        }}
      />
    );
  }

  if (sharedCourse) {
    return (
      <PlayerCourseView
        payload={sharedCourse.payload}
        isPreview={sharedCourse.isPreview}
        onExitToCoach={() => {
          if (window.location.hash.startsWith('#c=')) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
          setSharedCourse(null);
        }}
      />
    );
  }

  return (
    <CoachDashboard
      onPreviewCourse={(payload) => {
        setSharedCourse({ payload, isPreview: true });
      }}
      onOpenIntakeForm={() => {
        window.location.hash = '#form';
        setShowIntakeForm(true);
      }}
    />
  );
}

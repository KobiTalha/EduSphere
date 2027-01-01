'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Accessibility, Square, Volume2 } from 'lucide-react';
import { Modal } from './WorkspaceUI';

type Preferences = { size: number; contrast: boolean; focus: boolean };
const defaults: Preferences = { size: 100, contrast: false, focus: false };

export function AccessibilityTools() {
  const [preferences, setPreferences] = useState<Preferences>(defaults);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState('');
  const generation = useRef(0);
  const pathname = usePathname();

  useEffect(() => {
    try {
      const saved = JSON.parse(
        window.localStorage.getItem('edusphere_accessibility') || '{}',
      ) as Partial<Preferences>;
      setPreferences({
        size: [100, 110, 120, 130].includes(Number(saved.size))
          ? Number(saved.size)
          : 100,
        contrast: saved.contrast === true,
        focus: saved.focus === true,
      });
    } catch {
      /* Use default preferences. */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const root = document.documentElement;
    root.style.setProperty('--text-scale', String(preferences.size / 100));
    root.dataset.contrast = preferences.contrast ? 'high' : 'normal';
    root.dataset.focus = preferences.focus ? 'strong' : 'normal';
    window.localStorage.setItem(
      'edusphere_accessibility',
      JSON.stringify(preferences),
    );
  }, [preferences, loaded]);

  useEffect(() => {
    const genRef = generation;
    genRef.current++;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setVoiceMessage('');
    return () => {
      genRef.current++;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [pathname]);

  function readPage() {
    if (
      !('speechSynthesis' in window) ||
      !('SpeechSynthesisUtterance' in window)
    ) {
      setVoiceMessage('Read aloud is unavailable in this browser.');
      return;
    }
    const text = document.querySelector<HTMLElement>('main')?.innerText.trim();
    if (!text) {
      setVoiceMessage('There is no page text to read yet.');
      return;
    }
    window.speechSynthesis.cancel();
    const current = ++generation.current;
    const chunks = text.match(/[^.!?\n]{1,180}[.!?\n]?/g) || [text];
    setVoiceMessage('');
    setSpeaking(true);
    function speakNext(index: number) {
      if (current !== generation.current) return;
      if (index >= chunks.length) {
        setSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.onend = () => speakNext(index + 1);
      utterance.onerror = () => {
        if (current === generation.current) {
          setSpeaking(false);
          setVoiceMessage('Read aloud could not continue.');
        }
      };
      window.speechSynthesis.speak(utterance);
    }
    speakNext(0);
  }

  function stop() {
    generation.current++;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return (
    <>
      <button
        type="button"
        className="accessibility-trigger"
        aria-label="Accessibility settings"
        title="Accessibility settings"
        onClick={() => setOpen(true)}
      >
        <Accessibility size={20} />
      </button>
      {open && (
        <Modal title="Accessibility settings" onClose={() => setOpen(false)}>
          <div className="accessibility-options">
            <label>
              Text size{' '}
              <select
                value={preferences.size}
                onChange={(e) =>
                  setPreferences({
                    ...preferences,
                    size: Number(e.target.value),
                  })
                }
              >
                {[100, 110, 120, 130].map((size) => (
                  <option key={size} value={size}>
                    {size}%
                  </option>
                ))}
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={preferences.contrast}
                onChange={(e) =>
                  setPreferences({ ...preferences, contrast: e.target.checked })
                }
              />{' '}
              Higher contrast
            </label>
            <label>
              <input
                type="checkbox"
                checked={preferences.focus}
                onChange={(e) =>
                  setPreferences({ ...preferences, focus: e.target.checked })
                }
              />{' '}
              Strong focus indicators
            </label>
            <button
              type="button"
              className="button secondary"
              onClick={speaking ? stop : readPage}
            >
              {speaking ? <Square size={16} /> : <Volume2 size={16} />}
              {speaking ? 'Stop reading' : 'Read page aloud'}
            </button>
            {voiceMessage && <p role="status">{voiceMessage}</p>}
            <button
              type="button"
              className="inline-link"
              onClick={() => setPreferences(defaults)}
            >
              Reset preferences
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

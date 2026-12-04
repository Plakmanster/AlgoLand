import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gameAudio, readAudioPreferences, type AudioPreferences, type SoundEffect } from './gameAudio';
import './AudioControls.css';
import './AudioCredits.css';

type Screen = 'welcome' | 'avatar' | 'home' | 'theory' | 'activity' | 'quiz' | 'results';
const effects = new Set<SoundEffect>(['select', 'gate', 'correct', 'retry', 'reward', 'page']);

export default function AudioControls({ screen, celebrating = false }: { screen: Screen; celebrating?: boolean }) {
  const [preferences, setPreferences] = useState(readAudioPreferences);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    gameAudio.setTrack(screen === 'results' && celebrating ? 'awards' : 'adventure');
  }, [screen, celebrating]);
  useLayoutEffect(() => {
    setAnchor(screen === 'welcome' || screen === 'avatar'
      ? document.querySelector<HTMLElement>('[data-algoland-audio-anchor]') : null);
    dialog.current?.close();
  }, [screen]);
  useEffect(() => {
    const unlock = () => gameAudio.unlock();
    const click = (event: MouseEvent) => {
      gameAudio.unlock();
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest('button');
      if (!button || button.disabled || button.closest('.algoland-audio, .algoland-audio__dialog')) return;
      const effect = button.dataset.algolandSound ?? 'select';
      if (effects.has(effect as SoundEffect)) gameAudio.play(effect as SoundEffect);
    };
    const visibility = () => gameAudio.visibilityChanged();
    document.addEventListener('pointerup', unlock, true);
    document.addEventListener('keydown', unlock, true);
    document.addEventListener('click', click, true);
    document.addEventListener('visibilitychange', visibility);
    // Best-effort autoplay; trusted pointer/key listeners remain as fallback.
    unlock();
    return () => {
      document.removeEventListener('pointerup', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      document.removeEventListener('click', click, true);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  // The native modal makes the rest of the document inert, including keyboard navigation.
  // If rotation makes the game's orientation notice visible, close settings first.
  useEffect(() => {
    if (!open) return;
    const closeOnRotation = () => {
      const notices = document.querySelectorAll<HTMLElement>('.algoland-rotate-notice');
      if (Array.from(notices).some(notice => getComputedStyle(notice).display !== 'none')) {
        dialog.current?.close();
      }
    };
    window.addEventListener('resize', closeOnRotation);
    return () => window.removeEventListener('resize', closeOnRotation);
  }, [open]);
  const openSettings = () => {
    const modal = dialog.current;
    if (!modal || modal.open || document.querySelector('dialog[open]')) return;
    modal.showModal();
    setOpen(true);
  };
  const closeSettings = () => dialog.current?.close();
  const update = (patch: Partial<AudioPreferences>) => {
    const next = { ...preferences, ...patch };
    gameAudio.setPreferences(next);
    setPreferences(next);
  };
  const silent = preferences.muted || (preferences.music === 0 && preferences.effects === 0);
  const trigger = <div className="algoland-audio" data-screen={screen}>
    <button ref={toggle} type="button" className="algoland-audio__toggle" aria-label={silent ? "Ρυθμίσεις ήχου — σίγαση" : "Ρυθμίσεις ήχου"} aria-expanded={open} aria-haspopup="dialog" aria-controls="algoland-audio-panel" title="Ρυθμίσεις ήχου" onClick={openSettings}>
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/>{silent ? <path d="m16 9 5 6m0-6-5 6"/> : <><path d="M15 8a6 6 0 0 1 0 8"/><path d="M18 5a10 10 0 0 1 0 14"/></>}</svg>
      <span>{silent ? "Σίγαση" : "Ήχος"}</span>
    </button>
  </div>;
  return <>
    {anchor ? createPortal(trigger, anchor) : trigger}
    <dialog ref={dialog} id="algoland-audio-panel" className="algoland-audio__dialog" aria-labelledby="algoland-audio-title" onClose={() => { setOpen(false); toggle.current?.focus({ preventScroll: true }); }}>
      <div className="algoland-audio__panel">
        <header className="algoland-audio__heading"><h2 id="algoland-audio-title">♫ Ρυθμίσεις ήχου</h2></header>
        <label>Μουσική <output>{Math.round(preferences.music * 100)}%</output><input type="range" min="0" max="100" step="1" value={Math.round(preferences.music * 100)} onChange={event => update({ music: Number(event.target.value) / 100 })}/></label>
        <label>Ηχητικά εφέ <output>{Math.round(preferences.effects * 100)}%</output><input type="range" min="0" max="100" step="1" value={Math.round(preferences.effects * 100)} onChange={event => update({ effects: Number(event.target.value) / 100 })}/></label>
        <div className="algoland-audio__actions">
          <button type="button" className="algoland-audio__mute" aria-pressed={preferences.muted} onClick={() => update({ muted: !preferences.muted })}>{preferences.muted ? '🔇 Ενεργοποίηση ήχου' : '🔊 Σίγαση όλων'}</button>
          <button type="button" className="algoland-audio__test" disabled={preferences.muted || preferences.effects === 0} onClick={() => gameAudio.play('select')}>♫ Δοκιμή εφέ</button>
        </div>
        <section className="algoland-audio__credits" aria-labelledby="algoland-audio-credits-title">
          <h3 id="algoland-audio-credits-title">Μουσική του AlgoLand</h3>
          <p>Συνθέτης: <a href="https://www.silvermansound.com" target="_blank" rel="noopener noreferrer">Shane Ivers · Silverman Sound Studios</a></p>
          <p><a href="https://www.silvermansound.com/free-music/through-the-woods" target="_blank" rel="noopener noreferrer">Through The Woods</a> © 2020</p>
          <p><a href="https://www.silvermansound.com/free-music/the-victory-of-heroes" target="_blank" rel="noopener noreferrer">The Victory Of Heroes</a> © 2016</p>
          <p>Άδεια: <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p>
        </section>
        <button type="button" className="algoland-audio__done" onClick={closeSettings} autoFocus>✓ Επιστροφή στην περιπέτεια</button>
      </div>
    </dialog>
  </>;
}

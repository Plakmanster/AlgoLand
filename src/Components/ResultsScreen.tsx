import { useId, useState } from "react";
import type { AvatarId } from "./AvatarCard";
import { downloadCertificate, awardFor, avatarNames } from "./achievementCertificate";
import "./ResultsScreen.css";
import FeedbackDialog from "./FeedbackDialog";

type Props = {
  score: number | null;
  studentName: string;
  avatarId: AvatarId | null;
  completedAt: Date | null;
  onRestart: () => void;
  onQuiz: () => void;
};

function Companion({ name, src, message, mirror = false }: { name: string; src: string; message: string; mirror?: boolean }) {
  return <aside className="awards-companion">
    <img src={src} alt={name} />
    <div className="awards-cloud">
      <svg viewBox="0 0 200 112" preserveAspectRatio="none" aria-hidden="true"><path transform={mirror ? "translate(200 0) scale(-1 1)" : undefined} d="M125 24 Q151 15 148 2 Q169 15 161 30 C190 26 199 48 190 62 C205 83 181 101 160 95 C145 115 114 111 100 102 C79 115 54 109 44 98 C17 104 2 87 11 70 C-3 49 15 30 40 34 C58 15 83 20 97 28 Q110 19 125 24 Z" fill="#fff8e8" stroke="#432454" strokeWidth="3" strokeLinejoin="round" /></svg>
      <div><strong>{name}</strong><span>{message}</span></div>
    </div>
  </aside>;
}

function Trophy({ color, light, dark, locked }: { color: string; light: string; dark: string; locked: boolean }) {
  return <svg className="awards-trophy" viewBox="0 0 240 230" aria-hidden="true">
    <defs>
      <linearGradient id="award-metal" x1="0" x2="1"><stop stopColor={dark}/><stop offset=".16" stopColor={color}/><stop offset=".31" stopColor={light}/><stop offset=".48" stopColor={color}/><stop offset=".69" stopColor={light}/><stop offset=".88" stopColor={color}/><stop offset="1" stopColor={dark}/></linearGradient>
      <linearGradient id="award-rim" x1="0" y1="0" x2="0" y2="1"><stop stopColor={light}/><stop offset=".35" stopColor={color}/><stop offset="1" stopColor={dark}/></linearGradient>
      <radialGradient id="award-glow"><stop stopColor="#fff7c7" stopOpacity=".95"/><stop offset="1" stopColor="#fff7c7" stopOpacity="0"/></radialGradient>
      <linearGradient id="award-base" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7d469d"/><stop offset="1" stopColor="#321342"/></linearGradient>
    </defs>
    <ellipse cx="120" cy="104" rx="115" ry="108" fill="url(#award-glow)"/>
    {!locked && <g fill="url(#award-metal)" stroke={dark} strokeWidth=".7">
      {[false,true].map(mirror => <g key={String(mirror)} transform={mirror ? "translate(240 0) scale(-1 1)" : undefined}>
        <path d="M87 190Q24 163 18 96" fill="none" stroke={dark} strokeWidth="2"/>
        {[0,1,2,3,4,5].map(i=><g key={i} transform={`translate(${18+i*i*1.9} ${101+i*14}) rotate(${-23-i*9})`}><path d="M0 0Q-19 -6 -12 -28Q5 -19 0 0Z"/><path d="M0 0Q17 -7 12 -25Q-3 -18 0 0Z"/></g>)}
      </g>)}
    </g>}
    <g fill="none" strokeLinecap="round"><path d="M62 48C14 25 16 96 62 107M178 48C226 25 224 96 178 107" stroke={dark} strokeWidth="17"/><path d="M62 48C14 25 16 96 62 107M178 48C226 25 224 96 178 107" stroke="url(#award-metal)" strokeWidth="12"/></g>
    <g fill="url(#award-metal)" stroke={dark} strokeWidth="1.8"><path d="M54 29H186L180 76Q175 122 132 139L130 164Q139 174 151 178H89Q101 174 110 164L108 139Q65 122 60 76Z"/><rect x="47" y="21" width="146" height="16" rx="7" fill="url(#award-rim)"/><ellipse cx="120" cy="24" rx="67" ry="5" fill={light}/><path d="M93 174H147L158 191H82Z"/><rect x="76" y="188" width="88" height="10" rx="4" fill="url(#award-rim)"/></g>
    <path d="M69 44Q68 92 92 111" fill="none" stroke={light} strokeWidth="5" opacity=".8" strokeLinecap="round"/>
    <circle cx="120" cy="82" r="32" fill={dark} opacity=".27"/><circle cx="120" cy="80" r="29" fill="url(#award-rim)" stroke={light} strokeWidth="1.5"/>
    <path d="M120 53l8 17 19 2-14 13 4 19-17-10-17 10 4-19-14-13 19-2Z" fill={locked ? "#c7bfd0" : "#fff5c9"} stroke={dark} strokeWidth="1.3"/>
    <path d="M76 199H164L174 219H66Z" fill="url(#award-base)" stroke={dark} strokeWidth="2"/><rect x="62" y="217" width="116" height="8" rx="4" fill="url(#award-metal)"/><rect x="99" y="203" width="42" height="11" rx="3" fill="url(#award-metal)"/>
    {!locked && <g fill="#fffbe2"><path d="M194 11l3 10 10 3-10 3-3 10-3-10-10-3 10-3Z"/><path d="M41 117l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/></g>}
    {locked && <g transform="translate(160 129)"><path d="M8 18V9a14 14 0 0 1 28 0v9" fill="none" stroke="#f3d38b" strokeWidth="6"/><rect y="16" width="44" height="36" rx="7" fill="url(#award-base)" stroke="#eac16a" strokeWidth="3"/><circle cx="22" cy="31" r="4" fill="#f4d18a"/><path d="M22 32v8" stroke="#f4d18a" strokeWidth="3"/></g>}
  </svg>;
}

// Follow the arch of the illustrated ribbon without changing the parchment image.
function AwardRibbon({ locked }: { locked: boolean }) {
  const pathId = useId();
  const label = locked ? "Η απονομή σε περιμένει" : "Βασιλική απονομή";
  return <div className="awards-ribbon">
    <svg viewBox="0 0 320 68" preserveAspectRatio="none" role="img" aria-label={label}>
      <defs><path id={pathId} d="M 8 50 Q 160 19 312 50" /></defs>
      <text className={locked ? "awards-ribbon-label awards-ribbon-label--locked" : "awards-ribbon-label"} textAnchor="middle">
        <textPath href={`#${pathId}`} startOffset="50%">{label}</textPath>
      </text>
    </svg>
  </div>;
}

export default function ResultsScreen({ score, studentName, avatarId, completedAt, onRestart, onQuiz }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const award = awardFor(score);
  const name = studentName.trim() || "Μικρέ εξερευνητή";
  const hero = avatarId ? avatarNames[avatarId] : null;
  const heroLabel = hero?.replace(/([a-z])([A-Z])/g, "$1 $2").replace("Of", "of");
  async function save() {
    if (score === null || busy) return;
    setBusy(true); setError("");
    try { await downloadCertificate({ studentName: name, avatarId, score, completedAt: completedAt ?? new Date() }); }
    catch { setError("Δεν δημιουργήθηκε το PDF. Δοκίμασε ξανά."); }
    finally { setBusy(false); }
  }
  return <main className="awards-room">
    <header className="awards-header">
      <button type="button" className="awards-button awards-back" onClick={onRestart}>🏰 ← Μαγική Αυλή</button>
      <h1>⚜ Αίθουσα Επιτευγμάτων</h1>
    </header>
    <div className="awards-stage">
      <Companion name="AlgoBot" src="/assets/AlgoBot.png" message={score === null ? "Πάμε στο Quiz!" : "Τα κατάφερες!"} />
      <section className="awards-center" aria-label="Η επιβράβευσή σου">
        <div className="awards-plaque">
        <AwardRibbon locked={score === null} />
        <div className="awards-main">
          <div className="awards-emblem"><Trophy {...award} locked={score === null}/><span className="awards-tier">{score === null ? "Κλειδωμένο" : award.level}</span></div>
          <div className="awards-details">
            <h2 title={name}>{score === null ? `Καλώς ήρθες, ${name}!` : `Συγχαρητήρια, ${name}!`}</h2>
            {score === null ? <p>Ολοκλήρωσε τις δέκα δοκιμασίες για να κερδίσεις το τρόπαιο και το δίπλωμά σου.</p> : <>
              <div className="awards-score"><strong>{score}</strong><span> / 10</span><small>σωστές απαντήσεις</small></div>
              <h3>{award.title}</h3><p>{award.message}</p>
            </>}
          </div>
        </div>
        </div>
        <div className="awards-actions">
          {score === null ? <button className="awards-button awards-gold" onClick={onQuiz}>⚔ Πάμε στις δοκιμασίες →</button> : <><button className="awards-button awards-gold" onClick={save} disabled={busy}>{busy ? "Δημιουργία…" : "📜 Λήψη διπλώματος PDF"}</button><button className="awards-button" onClick={onQuiz}>↻ Νέα δοκιμασία</button></>}
          <FeedbackDialog />
        </div>
        {error && <p className="awards-error" role="alert">{error}</p>}
      </section>
      {hero ? <Companion name={heroLabel ?? hero} src={`/assets/avatars/${hero}.png`} message={score === null ? "Πάμε μαζί!" : "Μπράβο σου!"} mirror /> : <aside className="awards-companion" aria-hidden="true" />}
    </div>
  </main>;
}

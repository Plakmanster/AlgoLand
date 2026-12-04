import { useRef, useState } from "react";
import type { AvatarId } from "./AvatarCard";
import "./QuizScreen.css";

type Props = { avatarId: AvatarId | null; onBack: () => void; onFinish: (score: number) => void };
type Question = { question: string; answers: string[] } & ({ correct: number; order?: never } | { order: number[]; correct?: never });
const questions: Question[] = [
  { question: "Τι είναι ένας αλγόριθμος;", answers: ["Ένα πρόγραμμα ζωγραφικής", "Μια σειρά από ξεκάθαρα βήματα για έναν στόχο", "Ένα είδος υπολογιστή", "Μια ομάδα τυχαίων εντολών"], correct: 1 },
  { question: "Μπορούμε να χρησιμοποιήσουμε έναν αλγόριθμο χωρίς υπολογιστή;", answers: ["Όχι, ποτέ", "Μόνο στο σχολείο", "Μόνο αν έχουμε ρομπότ", "Ναι, και στην καθημερινή μας ζωή"], correct: 3 },
  { question: "🪥 Βάλε στη σωστή σειρά τα βήματα για να πλύνεις τα δόντια σου.", answers: ["Καθαρίζω την οδοντόβουρτσα.", "Βουρτσίζω προσεκτικά τα δόντια μου.", "Βάζω οδοντόκρεμα στην οδοντόβουρτσα.", "Φτύνω την οδοντόκρεμα."], order: [2,1,3,0] },
  { question: "Ποια από τις παρακάτω είναι μια ξεκάθαρη εντολή;", answers: ["Προχώρησε δύο βήματα.", "Κάνε κάτι.", "Πήγαινε κάπου.", "Κάνε ό,τι θέλεις."], correct: 0 },
  { question: "Τι ονομάζουμε ακολουθία;", answers: ["Την εκτέλεση μόνο της τελευταίας εντολής", "Την επιλογή τυχαίων εντολών", "Την εκτέλεση των εντολών με τη σειρά", "Την παράλειψη όλων των εντολών"], correct: 2 },
  { question: "Βάλε στη σωστή σειρά τα βήματα για να ετοιμάσεις τη σχολική σου τσάντα.", answers: ["Βάζω τα βιβλία στην τσάντα.", "Ελέγχω ότι δεν ξέχασα κάτι.", "Βλέπω το σχολικό πρόγραμμα.", "Βρίσκω τα βιβλία και τα τετράδια."], order: [2,3,0,1] },
  { question: "Ο AlgoBot πότισε μια άδεια γλάστρα. Τι ξέχασε να κάνει πρώτα;", answers: ["Να καθαρίσει την τσάντα του", "Να βάλει χώμα και σπόρο", "Να διαβάσει ένα βιβλίο", "Να ποτίσει ξανά την άδεια γλάστρα"], correct: 1 },
  { question: "Τι κάνουμε όταν ένας αλγόριθμος δεν πετυχαίνει τον στόχο του;", answers: ["Σταματάμε για πάντα", "Εκτελούμε τυχαίες εντολές", "Αγνοούμε το λάθος", "Βρίσκουμε το λάθος, το διορθώνουμε και δοκιμάζουμε ξανά"], correct: 3 },
  { question: "🔍 Ο AlgoBot δεν πέτυχε τον στόχο του. Βάλε στη σειρά τα βήματα διόρθωσης.", answers: ["Δοκιμάζω ξανά τον αλγόριθμο.", "Διορθώνω το λάθος.", "Παρατηρώ ότι ο αλγόριθμος δεν πετυχαίνει τον στόχο του.", "Εντοπίζω το λάθος στις εντολές."], order: [2,3,1,0] },
  { question: "Τι χρειάζεται ένας καλός αλγόριθμος για να μας οδηγήσει στον στόχο μας;", answers: ["Σαφείς εντολές στη σωστή σειρά", "Πολλές τυχαίες εντολές", "Οπωσδήποτε έναν υπολογιστή", "Μόνο μία μαγική λέξη"], correct: 0 },
];
const avatars: Record<AvatarId, string> = { "explorer-max": "ExplorerMax", "tech-nova": "TechNova", "puzzle-luna": "PuzzleLuna", "wizard-of-logic": "WizardOfLogic" };
const botMessages = ["Σκέψου προσεκτικά!", "Διάβασε όλες τις επιλογές!", "Ένα βήμα τη φορά!", "Πάρε τον χρόνο σου!", "Συνέχισε έτσι!"];
const avatarMessages = ["Μπορείς να τα καταφέρεις!", "Είμαστε μαζί σου!", "Πάμε δυνατά!", "Πίστεψε στον εαυτό σου!", "Η περιπέτεια συνεχίζεται!"];
function CloudBubble({ children, mirrored = false }: { children: string; mirrored?: boolean }) {
  return <div className="royal-cloud"><svg viewBox="0 0 200 112" preserveAspectRatio="none" aria-hidden="true"><path transform={mirrored ? "translate(200 0) scale(-1 1)" : undefined} d="M125 24 Q151 15 148 2 Q169 15 161 30 C190 26 199 48 190 62 C205 83 181 101 160 95 C145 115 114 111 100 102 C79 115 54 109 44 98 C17 104 2 87 11 70 C-3 49 15 30 40 34 C58 15 83 20 97 28 Q110 19 125 24 Z" fill="#fff8e8" stroke="#432454" strokeWidth="3" strokeLinejoin="round"/></svg><span>{children}</span></div>;
}
export default function QuizScreen({ avatarId, onBack, onFinish }: Props) {
  const exitDialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const current = questions[index];
  const ready = current.order ? order.length === current.answers.length : selected !== null;
  function next() {
    if (!ready) return;
    const correct = current.order ? current.order.every((v,i) => order[i] === v) : selected === current.correct;
    const total = score + Number(correct);
    if (index === questions.length - 1) { onFinish(total); return; }
    setScore(total); setIndex(index + 1); setSelected(null); setOrder([]);
  }
  return <main className="royal-quiz">
    <header className="royal-quiz-header"><button type="button" className="royal-quiz-court" onClick={() => exitDialog.current?.showModal()}>🏰 ← Μαγική Αυλή</button><h1>⚜ Βασιλική Αίθουσα Δοκιμασιών</h1></header>
    <div className="royal-quiz-progress" aria-label={`Δοκιμασία ${index+1} από ${questions.length}`}>
      {questions.map((_,i) => <span key={i} className={i < index ? "done" : i === index ? "current" : ""} aria-current={i===index ? "step" : undefined}>{i+1}</span>)}
    </div>
    <div className="royal-quiz-stage">
      <aside className="royal-quiz-companion"><img src="/assets/AlgoBot.png" alt="AlgoBot"/><CloudBubble>{botMessages[index % botMessages.length]}</CloudBubble></aside>
      <section className="royal-quiz-paper" aria-label="Δοκιμασία">
        <svg className="royal-quiz-kicker" viewBox="0 0 300 64" preserveAspectRatio="none" role="img" aria-label={`Δοκιμασία ${index+1} / ${questions.length}`}>
          <path id="royal-ribbon-curve" d="M 10 43 Q 150 5 290 43" fill="none" />
          <text textAnchor="middle"><textPath href="#royal-ribbon-curve" startOffset="50%">Δοκιμασία {index+1} / {questions.length}</textPath></text>
        </svg>
        <h2 aria-live="polite">{current.question}</h2>
        <p className="royal-quiz-instruction">{current.order ? "Πάτησε τις κάρτες με τη σωστή σειρά." : "Επίλεξε μία απάντηση."}</p>
        <div className={`royal-quiz-answers ${current.order ? "ordering" : ""}`}>
          {current.answers.map((answer,i) => { const active = current.order ? order.includes(i) : selected === i; return <button type="button" key={`${index}-${i}`} aria-pressed={active} className={active ? "selected" : ""} onClick={() => current.order ? setOrder(old => old.includes(i) ? old.filter(v=>v!==i) : [...old,i]) : setSelected(i)}><span className="royal-quiz-number">{current.order ? (active ? order.indexOf(i)+1 : "–") : ["Α","Β","Γ","Δ"][i]}</span><span>{answer}</span></button>; })}
        </div>
        <footer className="royal-quiz-footer">{current.order && <button type="button" className="royal-quiz-reset" onClick={() => setOrder([])}>↺ Επαναφορά ({order.length}/4)</button>}<button type="button" className="royal-quiz-next" disabled={!ready} data-algoland-sound={index === questions.length - 1 ? "none" : "select"} onClick={next}>{index===questions.length-1 ? "Ολοκλήρωση" : "Επόμενη δοκιμασία"} →</button></footer>
      </section>
      <aside className="royal-quiz-companion">{avatarId && <><img src={`/assets/avatars/${avatars[avatarId]}.png`} alt={avatars[avatarId]}/><CloudBubble mirrored>{avatarMessages[index % avatarMessages.length]}</CloudBubble></>}</aside>
    </div>
    <dialog ref={exitDialog} className="royal-exit-dialog royal-exit-illustrated" aria-labelledby="royal-exit-title" aria-describedby="royal-exit-description">
      <img className="royal-exit-art" src="/assets/royal-confirm-parchment.webp" alt="" aria-hidden="true" />
      <h2 id="royal-exit-title" className="royal-exit-sr">Επιστροφή στη Μαγική Αυλή;</h2>
      <svg className="royal-exit-ribbon" viewBox="0 0 1774 887" aria-hidden="true">
        <path id="royal-exit-title-curve" d="M 405 249 Q 887 150 1369 249" fill="none" />
        <text textAnchor="middle"><textPath href="#royal-exit-title-curve" startOffset="50%">Επιστροφή στη Μαγική Αυλή;</textPath></text>
      </svg>
      <button type="button" className="royal-exit-close" aria-label="Κλείσιμο" onClick={() => exitDialog.current?.close()}>×</button>
      <p id="royal-exit-description">Αν φύγεις τώρα, θα χρειαστεί να ξεκινήσεις<br className="royal-exit-linebreak" /> τις δοκιμασίες από την αρχή.</p>
      <div className="royal-exit-choices">
        <button type="button" className="royal-exit-stay" autoFocus onClick={() => exitDialog.current?.close()}>Συνέχισε τις δοκιμασίες</button>
        <button type="button" className="royal-exit-return" onClick={() => { exitDialog.current?.close(); onBack(); }}>← Στη Μαγική Αυλή</button>
      </div>
    </dialog>
  </main>;
}

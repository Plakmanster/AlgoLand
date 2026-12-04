import { ArrowLeft, Castle } from "lucide-react";
import type { AvatarId } from "./AvatarCard";
import { playSound } from "../audio/gameAudio";
import "./HomeScreen.css";
import libraryGate from "../assets/courtyard-portal-library.webp";
import workshopGate from "../assets/courtyard-portal-workshop.webp";
import quizGate from "../assets/courtyard-portal-quiz.webp";
import awardsGate from "../assets/courtyard-portal-awards.webp";
import libraryMask from "../assets/courtyard-portal-library-mask.png";
import workshopMask from "../assets/courtyard-portal-workshop-mask.png";
import quizMask from "../assets/courtyard-portal-quiz-mask.png";
import awardsMask from "../assets/courtyard-portal-awards-mask.png";

type Props = {
  onStart: () => void;
  onTheory: () => void;
  onActivity: () => void;
  onQuiz: () => void;
  onCertificate: () => void;
  studentName: string;
  onNameChange: (value: string) => void;
  avatarId?: AvatarId | null;
  onBack?: () => void;
};

const avatars: Record<AvatarId, { name: string; image: string }> = {
  "explorer-max": { name: "Explorer Max", image: "/assets/avatars/ExplorerMax.png" },
  "tech-nova": { name: "Tech Nova", image: "/assets/avatars/TechNova.png" },
  "puzzle-luna": { name: "Puzzle Luna", image: "/assets/avatars/PuzzleLuna.png" },
  "wizard-of-logic": { name: "Wizard of Logic", image: "/assets/avatars/WizardOfLogic.png" },
};

function CourtyardCloud({ name, children }: { name: string; children: string }) {
  return (
    <div className="castle-courtyard-cloud">
      <svg viewBox="0 0 200 112" preserveAspectRatio="none" aria-hidden="true">
        <path d="M121 17 Q146 12 145 2 Q165 10 160 22 C185 15 199 34 191 53 C204 73 188 99 162 97 C144 112 116 111 100 103 C78 113 55 110 42 100 C17 104 2 86 10 68 C-2 47 12 23 38 25 C56 9 81 12 97 20 Q109 12 121 17 Z" fill="#fff8e8" stroke="#432454" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <div><strong>{name}</strong><span>{children}</span></div>
    </div>
  );
}

export default function HomeScreen(props: Props) {
  const avatar = props.avatarId ? avatars[props.avatarId] : null;
  const gates = [
    { key: "library", art: libraryGate, mask: libraryMask, title: "Μαγική Βιβλιοθήκη", heading: ["Μαγική", "Βιβλιοθήκη"], subtitle: "Θεωρία", onClick: props.onTheory },
    { key: "workshop", art: workshopGate, mask: workshopMask, title: "Εργαστήριο Γρίφων", heading: ["Εργαστήριο", "Γρίφων"], subtitle: "Δραστηριότητες", onClick: props.onActivity },
    { key: "quiz", art: quizGate, mask: quizMask, title: "Αίθουσα Δοκιμασιών", heading: ["Αίθουσα", "Δοκιμασιών"], subtitle: "Quiz", onClick: props.onQuiz },
    { key: "awards", art: awardsGate, mask: awardsMask, title: "Αίθουσα Επιτευγμάτων", heading: ["Αίθουσα", "Επιτευγμάτων"], subtitle: "Αποτελέσματα", onClick: props.onCertificate },
  ] as const;
  return (
    <main className="castle-courtyard">
      <div className="castle-courtyard-scene">
        <div className="castle-courtyard-art-floor" aria-hidden="true" />
        <h1 className="castle-courtyard-compact-title">⚜ Κάστρο της Γνώσης <span>AlgoLand</span></h1>
        <div className="castle-courtyard-greeting" aria-live="polite">
          <strong>Καλώς ήρθες{props.studentName.trim() ? `, ${props.studentName.trim()}` : ""}!</strong>
          <span>Διάλεξε μια μαγική πύλη για την επόμενη περιπέτειά σου.</span>
        </div>
        <nav className="castle-courtyard-gates" aria-label="Οι αίθουσες του Κάστρου της Γνώσης">
          {gates.map(({ key, art, mask, title, heading, subtitle, onClick }) => (
            <button key={key} type="button"
              className={`castle-courtyard-gate castle-courtyard-gate--${key}`}
              data-algoland-sound="gate"
              onPointerEnter={event => {
                if (event.pointerType === "mouse" && event.buttons === 0) playSound("hover");
              }}
              onClick={onClick}
              aria-label={`${title} — ${subtitle}`}>
              <span className="castle-courtyard-gate-art" aria-hidden="true"
                style={{ maskImage: `url(${mask})`, WebkitMaskImage: `url(${mask})` }}>
                <img src={art} alt="" />
              </span>
              <span className="castle-courtyard-gate-label" aria-hidden="true">
                <strong>{heading.map(line => <span key={line}>{line}</span>)}</strong>
                <small>{subtitle}</small>
              </span>
            </button>
          ))}
        </nav>
        <div className="castle-courtyard-companions">
          <div className="castle-courtyard-companion castle-courtyard-companion--bot">
            <img src="/assets/AlgoBot.png" alt="AlgoBot" />
            <CourtyardCloud name="AlgoBot">Ποια πύλη διαλέγεις;</CourtyardCloud>
          </div>
          {avatar && <div className="castle-courtyard-companion castle-courtyard-companion--avatar">
            <img src={avatar.image} alt={avatar.name} />
            <CourtyardCloud name={avatar.name}>{props.avatarId === "puzzle-luna" || props.avatarId === "tech-nova" ? "Είμαι έτοιμη για περιπέτεια!" : "Είμαι έτοιμος για περιπέτεια!"}</CourtyardCloud>
          </div>}
        </div>
        <nav className="castle-courtyard-bottom-nav" aria-label="Πλοήγηση Μαγικής Αυλής">
        <button type="button" onClick={props.onBack ?? props.onStart}>
          <ArrowLeft size={19} aria-hidden="true" /> Πίσω στην επιλογή ήρωα
        </button>
        <span className="castle-courtyard-nav-location" aria-current="page"><Castle size={19} aria-hidden="true" /> Μαγική Αυλή</span>
        </nav>
      </div>
    </main>
  );
}

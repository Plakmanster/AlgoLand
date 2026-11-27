import { createPortal } from "react-dom";
import "./RotateDeviceNotice.css";

type Props = {
  target?: "landscape" | "portrait";
  context?: "welcome" | "avatar";
};

/** Shared rotation overlay, rendered outside individual screen layouts. */
export default function RotateDeviceNotice({ target = "landscape", context = "avatar" }: Props) {
  const toPortrait = target === "portrait";
  const device = (orientation: "portrait" | "landscape") => (
    <div className={`algoland-rotate-notice__device algoland-rotate-notice__device--${orientation}`}>
      <div className="algoland-rotate-notice__screen" />
    </div>
  );
  return createPortal(
    <aside
      className={`algoland-rotate-notice algoland-rotate-notice--to-${target} algoland-rotate-notice--${context}`}
      aria-label={toPortrait ? "Προτροπή κατακόρυφης προβολής" : "Προτροπή οριζόντιας προβολής"}
      role="status"
    >
      <div className="algoland-rotate-notice__card">
        <div className="algoland-rotate-notice__crest" aria-hidden="true">✦</div>
        <div className="algoland-rotate-notice__eyebrow">Μαγική αποστολή</div>
        <img
          className="algoland-rotate-notice__mascot"
          src="/assets/AlgoBot.png"
          alt=""
          aria-hidden="true"
        />
        <h2>{toPortrait ? "Γύρισε το κινητό σου κάθετα!" : "Γύρισε το κινητό σου!"}</h2>
        <p>{toPortrait ? (context === "welcome" ? "Η μαγική περιπέτεια σε περιμένει!" : "Οι ήρωες του AlgoLand σε περιμένουν!") : "Το Κάστρο της Γνώσης σε περιμένει!"}</p>
        <div className="algoland-rotate-notice__diagram" aria-hidden="true">
          {device(toPortrait ? "landscape" : "portrait")}
          <svg className="algoland-rotate-notice__arrow" viewBox="0 0 64 64" fill="none">
            <path d="M9 40C10 14 41 8 51 29" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <path d="M38 26L53 34L57 18" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 47v10M15 52h10" stroke="#ffe7a1" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {device(target)}
        </div>
        <p className="algoland-rotate-notice__hint">{toPortrait ? (context === "welcome" ? "Κράτησε τη συσκευή σου κάθετα για να ξεκινήσεις!" : "Κράτησε τη συσκευή σου κάθετα για να διαλέξεις τον ήρωά σου!") : "Γύρισε τη συσκευή σου στο πλάι για να συνεχίσεις την περιπέτεια!"}</p>
        <div className="algoland-rotate-notice__ornament" aria-hidden="true">✦</div>
      </div>
    </aside>,
    document.body
  );
}

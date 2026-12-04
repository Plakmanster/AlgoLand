import { useLayoutEffect, useRef, useState } from "react";
import type { AvatarId } from "./AvatarCard";
import "./TheoryScreen.css";

type Props = {
  avatarId: AvatarId | null;
  onBack: () => void;
  onNext: () => void;
};

type Companion = { name: string; image: string; encouragement: string };

const companions: Record<AvatarId, Companion> = {
  "explorer-max": { name: "Explorer Max", image: "/assets/avatars/ExplorerMax.png", encouragement: "Κάθε σπουδαία ανακάλυψη ξεκινά με ένα μικρό βήμα!" },
  "tech-nova": { name: "Tech Nova", image: "/assets/avatars/TechNova.png", encouragement: "Με σωστή σειρά, οι ιδέες μας γίνονται πράξη!" },
  "puzzle-luna": { name: "Puzzle Luna", image: "/assets/avatars/PuzzleLuna.png", encouragement: "Κάθε γρίφος λύνεται αν συνδυάσουμε σωστά τα στοιχεία!" },
  "wizard-of-logic": { name: "Wizard of Logic", image: "/assets/avatars/WizardOfLogic.png", encouragement: "Η μαγεία αρχίζει όταν σκεφτόμαστε βήμα βήμα!" },
};

const chapters = [
  { title: "Τι είναι ο αλγόριθμος;", icon: "✨" },
  { title: "Αλγόριθμοι παντού!", icon: "🏡" },
  { title: "Εντολές και ακολουθία", icon: "🧩" },
  { title: "Βρίσκω και διορθώνω λάθη", icon: "🔍" },
  { title: "Έτοιμοι για αποστολή!", icon: "🚀" },
];

function LibraryCloud({ name, children }: { name: string; children: string }) {
  return (
    <div className="castle-library-guide-message">
      <svg viewBox="0 0 200 112" preserveAspectRatio="none" aria-hidden="true">
        <path d="M121 17 Q146 12 145 2 Q165 10 160 22 C185 15 199 34 191 53 C204 73 188 99 162 97 C144 112 116 111 100 103 C78 113 55 110 42 100 C17 104 2 86 10 68 C-2 47 12 23 38 25 C56 9 81 12 97 20 Q109 12 121 17 Z" fill="#fff8e8" stroke="#432454" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <div><strong>{name}</strong><p>{children}</p></div>
    </div>
  );
}

export default function TheoryScreen({ avatarId, onBack, onNext }: Props) {
  const [bookOpen, setBookOpen] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [hasOverflow, setHasOverflow] = useState(false);
  const spreadRef = useRef<HTMLDivElement>(null);
  const companion = avatarId ? companions[avatarId] : null;

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [bookOpen, chapter]);

  useLayoutEffect(() => {
    const spread = spreadRef.current;
    if (!bookOpen || !spread) return;
    const measure = () => setHasOverflow(spread.scrollHeight > spread.clientHeight + 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(spread);
    Array.from(spread.children).forEach((leaf) => observer.observe(leaf));
    return () => observer.disconnect();
  }, [bookOpen, chapter]);

  return (
    <main className={`castle-library${bookOpen ? " castle-library--open" : ""}`}>
      <div className="castle-library-scene">
        {!bookOpen ? (
          <>
            <div className="castle-library-topbar">
              <button type="button" className="castle-library-back" onClick={onBack}>🏰 ← Μαγική Αυλή</button>
              <span className="castle-library-location">Κάστρο της Γνώσης</span>
            </div>
            <header className="castle-library-heading">
              <span>Κεφάλαιο 1</span>
              <h1>Η Μαγική Βιβλιοθήκη</h1>
              <p>Το βιβλίο των αλγορίθμων σε περιμένει!</p>
            </header>

            <div className="castle-library-guide castle-library-guide--bot">
              <img
                className="castle-library-guide-icon"
                src="/assets/AlgoBot.png"
                alt="Ο AlgoBot, ο οδηγός της Μαγικής Βιβλιοθήκης"
              />
              <LibraryCloud name="AlgoBot">Καλώς ήρθες! Πάτησε το λαμπερό βιβλίο για να ξεκινήσουμε.</LibraryCloud>
            </div>

            {companion && (
              <div className="castle-library-guide castle-library-guide--avatar">
                <img src={companion.image} alt={companion.name} />
                <LibraryCloud name={companion.name}>{companion.encouragement}</LibraryCloud>
              </div>
            )}

            <button type="button" className="castle-library-book-target" data-algoland-sound="page" onClick={() => setBookOpen(true)} aria-label="Άνοιξε το μαγικό βιβλίο και ξεκίνα το μάθημα">
              <span className="castle-library-book-caption">📖 Άνοιξε το μαγικό βιβλίο <span aria-hidden="true">✦</span></span>
            </button>
          </>
        ) : (
          <section className="castle-library-lesson" aria-label="Μαγικό βιβλίο των αλγορίθμων">
            <div className="castle-library-lesson-header">
              <span>📖 Το Μαγικό Βιβλίο των Αλγορίθμων</span>
              <button type="button" data-algoland-sound="page" onClick={() => setBookOpen(false)} aria-label="Κλείσε το βιβλίο">✕</button>
            </div>
            <div className="castle-library-lesson-body">
              <nav className="castle-library-chapters" aria-label="Κεφάλαια θεωρίας">
                {chapters.map((item, index) => (
                  <button key={item.title} type="button" className={chapter === index ? "active" : ""} data-algoland-sound={chapter === index ? "none" : "page"} onClick={() => setChapter(index)} aria-current={chapter === index ? "step" : undefined}>
                    {item.icon} <span>{item.title}</span>
                  </button>
                ))}
              </nav>

              <div className="castle-library-spread" ref={spreadRef} key={chapter} tabIndex={0} role="region" aria-label="Σελίδες του κεφαλαίου">
                <article className="castle-library-leaf castle-library-leaf--left">
                  <span className="castle-library-leaf-label">✦ Μαθαίνω</span>
                  {chapter === 0 && (
                    <>
                      <h2>✨ Τι είναι ο αλγόριθμος;</h2>
                      <p>Ένας <strong>αλγόριθμος</strong> είναι μια σειρά από ξεκάθαρα βήματα που ακολουθούμε για να πετύχουμε έναν στόχο ή να λύσουμε ένα πρόβλημα.</p>
                      <p>Κάθε αλγόριθμος έχει έναν <strong>στόχο</strong>, μια <strong>αρχή</strong> και βήματα που μπορούμε να ακολουθήσουμε.</p>
                      <p>Οι οδηγίες πρέπει να είναι αρκετά σαφείς ώστε να καταλαβαίνει κάποιος τι ακριβώς χρειάζεται να κάνει.</p>
                      <p className="castle-library-tip">💡 <strong>Θυμήσου:</strong> Η σειρά των βημάτων έχει σημασία!</p>
                      <p className="castle-library-guide-note">🤖 <strong>AlgoBot:</strong> Σκέψου έναν αλγόριθμο σαν οδηγίες για μια μικρή αποστολή.</p>
                    </>
                  )}
                  {chapter === 1 && (
                    <>
                      <h2>🏡 Αλγόριθμοι παντού!</h2>
                      <p>Χρησιμοποιούμε αλγορίθμους κάθε μέρα, ακόμη κι όταν δεν το καταλαβαίνουμε: όταν ετοιμαζόμαστε για το σχολείο, φροντίζουμε ένα φυτό ή οργανώνουμε ένα παιχνίδι.</p>
                      <p>Δεν χρειάζεται υπολογιστής για να υπάρχει αλγόριθμος. Αρκεί να έχουμε έναν στόχο και συγκεκριμένα βήματα.</p>
                      <div className="castle-library-example"><h3>🪥 Πλένω τα δόντια μου</h3><ol><li>Βάζω οδοντόκρεμα στην οδοντόβουρτσα.</li><li>Βουρτσίζω προσεκτικά τα δόντια μου.</li><li>Φτύνω την οδοντόκρεμα και καθαρίζω την οδοντόβουρτσα.</li></ol></div>
                    </>
                  )}
                  {chapter === 2 && (
                    <>
                      <h2>🧩 Εντολές και ακολουθία</h2>
                      <p>Μια <strong>εντολή</strong> είναι μια ξεκάθαρη οδηγία: «Προχώρησε δύο βήματα» ή «Πότισε τη γλάστρα».</p>
                      <p><strong>Ακολουθία</strong> ονομάζουμε την εκτέλεση των εντολών με τη σειρά, από την πρώτη ως την τελευταία.</p>
                      <p className="castle-library-tip">💡 Αν αλλάξουμε τη σειρά, μπορεί να αλλάξει και το αποτέλεσμα.</p>
                    </>
                  )}
                  {chapter === 3 && (
                    <>
                      <h2>🔍 Μαθαίνω από τα λάθη</h2>
                      <p>Μερικές φορές ένας αλγόριθμος δεν πετυχαίνει τον στόχο του. Τότε κοιτάζουμε προσεκτικά τα βήματα για να εντοπίσουμε τι δεν πήγε σωστά.</p>
                      <p>Αυτή η διαδικασία λέγεται <strong>αποσφαλμάτωση</strong>: βρίσκω το λάθος, το διορθώνω και δοκιμάζω ξανά.</p>
                      <p className="castle-library-guide-note">🤖 <strong>AlgoBot:</strong> Ένα λάθος είναι ευκαιρία να σκεφτούμε καλύτερα!</p>
                    </>
                  )}
                  {chapter === 4 && (
                    <>
                      <h2>🚀 Ώρα για το Εργαστήριο!</h2>
                      <p>Τώρα ξέρεις ότι ένας αλγόριθμος είναι μια σειρά από σαφείς εντολές που μας οδηγούν σε έναν στόχο.</p>
                      <p>Στο <strong>Εργαστήριο Γρίφων</strong> θα μετακινήσεις μαγικές εντολές, θα ελέγξεις τη σειρά τους και θα ανακαλύψεις τι συμβαίνει όταν όλα μπουν στη σωστή θέση.</p>
                      <p className="castle-library-tip">⭐ Δεν χρειάζεται να τα καταφέρεις με την πρώτη. Παρατήρησε, σκέψου και ξαναδοκίμασε!</p>
                    </>
                  )}
                </article>
                <article className="castle-library-leaf castle-library-leaf--right">
                  <span className="castle-library-leaf-label">✦ Δοκιμάζω</span>
                  {chapter === 0 && (
                    <>
                      <h2>🍞 Φτιάχνω ένα τοστ</h2>
                      <p>Ακολούθησε τα βήματα με τη σωστή σειρά:</p>
                      <div className="castle-library-example"><ol><li>Παίρνω δύο φέτες ψωμί.</li><li>Βάζω τυρί ανάμεσά τους.</li><li>Τοποθετώ το τοστ στην τοστιέρα με τη βοήθεια ενήλικα.</li><li>Περιμένω να ψηθεί και το απολαμβάνω!</li></ol></div>
                      <p className="castle-library-tip">🌟 Δεν μπορούμε να ψήσουμε το τοστ πριν το ετοιμάσουμε!</p>
                    </>
                  )}
                  {chapter === 1 && (
                    <>
                      <h2>🎒 Ετοιμάζω την τσάντα μου</h2>
                      <div className="castle-library-example"><ol><li>Βλέπω το πρόγραμμα της επόμενης ημέρας.</li><li>Βρίσκω τα βιβλία και τα τετράδιά μου.</li><li>Τα βάζω στην τσάντα.</li><li>Ελέγχω ότι δεν ξέχασα κάτι.</li></ol></div>
                      <p className="castle-library-tip">🤖 <strong>AlgoBot:</strong> Οι σαφείς οδηγίες μάς βοηθούν να φτάσουμε στον στόχο μας.</p>
                    </>
                  )}
                  {chapter === 2 && (
                    <>
                      <h2>🌱 Φροντίζω ένα φυτό</h2>
                      <p>Δες πώς μια ακολουθία εντολών μας βοηθά να πετύχουμε έναν στόχο:</p>
                      <div className="castle-library-example"><ol><li>Γεμίζω τη γλάστρα με χώμα.</li><li>Βάζω τον σπόρο στο χώμα.</li><li>Ποτίζω τη γλάστρα.</li><li>Την τοποθετώ σε κατάλληλο φωτεινό σημείο.</li></ol></div>
                      <p className="castle-library-tip">🌟 Αν ποτίσω μια άδεια γλάστρα, δεν έχω φυτέψει ακόμη τον σπόρο!</p>
                    </>
                  )}
                  {chapter === 3 && (
                    <>
                      <h2>🛠️ Διορθώνω τη σειρά</h2>
                      <p>Φαντάσου ότι ο AlgoBot θέλει να ετοιμάσει την τσάντα του, αλλά ακολουθεί αυτές τις οδηγίες:</p>
                      <div className="castle-library-example"><ol><li>Κλείνω την τσάντα.</li><li>Βάζω μέσα τα βιβλία.</li><li>Ελέγχω το πρόγραμμα.</li></ol></div>
                      <p>Η σειρά αυτή δεν τον βοηθά. Θα ήταν καλύτερα να <strong>ελέγξει πρώτα το πρόγραμμα</strong>, μετά να βάλει τα βιβλία και στο τέλος να κλείσει την τσάντα.</p>
                      <p className="castle-library-tip">🔍 Ελέγχω τη σειρά, διορθώνω και δοκιμάζω ξανά.</p>
                    </>
                  )}
                  {chapter === 4 && (
                    <>
                      <h2>🪄 Τρεις μαγικές αποστολές</h2>
                      <div className="castle-library-example"><ol><li>🌸 Βοήθησε ένα μαγικό λουλούδι να ανθίσει.</li><li>🧪 Φτιάξε το Φίλτρο της Σοφίας.</li><li>🗝️ Ακολούθησε το Μονοπάτι του Θησαυρού.</li></ol></div>
                      <p>Σε κάθε αποστολή θα σύρεις τις κάρτες στη σωστή σειρά και θα πατήσεις <strong>«Έλεγχος αλγορίθμου»</strong>.</p>
                      <p className="castle-library-guide-note">🤖 <strong>AlgoBot:</strong> Έτοιμος; Πάμε να χρησιμοποιήσουμε όσα μάθαμε!</p>
                    </>
                  )}
                </article>
              </div>

              <div className="castle-library-lesson-footer">
                <button type="button" className="castle-library-secondary" data-algoland-sound="page" onClick={() => chapter === 0 ? setBookOpen(false) : setChapter(chapter - 1)}>← {chapter === 0 ? "Κλείσιμο βιβλίου" : "Προηγούμενη σελίδα"}</button>
                <span className="castle-library-page-count" aria-live="polite">{chapter + 1} / {chapters.length}{hasOverflow && <small>Κύλησε για ανάγνωση ↕</small>}</span>
                {chapter < chapters.length - 1 ? (
                  <button type="button" className="castle-library-primary" data-algoland-sound="page" onClick={() => setChapter(chapter + 1)}>Επόμενη σελίδα →</button>
                ) : (
                  <button type="button" className="castle-library-primary" data-algoland-sound="gate" onClick={onNext}>Στο Εργαστήριο Γρίφων →</button>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
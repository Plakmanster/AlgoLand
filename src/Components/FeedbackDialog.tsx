import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { sendFeedback } from "./feedbackTransport";
import "./FeedbackDialog.css";

const ratings = [
  { value: 1, face: "😞", label: "Καθόλου" },
  { value: 2, face: "😕", label: "Λίγο" },
  { value: 3, face: "😐", label: "Μέτρια" },
  { value: 4, face: "😊", label: "Πολύ" },
  { value: 5, face: "🤩", label: "Πάρα πολύ" },
];

export default function FeedbackDialog() {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const request = useRef<AbortController | null>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [liked, setLiked] = useState("");
  const [improvement, setImprovement] = useState("");
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (sent) successHeading.current?.focus();
  }, [sent]);

  function show() {
    const modal = dialog.current;
    if (!modal || modal.open || document.querySelector("dialog[open]")) return;
    setSent(false);
    setError("");
    // Native autofocus targets the heading, not a text field (no mobile keyboard).
    heading.current?.setAttribute("autofocus", "");
    modal.showModal();
    heading.current?.focus({ preventScroll: true });
    modal.scrollTop = 0;
    setOpen(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current || sent) return;
    if (!adult || rating < 1 || rating > 5) {
      setError("Επίλεξε αξιολόγηση και επιβεβαίωσε ότι είσαι ενήλικος/η.");
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError("");
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      await sendFeedback({ name, rating, liked, improvement }, controller.signal);
      setSent(true);
      setName("");
      setRating(0);
      setLiked("");
      setImprovement("");
      setAdult(false);
    } catch {
      setError(controller.signal.aborted
        ? "Δεν λάβαμε επιβεβαίωση εγκαίρως. Η αποστολή ίσως έγινε. Έλεγξε τη σύνδεσή σου πριν δοκιμάσεις ξανά."
        : "Δεν επιβεβαιώθηκε η αποστολή. Τα σχόλιά σου παραμένουν στη φόρμα. Δοκίμασε αργότερα.");
    } finally {
      window.clearTimeout(timeout);
      request.current = null;
      setBusy(false);
    }
  }

  return <>
    <button ref={trigger} type="button" className="awards-button" aria-haspopup="dialog"
      aria-controls={`${id}-dialog`} aria-expanded={open} onClick={show}>
      💬 Πες μας τη γνώμη σου!
    </button>
    <dialog ref={dialog} id={`${id}-dialog`} className="algoland-feedback-dialog"
      aria-labelledby={`${id}-title`} aria-describedby={`${id}-intro`}
      onCancel={event => { if (request.current) event.preventDefault(); }}
      onClose={() => { setOpen(false); trigger.current?.focus({ preventScroll: true }); }}>
      <h2 ref={heading} id={`${id}-title`} tabIndex={-1}>📜 Η γνώμη σου μετράει!</h2>
      <p id={`${id}-intro`} className="feedback-intro">Βοήθησέ μας να κάνουμε το AlgoLand ακόμη καλύτερο!</p>
      {sent ? <div className="feedback-success">
        <h3 ref={successHeading} tabIndex={-1}>✓ Ευχαριστούμε για τη γνώμη σου!</h3>
        <p>Η υπηρεσία υποβολής παρέλαβε τα σχόλιά σου.</p>
        <button type="button" className="awards-button awards-gold" onClick={() => dialog.current?.close()}>
          Επιστροφή στην περιπέτεια
        </button>
      </div> : <form className="feedback-form" onSubmit={submit}>
        <fieldset className="feedback-fields" disabled={busy}>
          <label className="feedback-label" htmlFor={`${id}-name`}>Όνομα ή ψευδώνυμο <small>(προαιρετικό)</small></label>
          <input className="feedback-name" id={`${id}-name`} type="text" maxLength={80} autoComplete="off"
            value={name} onChange={event => setName(event.target.value)} placeholder="Συμπλήρωσε μόνο αν το επιθυμείς…" />
          <fieldset className="feedback-rating">
            <legend>Πώς σου φάνηκε η περιπέτεια;</legend>
            <div className="feedback-rating-options">
              {ratings.map(item => <label key={item.value} className="feedback-rating-choice">
                <input type="radio" name={`${id}-rating`} value={item.value} required
                  checked={rating === item.value} onChange={() => setRating(item.value)} />
                <span className="feedback-rating-tile">
                  <span className="feedback-face" aria-hidden="true">{item.face}</span>
                  <span>{item.label}</span>
                </span>
              </label>)}
            </div>
          </fieldset>
          <label className="feedback-label" htmlFor={`${id}-liked`}>Τι σου άρεσε περισσότερο; <small>(προαιρετικό)</small></label>
          <textarea id={`${id}-liked`} rows={2} maxLength={1000} value={liked}
            onChange={event => setLiked(event.target.value)} placeholder="Γράψε τη γνώμη σου…" />
          <label className="feedback-label" htmlFor={`${id}-improvement`}>Τι θα ήθελες να βελτιώσουμε; <small>(προαιρετικό)</small></label>
          <textarea id={`${id}-improvement`} rows={2} maxLength={1000} value={improvement}
            onChange={event => setImprovement(event.target.value)} placeholder="Γράψε την πρότασή σου…" />
          <p className="feedback-privacy">Δοκιμαστική λειτουργία για ενήλικες. Το όνομα ή ψευδώνυμο είναι προαιρετικό. Μην γράψεις email, στοιχεία επικοινωνίας ή προσωπικά στοιχεία άλλων. Η αξιολόγηση, τα σχόλια και το όνομα, μόνο αν το συμπληρώσεις, αποστέλλονται στον δημιουργό μέσω της εξωτερικής υπηρεσίας Formspree.</p>
          <label className="feedback-confirm"><input type="checkbox" required checked={adult}
            onChange={event => setAdult(event.target.checked)} /> <span>Είμαι ενήλικος/η και επιθυμώ να υποβάλω τα σχόλιά μου.</span></label>
        </fieldset>
        {error && <p className="feedback-error" role="alert">{error}</p>}
        <p className="feedback-status" role="status">{busy ? "Αποστολή σχολίων…" : ""}</p>
        <div className="feedback-actions">
          <button type="submit" className="awards-button awards-gold" disabled={busy}>✉ {busy ? "Αποστολή…" : "Αποστολή σχολίων"}</button>
          <button type="button" className="awards-button" disabled={busy} onClick={() => dialog.current?.close()}>← Επιστροφή στην περιπέτεια</button>
        </div>
      </form>}
    </dialog>
  </>;
}

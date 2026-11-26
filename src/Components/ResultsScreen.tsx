import ProgressBar from "./ProgressBar";

type Props = {
  score: number | null;
  onRestart: () => void;
};

export default function ResultsScreen({
  score,
  onRestart,
}: Props) {
  let badge = "🥉 Μαθητευόμενος Αλγορίθμων";

  if (score !== null && score >= 6) {
    badge = "🥈 Ιππότης Αλγορίθμων";
  }

  if (score !== null && score >= 9) {
    badge = "🥇 Μάστερ Αλγορίθμων";
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg,#4F46E5,#2563EB)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <div
        style={{
          background: "white",
          width: "100%",
          maxWidth: "800px",
          padding: "40px",
          borderRadius: "30px",
          textAlign: "center",
          boxShadow:
            "0 20px 50px rgba(0,0,0,0.15)",
        }}
      >
        <ProgressBar progress={100} />

        <h1>{score === null ? "🏆 Αίθουσα Επιτευγμάτων" : "🏆 Συγχαρητήρια!"}</h1>

        <h2>
          {score === null ? "Δεν έχεις ολοκληρώσει ακόμη τις δοκιμασίες." : `Βαθμολογία: ${score} / 10`}
        </h2>

        <div
          style={{
            background: "#FEF3C7",
            padding: "25px",
            borderRadius: "20px",
            marginTop: "25px",
          }}
        >
          <h3>{score === null ? "Οι δοκιμασίες σε περιμένουν!" : badge}</h3>

          <p>
            {score === null ? "Ολοκλήρωσε το Quiz για να αποκτήσεις την επιβράβευσή σου." : "Ολοκλήρωσες όλες τις δοκιμασίες του AlgoLand!"}
          </p>
        </div>

        <button
          onClick={onRestart}
          style={{
            marginTop: "30px",
            background: "#4F46E5",
            color: "white",
            border: "none",
            padding: "14px 24px",
            borderRadius: "12px",
            cursor: "pointer",
          }}
        >
          ← Επιστροφή στον χάρτη
        </button>
      </div>
    </div>
  );
}
// A Formspree form endpoint is a public identifier, not a password or API secret.
const endpoint = "https://formspree.io/f/mzegbpbo";

type Feedback = { name?: string; rating: number; liked: string; improvement: string };

export async function sendFeedback(feedback: Feedback, signal: AbortSignal): Promise<void> {
  if (!Number.isInteger(feedback.rating) || feedback.rating < 1 || feedback.rating > 5) {
    throw new Error("Invalid rating");
  }
  // Explicit allowlist: never send the game profile, avatar, score or local state.
  const body = new FormData();
  const name = feedback.name?.trim().slice(0, 80);
  if (name) body.set("name", name);
  body.set("rating", String(feedback.rating));
  body.set("liked", feedback.liked.trim().slice(0, 1000));
  body.set("improvement", feedback.improvement.trim().slice(0, 1000));
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Accept: "application/json" },
    body,
    credentials: "omit",
    signal,
  });
  if (!response.ok) throw new Error("Feedback submission failed");
  const result: unknown = await response.json();
  if (!result || typeof result !== "object" || !("ok" in result) || result.ok !== true) {
    throw new Error("Feedback submission was not confirmed");
  }
}

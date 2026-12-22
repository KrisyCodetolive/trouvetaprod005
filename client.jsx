import { createRoot } from "react-dom/client";
import { ArrangeurLanding } from "./src/components/arrangeur-landing";

async function reserve(_, form) {
  try {
    const response = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form)),
    });
    return await response.json();
  } catch {
    return { error: "Connexion interrompue. Réessaie dans un instant." };
  }
}

createRoot(document.getElementById("root")).render(<ArrangeurLanding joinAction={reserve} />);

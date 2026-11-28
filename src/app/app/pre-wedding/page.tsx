import type { Metadata } from "next";
import PreWeddingApp from "./pre-wedding-app";

export const metadata: Metadata = {
  title: "Pre-Wedding Checklist",
  description: "Semua kebutuhan menuju hari H: apa yang dibutuhkan, biayanya, ke mana mencarinya, dan progress-nya.",
};

export default function PreWeddingPage() {
  return <PreWeddingApp />;
}

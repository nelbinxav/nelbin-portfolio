import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CharacterLab from "@/components/grid-game/lab/CharacterLab";

/** Dev-only review page for the Out of the Grid character. Never part of a production build. */
export const metadata: Metadata = { title: "Character lab", robots: { index: false, follow: false } };

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <CharacterLab />;
}

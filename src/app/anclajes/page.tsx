import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import { Anclajes } from "@/components/Anclajes";

export const metadata: Metadata = {
  ...shareMetadata({
    title: "Anclajes",
    description: "«El alma no teme al mal; teme al ruido»",
    path: "/anclajes",
  }),
};

export default function AnclajesPage() {
  return <Anclajes />;
}

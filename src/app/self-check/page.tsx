import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import { SelfCheck } from "@/components/SelfCheck";

export const metadata: Metadata = {
  ...shareMetadata({ title: "Mapa ROM · Dos minutos para ver qué parte de tu vida tienes más olvidada", description: "No es una nota ni una meta. Es una foto de cómo estás hoy. Dos minutos, sin registro, para ver qué parte de tu vida tienes más olvidada ahora mismo y probar un paso hoy.", path: "/self-check", absoluteTitle: true }),
};

export default function SelfCheckPage() {
  return <SelfCheck />;
}

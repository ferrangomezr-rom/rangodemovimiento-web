import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import { ContactDesk } from "@/components/ContactDesk";

export const metadata: Metadata = {
  ...shareMetadata({ title: "Escríbeme", description: "Cómo contactar con Ferran Gómez para charlas, el proyecto atleta o comentarios sobre el Mapa y el Diario de Movimientos.", path: "/trabaja-conmigo" }),
};

export default function ContactPage() {
  return (
    <div className="shell page">
      <ContactDesk />
    </div>
  );
}

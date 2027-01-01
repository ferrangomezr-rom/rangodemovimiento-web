import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import { Diario } from "@/components/Diario";

export const metadata: Metadata = {
  ...shareMetadata({ title: "Diario de Movimientos · Hoy", description: "El Diario de Movimientos de ROM: escribe lo de hoy, dale sentido y elige un solo movimiento. Después, cierra la pantalla y vuelve al mundo real.", path: "/diario-rom", absoluteTitle: true }),
};

export default function DiarioPage() {
  return <Diario />;
}

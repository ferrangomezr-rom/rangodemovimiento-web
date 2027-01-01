import type { Metadata } from "next";
import { shareMetadata } from "@/lib/share";
import Link from "next/link";

export const metadata: Metadata = {
  ...shareMetadata({ title: "Privacidad", description: "Qué guarda ROM en tu navegador y qué llega al servidor si envías un formulario.", path: "/privacidad" }),
};

export default function PrivacyPage() {
  return (
    <div className="shell page">
      <div className="measure stack">
        <p className="kicker">Privacidad</p>
        <h1>Qué se guarda, y dónde.</h1>

        <h2>Quién es el responsable</h2>
        <p>
          El responsable es Ferran Gómez, como persona física que impulsa ROM, un proyecto personal
          que todavía no es una empresa. Puedes contactar con él desde el formulario de{" "}
          <Link href="/trabaja-conmigo">Escríbeme</Link>.
        </p>

        <h2>Lo que se guarda solo en tu navegador</h2>
        <p>
          El Mapa (tus respuestas y notas), el Diario (lo que escribes cada día) y los Anclajes se
          guardan únicamente en el almacenamiento local (<code>localStorage</code>) de este navegador.
          También se guardan ahí el idioma que eliges y algunos datos para pasar del Mapa al Diario y
          recordar cómo te fue con cada movimiento. Este contenido no se envía al servidor. La
          exportación del Diario se genera en tu dispositivo.
        </p>

        <h2>Lo que llega al servidor</h2>
        <ul>
          <li>
            <strong>Contacto:</strong> tu nombre, email, idioma, tema y mensaje, para responderte.
          </li>
          <li>
            <strong>Lista de la primera edición en papel:</strong> tu email, para avisarte cuando salga.
          </li>
          <li>
            <strong>Comentarios sobre el Mapa:</strong> tu valoración y tu comentario, para mejorar
            ROM. Solo si quieres, puedes añadir tu email o incluir tus seis puntuaciones.
          </li>
        </ul>
        <p>
          Estos datos se guardan en la base de datos de ROM con tu consentimiento, que das al enviar
          voluntariamente cada formulario.
        </p>
        <p>
          Además, ROM envía a su propio servidor un recuento mínimo de uso: cuando completas el Mapa,
          cuando guardas el día en el Diario y cuando vuelves otro día. Se guarda qué acción fue, la
          fecha, la página, desde dónde se hizo y la hora del registro, sin nombre, sin email y sin
          el contenido de lo que escribes. Sirve para saber si las herramientas se usan. No hay
          analítica de terceros.
        </p>
        <p>
          Al enviar formularios o estos registros, el servidor usa temporalmente tu dirección IP para
          limitar los envíos repetidos. No la guarda junto con ellos en la base de datos.
        </p>

        <h2>Newsletter</h2>
        <p>
          La Newsletter la gestiona un proveedor externo. Los enlaces llevan a su sitio y las imágenes
          de las piezas recientes se cargan desde ese proveedor. Si te suscribes, lo haces allí: ROM
          no recibe ni guarda tu email de suscripción, y esos datos se rigen por la política de
          privacidad de ese proveedor.
        </p>

        <h2>Durante cuánto tiempo</h2>
        <p>
          Lo que está en tu navegador permanece ahí hasta que lo cambies o borres los datos del sitio
          desde la configuración del navegador. «Empezar de nuevo» borra el Mapa. Lo que envías por
          los formularios se conserva el tiempo necesario para responderte, avisarte de la primera
          edición o mejorar la herramienta, y puedes pedir que se borre antes. Los registros de uso no
          tienen un plazo de borrado automático.
        </p>

        <h2>Tus derechos</h2>
        <p>
          Puedes pedir acceder a tus datos, rectificarlos o borrarlos, y retirar tu consentimiento,
          escribiendo desde <Link href="/trabaja-conmigo">Escríbeme</Link>. Si crees que tus datos no
          se han tratado bien, puedes reclamar ante la{" "}
          <a href="https://www.aepd.es" target="_blank" rel="noreferrer">
            Agencia Española de Protección de Datos (AEPD)
          </a>
          .
        </p>

        <h2>Cookies</h2>
        <p>
          Esta web no usa cookies de seguimiento. Guarda algunas páginas y archivos en tu navegador
          para poder abrirlos de nuevo si falla la conexión.
        </p>
      </div>
    </div>
  );
}

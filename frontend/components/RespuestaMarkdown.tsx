import type { ReactNode } from "react";

// Solo el Markdown que usa el modelo en el chat. Nunca genera HTML crudo ni imágenes,
// y solo enlaza direcciones http(s) y mailto.
const EN_LINEA =
  /\*\*(.+?)\*\*|\*([^*\s](?:[^*]*[^*\s])?)\*|`([^`]+)`|\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/g;
const ITEM = /^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/;
const TITULO = /^\s*#{1,6}\s+(.*)$/;

function enLinea(texto: string): ReactNode[] {
  const partes: ReactNode[] = [];
  let desde = 0;
  for (const m of texto.matchAll(EN_LINEA)) {
    const [todo, negrita, cursiva, codigo, etiqueta, url] = m;
    partes.push(texto.slice(desde, m.index));
    desde = m.index + todo.length;
    if (negrita) partes.push(<strong key={desde}>{enLinea(negrita)}</strong>);
    else if (cursiva) partes.push(<em key={desde}>{enLinea(cursiva)}</em>);
    else if (codigo) partes.push(<code key={desde}>{codigo}</code>);
    else
      partes.push(
        <a key={desde} href={url} target="_blank" rel="noreferrer" className="underline">
          {enLinea(etiqueta)}
        </a>,
      );
  }
  partes.push(texto.slice(desde));
  return partes;
}

type Bloque =
  | { tipo: "parrafo" | "titulo"; lineas: string[] }
  | { tipo: "lista"; inicio?: number; lineas: string[] };

function enBloques(texto: string): Bloque[] {
  const bloques: Bloque[] = [];
  let actual: Bloque | null = null;
  const abrir = (bloque: Bloque) => {
    bloques.push(bloque);
    actual = bloque;
  };
  for (const linea of texto.split("\n")) {
    const item = linea.match(ITEM);
    const titulo = linea.match(TITULO);
    const previo = actual as Bloque | null;
    if (!linea.trim()) actual = null;
    else if (titulo) {
      abrir({ tipo: "titulo", lineas: [titulo[1]] });
      actual = null;
    } else if (item) {
      const inicio = item[1] ? Number(item[1]) : undefined;
      if (previo?.tipo === "lista" && (previo.inicio === undefined) === (inicio === undefined)) {
        previo.lineas.push(item[2]);
      } else abrir({ tipo: "lista", inicio, lineas: [item[2]] });
    } else if (previo?.tipo === "lista" && /^\s/.test(linea)) {
      previo.lineas[previo.lineas.length - 1] += `\n${linea.trim()}`;
    } else if (previo?.tipo === "parrafo") previo.lineas.push(linea);
    else abrir({ tipo: "parrafo", lineas: [linea] });
  }
  return bloques;
}

export function RespuestaMarkdown({ texto }: { texto: string }) {
  return (
    <div className="space-y-2 whitespace-pre-wrap">
      {enBloques(texto).map((bloque, i) => {
        if (bloque.tipo !== "lista") {
          return (
            <p key={i} className={bloque.tipo === "titulo" ? "font-semibold" : undefined}>
              {enLinea(bloque.lineas.join("\n"))}
            </p>
          );
        }
        const Lista = bloque.inicio === undefined ? "ul" : "ol";
        return (
          <Lista
            key={i}
            start={bloque.inicio}
            className={`pl-5 ${Lista === "ul" ? "list-disc" : "list-decimal"}`}
          >
            {bloque.lineas.map((linea, j) => (
              <li key={j}>{enLinea(linea)}</li>
            ))}
          </Lista>
        );
      })}
    </div>
  );
}

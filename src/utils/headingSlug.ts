/**
 * headingSlug.ts
 *
 * Slug delle intestazioni markdown compatibili con GitHub (`github-slugger`):
 * minuscole, punteggiatura rimossa, spazi → trattini, duplicati con suffisso
 * `-1`, `-2`…
 *
 * Serve alle ancore interne dei documenti, es. la tabella indice di
 * guida_uml_it.md: `[L'interfaccia](#linterfaccia)` → `## L'interfaccia`.
 * Zero dipendenze: importabile ovunque.
 */

/**
 * Testo semplice di un'intestazione: toglie i marcatori markdown
 * (immagini, link, enfasi, codice inline) e gli eventuali tag HTML.
 */
export function headingPlainText(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // immagini → alt
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // link → testo
    .replace(/<[^>]+>/g, '') // tag HTML
    .replace(/[`*_~]/g, '') // corsivo / grassetto / codice
}

/** Parte base dello slug: come GitHub, conserva lettere (anche accentate),
 *  numeri, `_` e `-`; ogni altro simbolo sparisce e gli spazi diventano `-`. */
function slugBase(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\u200C\u200D\-_ ]/gu, '')
    .replace(/ /g, '-')
}

/**
 * Slugger con stato per-documento: le intestazioni omonime ricevono i
 * suffissi `-1`, `-2`… nell'ordine in cui compaiono, come su GitHub.
 * Va creato uno slugger nuovo per ogni documento renderizzato.
 */
export function createHeadingSlugger(): (text: string) => string {
  const occurrences = new Map<string, number>()
  return (text: string): string => {
    const base = slugBase(text)
    const count = occurrences.get(base) ?? 0
    occurrences.set(base, count + 1)
    return count === 0 ? base : `${base}-${count}`
  }
}

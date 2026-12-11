/**
 * Das Gateway des CMS legt den Seiteninhalt vorab ins HTML (für Suchmaschinen
 * und damit sofort etwas zu sehen ist). React ersetzt `#root` beim Start –
 * bisher stand dann eine leere Fläche da, bis CMS-Daten und Block-Laufzeit
 * geladen waren (PageSpeed mobil: Largest Contentful Paint 4–5 s).
 *
 * Deshalb: das vorgerenderte HTML vor dem Start merken, beim Laden zeigen
 * (App → Loading) und in `CmsBlocks` stehen lassen, bis die Laufzeit zeichnet.
 */

let captured: { path: string; html: string } | null = null

/** Vor `createRoot` aufrufen – danach ist das Vorab-HTML weg. */
export function capturePrerender() {
  if (typeof document === 'undefined') return
  const node = document.querySelector('[data-sc-prerender]')
  if (!node) return
  const main = node.querySelector('main.sc-page')
  const html = (main ?? node).innerHTML.trim()
  if (html) captured = { path: window.location.pathname, html }
}

/** Das Vorab-HTML zur aktuellen Adresse, ohne es zu verbrauchen (Ladeansicht). */
export function peekPrerender(): string | null {
  if (!captured || typeof window === 'undefined' || captured.path !== window.location.pathname) return null
  return captured.html
}

/** Einmalig: das Vorab-HTML, wenn es zur aktuellen Adresse gehört. */
export function takePrerender(): string | null {
  const html = peekPrerender()
  captured = null
  return html
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { loadBlocksRuntime } from './blocksRuntime'
import { getCmsUrl } from './client'
import { takePrerender } from './prerender'

/**
 * Sektionen einer Seite aus dem CMS – gerendert von dessen Block-Laufzeit.
 * Diese Komponente reicht die Daten nur durch; welche Blöcke es gibt und wie
 * sie grundsätzlich aussehen, weiß allein das CMS. Die Gestaltung dieser
 * Website legt theme/blocks.theme.css darüber.
 */
export function CmsBlocks({
  blocks,
  posts,
  tenantId,
  onRendered,
}: {
  blocks: unknown[]
  posts?: unknown[]
  tenantId: string
  onRendered?: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [prerendered, setPrerendered] = useState(false)
  const rendered = useRef(onRendered)

  // Vorab-HTML des Gateways zeigen, bis die Laufzeit zeichnet – gleiche Höhe,
  // kein Springen. React verwaltet die Kinder dieses Elements nicht, die
  // Laufzeit ersetzt sie beim Einhängen.
  useLayoutEffect(() => {
    const html = takePrerender()
    if (!html || !ref.current || ref.current.childNodes.length) return
    ref.current.innerHTML = html
    setPrerendered(true)
  }, [])
  useEffect(() => {
    rendered.current = onRendered
  }, [onRendered])

  useEffect(() => {
    let cancelled = false
    let unmount: (() => void) | undefined
    loadBlocksRuntime()
      .then((runtime) => {
        if (cancelled || !ref.current) return
        unmount = runtime.mountBlocks(ref.current, {
          blocks,
          cmsUrl: getCmsUrl(),
          tenantId,
          pageBasePath: '/',
          postBasePath: '/beitraege',
          posts,
        }).unmount
        setState('ready')
        window.requestAnimationFrame(() => rendered.current?.())
      })
      .catch((error) => {
        console.error('[blocks]', error)
        if (!cancelled) setState('failed')
      })
    return () => {
      cancelled = true
      unmount?.()
    }
  }, [blocks, posts, tenantId])

  return (
    <>
      {state === 'failed' ? (
        <p className="cms-error">Die Inhalte konnten gerade nicht geladen werden. Bitte später erneut versuchen.</p>
      ) : null}
      <div data-state={state} ref={ref} style={state === 'loading' && !prerendered ? { minHeight: '100vh' } : undefined} />
    </>
  )
}

/** Fließtext (z. B. ein Beitrag) – ebenfalls von der Block-Laufzeit gerendert. */
export function CmsRichText({ content, className }: { content: unknown; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let cancelled = false
    let unmount: (() => void) | undefined
    loadBlocksRuntime()
      .then((runtime) => {
        if (cancelled || !ref.current) return
        unmount = runtime.mountRichText(ref.current, { content, cmsUrl: getCmsUrl(), className }).unmount
      })
      .catch((error) => console.error('[blocks]', error))
    return () => {
      cancelled = true
      unmount?.()
    }
  }, [content, className])
  return <div ref={ref} />
}

/** Nach dem Rendern zur Sprungmarke aus der Adresse springen (z. B. /#kontakt). */
export function scrollToHash() {
  const id = decodeURIComponent(window.location.hash.slice(1))
  if (id) document.getElementById(id)?.scrollIntoView()
}

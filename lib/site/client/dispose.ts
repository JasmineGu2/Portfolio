// A bag of undo functions, so each imperative module started from a useEffect can be torn down completely
// (React strict mode mounts effects twice in dev; navigating away unmounts them).
export interface Bag {
  on<K extends keyof WindowEventMap>(t: Window, type: K, fn: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions | boolean): void
  on<K extends keyof DocumentEventMap>(t: Document, type: K, fn: (e: DocumentEventMap[K]) => void, o?: AddEventListenerOptions | boolean): void
  on<K extends keyof HTMLElementEventMap>(t: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions | boolean): void
  on(t: EventTarget, type: string, fn: (e: Event) => void, o?: AddEventListenerOptions | boolean): void
  timeout(fn: () => void, ms?: number): number
  interval(fn: () => void, ms: number): number
  add(fn: () => void): void
  readonly dead: boolean
  dispose(): void
}

export function bag(): Bag {
  const undo: (() => void)[] = []
  let dead = false
  return {
    on(t: EventTarget, type: string, fn: (e: never) => void, o?: AddEventListenerOptions | boolean) {
      t.addEventListener(type, fn as EventListener, o)
      undo.push(() => t.removeEventListener(type, fn as EventListener, o))
    },
    timeout(fn, ms) { const id = window.setTimeout(fn, ms); undo.push(() => clearTimeout(id)); return id },
    interval(fn, ms) { const id = window.setInterval(fn, ms); undo.push(() => clearInterval(id)); return id },
    add(fn) { undo.push(fn) },
    get dead() { return dead },
    dispose() { dead = true; while (undo.length) { try { undo.pop()!() } catch { /* keep going */ } } },
  } as Bag
}

export const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
/** `e.target.closest(sel)` for any event */
export const closest = <T extends Element = HTMLElement>(e: Event, sel: string) =>
  (e.target instanceof Element ? e.target.closest(sel) : null) as T | null
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const store = {
  get(k: string) { try { return localStorage.getItem(k) } catch { return null } },
  set(k: string, v: string) { try { localStorage.setItem(k, v) } catch { /* private mode */ } },
  del(k: string) { try { localStorage.removeItem(k) } catch { /* private mode */ } },
}

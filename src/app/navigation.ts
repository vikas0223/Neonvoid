import { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  matchRoutes,
  useLocation,
  useNavigationType,
  useSearchParams,
} from "react-router"
import type { UiScreenId } from "./types/ui"

export const paths: Record<UiScreenId, string> = {
  home: "/",
  detail: "/records/:id",
  collection: "/collection",
  events: "/events",
  "event-detail": "/events/:id",
  profile: "/profile",
  moodboard: "/brand",
  cart: "/cart",
  checkout: "/checkout",
  confirmation: "/checkout/confirmation/:id",
  "not-found": "*",
}
const routes = Object.entries(paths).map(([id, path]) => ({
  id: id as UiScreenId,
  path,
}))
const positions = new Map<string, { y: number; link?: string; label?: string | null }>()
export function useRoute(intro: boolean) {
  const location = useLocation()
  const action = useNavigationType()
  const match = matchRoutes(routes, location)?.[0]
  const screen = match?.route.id ?? "not-found"
  const [transitionKey, setTransitionKey] = useState(0)
  const last = useRef("")
  useLayoutEffect(() => {
    if (intro) return
    history.scrollRestoration = "manual"
    const key = location.key
    const saved = positions.get(key)
    let target = location.pathname + location.hash
    let observer: MutationObserver | undefined
    const intent = new AbortController()
    if (last.current !== target || action === "POP") {
      // Back during exit can leave wait mode queued to enter a stale detail.
      // Restart only when the destination is itself still exiting.
      if (action === "POP" && last.current && last.current !== target &&
          document.querySelector<HTMLElement>("main [data-route-path]")?.dataset.routePath === location.pathname) {
        setTransitionKey(key => key + 1)
      }
      last.current = target
      document.title =
        (screen === "home"
          ? "Discover"
          : screen === "moodboard"
            ? "Brand"
            : screen.replace("-", " ")) + " · NEONVOID"
      // A rapid POP may find the old Discover tree just before Suspense
      // replaces it. Restore again on replacement, never after user input.
      let restored: HTMLElement | undefined
      const restore = () => {
        if (restored?.isConnected && document.activeElement === restored) return
        const main = document.querySelector("main")
        const root = Array.from(document.querySelectorAll<HTMLElement>("main [data-route-path]"))
          .find(el => el.dataset.routePath === location.pathname && el.getClientRects().length)
        if (!root || main?.querySelector("[data-route-loading]")) return
        const link =
          saved?.link &&
          Array.from(root.querySelectorAll<HTMLAnchorElement>("a")).find(
            (a) => a.href === saved.link && a.offsetWidth && a.getAttribute("aria-label") === saved.label,
          )
        const heading = root.querySelector<HTMLElement>("h1") ?? (root.matches("h1") ? root : null) ?? main
        const pref =
          location.hash === "#preferences"
            ? document.getElementById("preferences")
            : null
        const el = pref || link || heading
        if (el && !document.querySelector("[role=dialog]")) {
          if (!link) el.tabIndex = -1
          el.focus({ preventScroll: true })
          restored = el
          if (!saved?.link) observer?.disconnect()
          if (pref) pref.scrollIntoView()
          else window.scrollTo(0, saved?.y ?? 0)
        }
      }
      // Exit motion and split imports may complete in either order.
      observer = new MutationObserver(restore)
      const main = document.querySelector("main")
      if (main) observer.observe(main, { childList: true, subtree: true })
      if (saved?.link) {
        const stop = () => {
          observer?.disconnect()
          intent.abort()
        }
        for (const event of ["keydown", "pointerdown", "wheel", "touchstart"]) {
          document.addEventListener(event, stop, { capture: true, passive: true, signal: intent.signal })
        }
      }
      restore()
    }
    return () => {
      observer?.disconnect()
      intent.abort()
      positions.set(key, {
        y: scrollY,
        label: document.activeElement?.getAttribute("aria-label"),
        link:
          document.activeElement instanceof HTMLAnchorElement
            ? document.activeElement.href
            : undefined,
      })
      if (positions.size > 100) positions.delete(positions.keys().next().value!)
    }
  }, [location, intro, action, screen])
  return { transitionKey, screen, id: match?.params.id ?? "" }
}
export function useChoice<T extends string>(
  name: string,
  values: readonly T[],
  fallback: T,
) {
  const [q, set] = useSearchParams()
  const value = values.find((v) => v === q.get(name))
  useEffect(() => {
    if (!value && q.has(name)) {
      const next = new URLSearchParams(q)
      next.delete(name)
      set(next, { replace: true })
    }
  }, [q, value, name, set])
  return [value ?? fallback, (v: T) => set({ [name]: v })] as const
}

// Keep focus within the top overlay without forcing focus on each render.
export function useDialog(open: boolean, close: () => void) {
  const dismiss = useRef(close)
  dismiss.current = close
  useLayoutEffect(() => {
    if (!open) return
    const modal = Array.from(
      document.querySelectorAll<HTMLElement>("[role=dialog]"),
    ).pop()
    if (!modal) return
    const trigger = document.activeElement
    const get = () =>
      Array.from(
        modal.querySelectorAll<HTMLElement>(
          'input,button,a[href],select,summary,[tabindex="0"]',
        ),
      ).filter((x) => x.tabIndex >= 0 && x.getClientRects().length && !x.matches(":disabled") && getComputedStyle(x).visibility !== "hidden")
    const before = document.body.style.overflow
    document.body.style.overflow = "hidden"
    get()[0]?.focus()
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault()
        dismiss.current()
      }
      if (e.key !== "Tab") return
      const all = get(),
        i = all.findIndex((x) => x === document.activeElement)
      if (i === -1 || (e.shiftKey ? i === 0 : i === all.length - 1)) {
        e.preventDefault()
        all[e.shiftKey ? all.length - 1 : 0]?.focus()
      }
    }
    document.addEventListener("keydown", keys)
    return () => {
      document.removeEventListener("keydown", keys)
      document.body.style.overflow = before
      if (trigger instanceof HTMLElement) {
        trigger.focus({ preventScroll: true })
        // A modal can change the viewport scroll offset during focus transfer.
        const bar = document.querySelector('[aria-label="Audio player bar"]')
        const bounds = trigger.getBoundingClientRect()
        if (trigger.closest("main") && (bounds.bottom > (bar?.getBoundingClientRect().top ?? innerHeight) || bounds.top < 60)) {
          trigger.scrollIntoView({ block: "center", behavior: "instant" })
        }
      }
    }
  }, [open])
}

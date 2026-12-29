import { useSyncExternalStore } from "react"
import { byId, events, records } from "./catalogue"
import type { UiCartItem as CartItem, SortOption } from "../types/ui"

export type CollectionEntry = { recordId: string; list: "owned" | "wantlist" }
export interface UserPreferences {
  volume: number
  muted: boolean
  reducedMotion: boolean
  introSeen: boolean
  sort: SortOption
}
export interface LocalProfile {
  wantlist: string[]
  owned: string[]
  saved: string[]
  cart: CartItem[]
  preferences: UserPreferences
}
export interface Envelope extends LocalProfile {
  schemaVersion: 1
  revision: number
  cartRevision: number
  lastReview?: string
  epoch: string
}
type Command = {
  kind: "wantlist" | "owned" | "removeOwned" | "saved" | "add" | "remove"
  id: string
} | { kind: "quantity"; id: string; value: number } | {
  kind: "preferences"
  value: Partial<UserPreferences>
}
export const key = "neonvoid:public:state"
const receiptKey = "neonvoid:public:receipt"
export const sorts: readonly SortOption[] = records.some(record => record.releasedOn)
  ? ["curated", "artist", "title", "newest"]
  : ["curated", "artist", "title"]
const validRecord = (id: string) => !!byId(id)
const purchasable = (id: string) => records.some((x) => x.id === id)
const validQty = (n: number) => Number.isInteger(n) && n >= 1 && n <= 9
const revision = (n: number) => (Number.isSafeInteger(n) && n >= 0 ? n : 0)
const fresh = (): Envelope => ({
  schemaVersion: 1,
  revision: 0,
  cartRevision: 0,
  epoch: "initial",
  wantlist: [],
  owned: [],
  saved: [],
  cart: [],
  preferences: {
    volume: 0.8,
    muted: false,
    reducedMotion: false,
    introSeen: false,
    sort: "curated",
  },
})

function cartLines(input: unknown): CartItem[] {
  const seen = new Set<string>()
  if (!Array.isArray(input)) return []
  return input.flatMap((line) => {
    if (
      !line ||
      !purchasable(line.recordId) ||
      !validQty(line.quantity) ||
      seen.has(line.recordId)
    )
      return []
    seen.add(line.recordId)
    return [{ recordId: line.recordId, quantity: line.quantity }]
  })
}
// Compare against the bounded decoded shape. Array positions matter, object key order does not.
function matchesSaved(input: unknown, expected: unknown): boolean {
  if (input === expected) return true
  if (!input || !expected || typeof input !== "object" || typeof expected !== "object") return false
  if (Array.isArray(input) !== Array.isArray(expected)) return false
  const fields = Object.entries(expected).filter(([, value]) => value !== undefined)
  return Object.keys(input).length === fields.length &&
    fields.every(([name, value]) => Object.prototype.hasOwnProperty.call(input, name) &&
      matchesSaved((input as Record<string, unknown>)[name], value))
}

export function decode(raw: string | null): Envelope {
  return raw === null ? fresh() : normalize(JSON.parse(raw))
}

function normalize(v: ReturnType<typeof JSON.parse>): Envelope {
  if (v?.schemaVersion === 0) {
    v.wantlist = v.wantlistIds
    v.owned = v.ownedIds
    v.saved = v.savedEventIds
    v.cart = v.cartItems
  } else if (v?.schemaVersion !== 1) throw Error("Unsupported saved version")
  if (![v.wantlist, v.owned, v.saved, v.cart].every(Array.isArray))
    throw Error("Damaged lists")
  const ids = (xs: string[], test: (x: string) => boolean) =>
    Array.from(new Set(xs.filter(test)))
  const p = v.preferences ?? {}
  return {
    schemaVersion: 1,
    revision: revision(v.revision),
    cartRevision: revision(v.cartRevision),
    epoch: typeof v.epoch === "string" ? v.epoch : "initial",
    lastReview: typeof v.lastReview === "string" ? v.lastReview : undefined,
    wantlist: ids(v.wantlist, validRecord),
    owned: ids(v.owned, validRecord),
    saved: ids(v.saved, (id) => events.some((x) => x.id === id)),
    cart: cartLines(v.cart),
    preferences: {
      introSeen: p.introSeen === true,
      muted: p.muted === true,
      reducedMotion: p.reducedMotion === true,
      volume:
        Number.isFinite(p.volume) && p.volume >= 0 && p.volume <= 1
          ? p.volume
          : 0.8,
      sort: sorts.includes(p.sort) ? p.sort : "curated",
    },
  }
}
export function transition(prev: Envelope, c: Command) {
  const next = structuredClone(prev)
  if (c.kind === "preferences") {
    Object.assign(next.preferences, c.value)
  } else {
    const id = c.id
    if (
      c.kind === "saved" ? !events.some((x) => x.id === id) : !validRecord(id)
    )
      return prev
    switch (c.kind) {
      case "saved":
      case "wantlist":
        next[c.kind] = prev[c.kind].includes(id)
          ? prev[c.kind].filter((x) => x !== id)
          : [...prev[c.kind], id]
        break
      case "owned":
        if (!next.owned.includes(id)) next.owned.push(id)
        next.wantlist = prev.wantlist.filter((x) => x !== id)
        break
      case "removeOwned":
        next.owned = prev.owned.filter((x) => x !== id)
        break
      default: {
        if (!purchasable(id)) return prev
        const line = next.cart.find((x) => x.recordId === id)
        if (c.kind === "remove")
          next.cart = next.cart.filter((x) => x.recordId !== id)
        else if (c.kind === "quantity") {
          if (!line || !validQty(c.value)) return prev
          line.quantity = c.value
        } else if (line) {
          if (line.quantity >= 9) return prev
          line.quantity++
        }
        else next.cart.push({ recordId: id, quantity: 1 })
        if (JSON.stringify(next.cart) !== JSON.stringify(prev.cart))
          next.cartRevision++
      }
    }
  }
  return next
}

let data = fresh(),
  raw: string | null = null,
  issue = "",
  locked = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((f) => f())
function load() {
  try {
    raw = localStorage.getItem(key)
    const saved = raw === null ? null : JSON.parse(raw)
    data = raw === null ? fresh() : normalize(saved)
    locked = false
    issue =
      raw !== null && !matchesSaved(saved, data)
        ? "Saved data was updated or repaired. Check your lists."
        : ""
  } catch {
    locked = true
    issue =
      "Saved data is unreadable or newer. Retry or reset in Profile. Changes are temporary."
  }
  emit()
}
load()
window.addEventListener("storage", (event) => {
  if (event.key === key || event.key === null) load()
})
function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}
export const useProfile = () => useSyncExternalStore(subscribe, () => data)
export const useIssue = () => useSyncExternalStore(subscribe, () => issue)
export const retry = load
export const current = () => data
function commit(next: Envelope, checkout = false, reset = false) {
  if (next === data) return false
  next.revision = data.revision + 1
  const encoded = JSON.stringify(decode(JSON.stringify(next)))
  try {
    if (locked && !reset) throw Error()
    if (localStorage.getItem(key) !== raw) {
      load()
      issue = "Another tab changed your data. Review and try again."
      emit()
      return false
    }
    localStorage.setItem(key, encoded)
    raw = encoded
    issue = ""
    locked = false
  } catch {
    issue =
      checkout || reset
        ? "Could not save. Nothing was confirmed. Check browser storage and retry."
        : "Changes are only in this tab. Retry loads the last saved data."
    if (!checkout && !reset) data = next
    emit()
    return false
  }
  data = next
  emit()
  return true
}
// Web Locks serialize participating tabs. Keep the raw compare in commit
// for other writers and browsers without locks. The SSR test harness has no navigator.
// A readwrite transaction on the same object store serializes cooperating
// tabs. The synchronous profile change runs inside its active request callback.
// Profile bytes stay in localStorage, outside IndexedDB rollback semantics.
function coordinatedFallback(apply: () => boolean, unavailable: () => boolean) {
  return new Promise<boolean>((resolve) => {
    let started = false
    const fail = () => {
      if (started) return
      started = true
      resolve(unavailable())
    }
    try {
      const open = indexedDB.open(key + ":coordination", 1)
      open.onupgradeneeded = () => open.result.createObjectStore("writers")
      open.onblocked = open.onerror = fail
      open.onsuccess = () => {
        const db = open.result
        try {
          if (started) return
          const tx = db.transaction("writers", "readwrite")
          tx.onabort = fail
          const request = tx.objectStore("writers").get(key)
          request.onsuccess = () => {
            if (started) return
            started = true
            try { resolve(apply()) } catch { resolve(unavailable()) }
          }
        } catch {
          fail()
        } finally {
          db.close()
        }
      }
    } catch {
      fail()
    }
  })
}

function serialize(action: () => boolean, edit?: Command) {
  if (!window.navigator) return action()
  const apply = () => {
    try {
      if (localStorage.getItem(key) !== raw) load()
    } catch {
      // commit will surface storage denial and keep ordinary changes in memory.
    }
    return action()
  }
  const unavailable = () => {
    if (edit) data = transition(data, edit)
    issue = edit
      ? "Changes are temporary in this tab. Browser coordination unavailable. Reload saved data to recover."
      : "Cannot safely save across tabs. Checkout and reset are unavailable."
    emit()
    return false
  }
  const locks = window.navigator.locks
  if (!locks) return coordinatedFallback(apply, unavailable)
  return locks.request(key, apply).catch(unavailable)
}

function conflict() {
  issue = "Another tab changed this item. Review and try again."
  emit()
  return false
}

export function send(c: Command) {
  const expected = data
  return serialize(() => {
    if (expected.epoch !== data.epoch) return conflict()
    // Never replay a stale toggle against a different membership or overwrite
    // a changed quantity. Independent operations can use the latest envelope.
    if (c.kind === "saved" || c.kind === "wantlist") {
      if (expected[c.kind].includes(c.id) !== data[c.kind].includes(c.id)) return conflict()
      if (c.kind === "wantlist" && expected.owned.includes(c.id) !== data.owned.includes(c.id)) return conflict()
    }
    if (c.kind === "quantity" || c.kind === "remove") {
      const qty = (v: Envelope) => v.cart.find(x => x.recordId === c.id)?.quantity
      if (qty(expected) !== qty(data)) return conflict()
    }
    return commit(transition(data, c))
  }, c)
}
export function reset() {
  const expected = raw
  return serialize(() => expected === raw ? resetNow() : conflict())
}
function resetNow() {
  if (!commit({ ...fresh(), epoch: crypto.randomUUID() }, false, true))
    return false
  try {
    sessionStorage.removeItem(receiptKey)
  } catch {
    issue = "Reset complete. Old receipt inaccessible."
    emit()
  }
  return true
}
export function cartSummary<T extends { id: string; priceMinor: number }>(
  items: CartItem[], catalogue: readonly T[],
) {
  const lines = items.map(item => {
    const record = catalogue.find(r => r.id === item.recordId)
    if (!record || !validQty(item.quantity)) throw Error("Invalid cart")
    return { item, record }
  })
  const subtotal = lines.reduce((sum, { item, record }) =>
    sum + item.quantity * record.priceMinor, 0)
  return { lines, subtotal }
}

// Re-resolve at commit and receipt read against the canonical catalogue.
export function subtotal(lines: CartItem[]) {
  return cartSummary(lines, records).subtotal
}
export function review() {
  return {
    id: crypto.randomUUID(),
    epoch: data.epoch,
    cartRevision: data.cartRevision,
    lines: structuredClone(data.cart),
    minor: subtotal(data.cart),
  }
}
export type DemoOrder = ReturnType<typeof review>
let busy = false
export function confirmOrder(order: DemoOrder) {
  return serialize(() => confirmNow(order))
}
function confirmNow(order: DemoOrder) {
  if (
    busy ||
    !order.lines.length ||
    order.epoch !== data.epoch ||
    order.cartRevision !== data.cartRevision ||
    JSON.stringify(order.lines) !== JSON.stringify(data.cart) ||
    order.minor !== subtotal(data.cart)
  )
    return false
  busy = true
  try {
    // Stage receipt first. A matching durable marker is required to display it.
    const old = sessionStorage.getItem(receiptKey)
    sessionStorage.setItem(receiptKey, JSON.stringify(order))
    if (
      commit(
        {
          ...data,
          cart: [],
          cartRevision: data.cartRevision + 1,
          lastReview: order.id,
        },
        true,
      )
    )
      return true
    if (old) sessionStorage.setItem(receiptKey, old)
    else sessionStorage.removeItem(receiptKey)
  } catch {
    issue = "Receipt could not be saved. Review your cart and retry."
    emit()
  } finally {
    busy = false
  }
  return false
}
export function receipt(id: string): DemoOrder | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(receiptKey) ?? "null")
    if (
      r?.id === id &&
      data.lastReview === id &&
      r.epoch === data.epoch &&
      r.lines?.length &&
      JSON.stringify(cartLines(r.lines)) === JSON.stringify(r.lines) &&
      subtotal(r.lines) === r.minor
    )
      return r
  } catch {
    /* Missing, corrupt or unavailable session. */
  }
  return null
}

import { cartFlight } from "./components/RecordMotion"
import { BrowserRouter, Link, useNavigate, useLocation } from "react-router"
import { useRoute, paths } from "./navigation"
import { records, events, library, byId, money } from "./data/catalogue"
import {
  send,
  reset,
  retry,
  useIssue,
  useProfile,
  receipt,
  review,
  confirmOrder,
} from "./data/store"
import * as audio from "./data/audio"
import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react"
import { motion, AnimatePresence, MotionConfig } from "motion/react"
import { CursorFollower } from "./components/CursorFollower"
import { BackgroundAtmosphere } from "./components/BackgroundAtmosphere"
import { AppShell } from "./components/AppShell"
import { Onboarding } from "./components/Onboarding"
import { HomeScreenDesktop } from "./components/HomeScreenDesktop"
const RecordDetailScreen = lazy(() => import("./components/RecordDetailScreen").then(m => ({default: m.RecordDetailScreen})))
const CollectionScreen = lazy(() => import("./components/CollectionScreen").then(m => ({default: m.CollectionScreen})))
const EventsScreenDesktop = lazy(() => import("./components/EventsScreenDesktop").then(m => ({default: m.EventsScreenDesktop})))
const MoodBoardScreen = lazy(() => import("./components/MoodBoardScreen").then(m => ({default: m.MoodBoardScreen})))
const ProfileScreenDesktop = lazy(() => import("./components/ProfileScreenDesktop").then(m => ({default: m.ProfileScreenDesktop})))
import { PersistentMiniPlayer } from "./components/PersistentMiniPlayer"
import { ExpandedPlayer } from "./components/ExpandedPlayer"
import { DemoCartDrawer } from "./components/DemoCartDrawer"
// These routes share one chunk. The quick drawer and transport remain eager.
const loadCommerce = () => import("./components/DemoCartScreens")
const DemoCartPage = lazy(() => loadCommerce().then(m => ({ default: m.DemoCartPage })))
const DemoConfirmationPage = lazy(() => loadCommerce().then(m => ({ default: m.DemoConfirmationPage })))
const SimulatedCheckoutPage = lazy(() => loadCommerce().then(m => ({ default: m.SimulatedCheckoutPage })))

class ScreenBoundary extends Component<{children: ReactNode; path: string}> {
  state = {failed: false}
  componentDidUpdate(previous: {path: string}) {
    if (this.state.failed && previous.path !== this.props.path) this.setState({failed: false})
  }
  static getDerivedStateFromError() { return {failed: true} }
  render() {
    if (!this.state.failed) return this.props.children
    return <section data-route-path={this.props.path} role="alert" className="space-y-4">
      <h1>Screen unavailable</h1>
      <p>Check your connection and reload this page.</p>
      <button className="min-h-11 text-[#00D4FF]" onClick={() => location.reload()}>Reload screen</button>
      <Link className="ml-4 text-[#00D4FF]" to="/">Discover</Link>
    </section>
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <Application />
    </BrowserRouter>
  )
}

function Checkout() {
  const [draft, setDraft] = useState(review)
  const state = useProfile()
  const navigate = useNavigate()
  if (!state.cart.length)
    return <Link to="/cart">Empty cart · Return to cart</Link>
  if (draft.cartRevision !== state.cartRevision || draft.epoch !== state.epoch)
    return (
      <button className="min-h-11" onClick={() => setDraft(review())}>
        Cart changed · Review updated cart
      </button>
    )
  return (
    <SimulatedCheckoutPage
      records={records}
      items={draft.lines}
      onCancel={() => navigate("/cart")}
      onPlaceDemoOrder={async () => {
        if (await confirmOrder(draft))
          navigate("/checkout/confirmation/" + draft.id, { replace: true })
      }}
    />
  )
}

function Confirmation({ id }: { id: string }) {
  const navigate = useNavigate()
  const order = receipt(id)
  if (!order)
    return <Link to="/cart">Receipt unavailable · Return to cart</Link>
  return (
    <DemoConfirmationPage onReturnDiscover={() => navigate("/")}>
      <section aria-label="Receipt details" className="border-y border-white/20 py-4 space-y-3">
        <h2 className="font-heading font-semibold text-[#F5F5F5]">Demo items</h2>
        <ul className="space-y-3">
          {order.lines.map(({recordId, quantity}) => {
            const item = byId(recordId)!
            return <li key={recordId} className="flex justify-between gap-3 text-sm text-[#D1D5DB]">
              <span>{item.title} × {quantity}</span>
              <span className="font-mono-meta">{money(item.priceMinor * quantity)}</span>
            </li>
          })}
        </ul>
        <p className="flex justify-between gap-2 font-semibold">Demo subtotal
          <span className="font-mono-meta text-[#00D4FF]">{money(order.minor)}</span>
        </p>
        <p className="text-sm text-[#9CA3AF]">Simulation only · Receipt available for this session.</p>
      </section>
    </DemoConfirmationPage>
  )
}

function Player({ expand }: { expand: () => void }) {
  const snapshot = audio.usePlayback()
  const navigate = useNavigate()
  return (
    <PersistentMiniPlayer
      snapshot={snapshot}
      onExpand={expand}
      onOpenRelease={(id) => navigate("/records/" + id)}
      {...controls}
    />
  )
}
const controls = {
  onTogglePlayPause: audio.toggle,
  onPrevious: () => audio.adjacent(-1),
  onNext: () => audio.adjacent(1),
  onToggleMute: audio.mute,
}

function Overlay({ close, stop }: { close: () => void; stop: () => void }) {
  const snapshot = audio.usePlayback()
  const navigate = useNavigate()
  return (
    <ExpandedPlayer
      open
      snapshot={snapshot}
      {...controls}
      onMinimize={close}
      onStopAndClose={stop}
      onOpenRelease={(id) => navigate("/records/" + id)}
    />
  )
}

function Application() {
  const profile = useProfile()
  const {
    wantlist: wantlistIds,
    owned: ownedIds,
    saved: savedEventIds,
    cart: cartItems,
    preferences,
  } = profile
  const [replay, setReplay] = useState(false)
  const showOnboarding = !preferences.introSeen || replay
  const { screen: currentScreen, id, transitionKey } = useRoute(showOnboarding)
  const navigate = useNavigate()
  const location = useLocation()
  const setCurrentScreen = (screen: keyof typeof paths) =>
    navigate(paths[screen])
  const selectedRecord = currentScreen === "detail" ? (byId(id) ?? null) : null
  const selectedEventId = currentScreen === "event-detail" ? id : null
  const issue = useIssue()
  const playing = audio.usePlaying()
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false)
  const [playerExpanded, setPlayerExpanded] = useState(false)
  const [miniPlayerOpen, setMiniPlayerOpen] = useState(true)
  const [system, setSystem] = useState(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  const reducedMotion = preferences.reducedMotion || system
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setSystem(mq.matches)
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle(
      "nv-reduced-motion",
      reducedMotion,
    )
  }, [reducedMotion])
  useEffect(() => {
    const sync = () => document.documentElement.classList.toggle("nv-hidden", document.hidden)
    sync()
    document.addEventListener("visibilitychange",sync)
    return () => document.removeEventListener("visibilitychange",sync)
  }, [])
  useEffect(() => {
    audio.applyVolume()
  }, [preferences.volume, preferences.muted])
  useEffect(() => {
    audio.stop()
    setMiniPlayerOpen(true)
    setPlayerExpanded(false)
    setCartDrawerOpen(false)
  }, [profile.epoch])
  useEffect(() => {
    setPlayerExpanded(false)
    setCartDrawerOpen(false)
  }, [location.pathname])
  useEffect(() => {
    if (playing) setMiniPlayerOpen(true)
  }, [playing])
  const handleOpenRecord = (id: string) => navigate("/records/" + id)
  const handleToggleWantlist = (id: string) => send({ kind: "wantlist", id })
  const handleMarkOwned = (id: string) => send({ kind: "owned", id })
  const handleRemoveOwned = (id: string) => send({ kind: "removeOwned", id })
  const handleToggleSaveEvent = (id: string) => send({ kind: "saved", id })
  const handleAddToCart = async (id: string, source?: HTMLElement) => {
    if (await send({ kind: "add", id })) await cartFlight(source)
  }
  const handleUpdateCartQty = (id: string, delta: number) =>
    send({
      kind: "quantity",
      id,
      value: (cartItems.find((x) => x.recordId === id)?.quantity ?? 0) + delta,
    })
  const handleRemoveCartItem = (id: string) => send({ kind: "remove", id })
  const cartCount = cartItems.reduce((n, x) => n + x.quantity, 0)
  const back = (fallback: string) =>
    location.state?.inside ? navigate(-1) : navigate(fallback)
  if (showOnboarding) {
    return (
      <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
        <div className="dark min-h-[100dvh] bg-[#0A0A0A] text-[#F5F5F5]">
          <CursorFollower reducedMotion={reducedMotion} />
          <Onboarding
            reducedMotion={reducedMotion}
            onComplete={() => {
              send({ kind: "preferences", value: { introSeen: true } })
              setReplay(false)
            }}
          />
        </div>
      </MotionConfig>
    )
  }

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <div className="dark min-h-[100dvh] bg-[#0A0A0A] text-[#F5F5F5]">
        <CursorFollower reducedMotion={reducedMotion} />
        <BackgroundAtmosphere reducedMotion={reducedMotion} />

        <AppShell
          currentScreen={currentScreen}
          onNavigate={setCurrentScreen}
          wantlistCount={wantlistIds.length}
          ownedCount={ownedIds.length}
          savedEventsCount={savedEventIds.length}
          cartCount={cartCount}
          onOpenCartDrawer={() => setCartDrawerOpen(true)}
          miniPlayerVisible={miniPlayerOpen}
          miniPlayer={
            miniPlayerOpen ? (
              <Player expand={() => setPlayerExpanded(true)} />
            ) : null
          }
        >
          {issue && (
            <div className="mb-4 text-amber-300" role="alert">
              {issue} <button onClick={retry}>Reload saved data</button>
            </div>
          )}
          {currentScreen === "not-found" && (
            <>
              <h1 data-route-path={location.pathname}>Page not found</h1>
              <Link to="/">Discover</Link>
            </>
          )}
          <ScreenBoundary path={location.pathname}>
          <Suspense fallback={<div data-route-loading className="min-h-[60vh]" role="status">Loading screen…</div>}>
          <AnimatePresence key={transitionKey} mode="wait">
            {currentScreen === "home" && (
              <motion.div
                data-route-path={location.pathname}
                key="home"
                initial={reducedMotion ? false : { y: 8 }}
                animate={{ y: 0 }}
                exit={reducedMotion ? undefined : { y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <HomeScreenDesktop
                  records={records}
                  events={events}
                  wantlistIds={wantlistIds}
                  ownedIds={ownedIds}
                  activePlayingRecordId={playing}
                  reducedMotion={reducedMotion}
                  onRecordClick={handleOpenRecord}
                  onToggleWantlist={handleToggleWantlist}
                  onAddToCart={handleAddToCart}
                  onNavigateEvents={() => setCurrentScreen("events")}
                />
              </motion.div>
            )}

            {currentScreen === "detail" && (
              <motion.div
                data-route-path={location.pathname}
                key={`detail-${id}`}
                initial={reducedMotion ? false : { scale: 0.98 }}
                animate={{ scale: 1 }}
                exit={reducedMotion ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.18 }}
              >
                {/* Keep the transition mounted if Back interrupts the detail chunk. */}
                <Suspense fallback={<div role="status" className="min-h-[60vh]">Loading screen…</div>}>
                  <RecordDetailScreen
                    record={selectedRecord}
                    isInWantlist={
                      selectedRecord
                        ? wantlistIds.includes(selectedRecord.id)
                        : false
                    }
                    isOwned={
                      selectedRecord
                        ? ownedIds.includes(selectedRecord.id)
                        : false
                    }
                    reducedMotion={reducedMotion}
                    onBack={() => back("/")}
                    onToggleWantlist={handleToggleWantlist}
                    onMarkOwned={handleMarkOwned}
                    onAddToCart={handleAddToCart}
                  />
                </Suspense>
              </motion.div>
            )}

            {currentScreen === "collection" && (
              <motion.div
                data-route-path={location.pathname}
                key="collection"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <CollectionScreen
                  records={library}
                  wantlistIds={wantlistIds}
                  ownedIds={ownedIds}
                  onOpenRecord={handleOpenRecord}
                  onMarkOwned={handleMarkOwned}
                  onRemoveWantlist={handleToggleWantlist}
                  onRemoveOwned={handleRemoveOwned}
                  onBrowseDiscover={() => setCurrentScreen("home")}
                />
              </motion.div>
            )}

            {(currentScreen === "events" ||
              currentScreen === "event-detail") && (
              <motion.div
                data-route-path={location.pathname}
                key={selectedEventId ?? "events"}
                initial={reducedMotion ? false : { y: 8 }}
                animate={{ y: 0 }}
                exit={reducedMotion ? undefined : { y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <EventsScreenDesktop
                  events={events}
                  savedEventIds={savedEventIds}
                  selectedEventId={selectedEventId}
                  reducedMotion={reducedMotion}
                  onToggleSaveEvent={handleToggleSaveEvent}
                  onSelectEvent={(id) =>
                    id ? navigate("/events/" + id) : back("/events")
                  }
                />
              </motion.div>
            )}

            {currentScreen === "moodboard" && (
              <motion.div
                data-route-path={location.pathname}
                key="moodboard"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <MoodBoardScreen />
              </motion.div>
            )}

            {currentScreen === "profile" && (
              <motion.div
                data-route-path={location.pathname}
                key="profile"
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <ProfileScreenDesktop
                  wantlistCount={wantlistIds.length}
                  ownedCount={ownedIds.length}
                  savedEventsCount={savedEventIds.length}
                  reducedMotion={reducedMotion}
                  onToggleReducedMotion={(v) =>
                    send({ kind: "preferences", value: { reducedMotion: v } })
                  }
                  onReplayOnboarding={() => setReplay(true)}
                  onResetSessionData={reset}
                />
              </motion.div>
            )}

            {currentScreen === "cart" && (
              <motion.div
                data-route-path={location.pathname}
                key="cart"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <DemoCartPage
                  items={cartItems}
                  records={records}
                  onUpdateQty={handleUpdateCartQty}
                  onRemoveItem={handleRemoveCartItem}
                  onProceedCheckout={() => setCurrentScreen("checkout")}
                  onBrowseDiscover={() => setCurrentScreen("home")}
                />
              </motion.div>
            )}

            {currentScreen === "checkout" && (
              <motion.div
                data-route-path={location.pathname}
                key="checkout"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Checkout />
              </motion.div>
            )}

            {currentScreen === "confirmation" && (
              <motion.div
                data-route-path={location.pathname}
                key="confirmation"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Confirmation id={id} />
              </motion.div>
            )}
          </AnimatePresence>
          </Suspense>
          </ScreenBoundary>
        </AppShell>

        <DemoCartDrawer
          open={cartDrawerOpen}
          items={cartItems}
          records={records}
          onClose={() => setCartDrawerOpen(false)}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onOpenCartPage={() => setCurrentScreen("cart")}
        />

        {playerExpanded && (
          <Overlay
            close={() => setPlayerExpanded(false)}
            stop={() => {
              audio.stop()
              setMiniPlayerOpen(false)
              setPlayerExpanded(false)
            }}
          />
        )}
      </div>
    </MotionConfig>
  )
}

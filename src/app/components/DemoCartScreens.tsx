import {cartSummary} from '../data/store'
import {money} from '../data/catalogue'
import { ShoppingBag, Minus, Plus, Trash2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { UiCartItem, UiVinylRecord } from '../types/ui';
import { PlaceholderSleeve } from './OpenSleeve';

interface DemoCartPageProps {
  items: UiCartItem[];
  records: UiVinylRecord[];
  onUpdateQty: (recordId: string, delta: number) => void;
  onRemoveItem: (recordId: string) => void;
  onProceedCheckout: () => void;
  onBrowseDiscover: () => void;
}

export function DemoCartPage({
  items,
  records,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
  onBrowseDiscover,
}: DemoCartPageProps) {
  const { lines, subtotal } = cartSummary(items, records)

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="font-mono-meta text-[11px] tracking-wider text-[#00D4FF] uppercase">
          SIMULATION ONLY · NO REAL PAYMENT OR DELIVERY
        </p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#F5F5F5] mt-1">
          Demo Cart
        </h1>
      </div>

      {lines.length === 0 ? (
        <div className="bg-[#121316] border border-white/12 rounded-lg p-8 text-center space-y-3">
          <ShoppingBag className="w-11 h-11 text-[#00D4FF] mx-auto" aria-hidden="true" />
          <h2 className="font-heading text-lg font-semibold text-[#F5F5F5]">
            Your Demo Cart is empty
          </h2>
          <p className="text-sm text-[#9CA3AF]">
            Add pressings from Discover or Record Detail to preview the simulated cart.
          </p>
          <button
            type="button"
            onClick={onBrowseDiscover}
            className="min-h-[44px] px-4 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm"
          >
            Browse Discover
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          <div className="space-y-3">
            {lines.map(({ item, record }) => (
              <div
                key={record.id}
                className="bg-[#121316] border border-white/12 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="w-16 h-16 rounded overflow-hidden border border-white/10 shrink-0">
                  <PlaceholderSleeve size={160} variant={record.sleeveVariant} title={record.title} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-mono-meta text-[10px] text-[#9CA3AF]">
                    {record.catalogueNumber} · {record.format}
                  </div>
                  <h2 className="font-heading font-semibold text-base text-[#F5F5F5] truncate">
                    {record.title}
                  </h2>
                  <p className="text-xs text-[#D1D5DB]">{record.artist}</p>
                  <p className="font-mono-meta text-xs text-[#00D4FF] mt-1">
                    Demo price {record.demoPriceFormatted}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(record.id, -1)}
                    disabled={item.quantity <= 1}
                    aria-label={`Decrease quantity for ${record.title}`}
                    className="min-w-[40px] min-h-[40px] rounded border border-white/15 flex items-center justify-center text-[#D1D5DB] disabled:opacity-35"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono-meta text-sm w-6 text-center">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(record.id, 1)}
                    disabled={item.quantity >= 9}
                    aria-label={`Increase quantity for ${record.title} (max 9)`}
                    className="min-w-[40px] min-h-[40px] rounded border border-white/15 flex items-center justify-center text-[#D1D5DB] disabled:opacity-35"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(record.id)}
                    aria-label={`Remove ${record.title}`}
                    className="min-w-[40px] min-h-[40px] rounded border border-white/15 flex items-center justify-center text-[#9CA3AF] hover:text-[#F87171]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#121316] border border-white/12 rounded-lg p-5 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-[#F5F5F5]">
              Demo Summary
            </h2>
            <div className="flex justify-between text-sm">
              <span className="text-[#D1D5DB]">Demo Subtotal</span>
              <span className="font-mono-meta text-lg font-bold text-[#00D4FF]">
                {money(subtotal)}
              </span>
            </div>
            <p className="font-mono-meta text-[11px] text-[#9CA3AF]">
              Simulation only · no payment, shipping, or ownership change.
            </p>
            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full min-h-[44px] rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm hover:bg-[#33DDFF]"
            >
              Review Simulated Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

interface SimulatedCheckoutPageProps {
  items: UiCartItem[];
  records: UiVinylRecord[];
  onCancel: () => void;
  onPlaceDemoOrder: () => void;
}

export function SimulatedCheckoutPage({
  items,
  records,
  onCancel,
  onPlaceDemoOrder,
}: SimulatedCheckoutPageProps) {
  const { lines, subtotal } = cartSummary(items, records)

  return (
    <div className="space-y-6 max-w-2xl">
      <button
        type="button"
        onClick={onCancel}
        className="min-h-[44px] px-3.5 rounded-md border border-white/15 bg-[#121316] text-xs font-mono-meta text-[#D1D5DB] inline-flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Return to Demo Cart</span>
      </button>

      <div className="bg-[#121316] border border-white/12 rounded-lg p-6 space-y-5">
        <div className="rounded-md bg-[#00D4FF]/10 border border-[#00D4FF]/30 px-3 py-2 font-mono-meta text-xs text-[#00D4FF]">
          SIMULATION ONLY · NO REAL PAYMENT OR DELIVERY
        </div>
        <h1 className="font-heading text-2xl font-bold text-[#F5F5F5]">
          Simulated Checkout Review
        </h1>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {lines.map(({ item, record }) => (
            <div key={record.id} className="py-3 flex justify-between text-sm">
              <span className="text-[#F5F5F5]">
                {record.title} × {item.quantity}
              </span>
              <span className="font-mono-meta text-[#00D4FF]">
                Demo {money(record.priceMinor * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-baseline">
          <span className="text-sm text-[#D1D5DB]">Demo Subtotal</span>
          <span className="font-mono-meta text-xl font-bold text-[#00D4FF]">
            {money(subtotal)}
          </span>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={onPlaceDemoOrder}
            disabled={lines.length === 0}
            className="min-h-[44px] px-5 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm disabled:opacity-40"
          >
            Place demo order
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-md border border-white/20 text-sm text-[#F5F5F5]"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export function DemoConfirmationPage({
  children,
  onReturnDiscover,
}: {
  children: React.ReactNode;
  onReturnDiscover: () => void;
}) {
  return (
    <div className="bg-[#121316] border border-[#22C55E]/40 rounded-lg p-4 sm:p-8 max-w-xl space-y-4">
      <div className="flex items-center gap-2.5 text-[#22C55E]">
        <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
        <span className="font-mono-meta text-xs uppercase">Simulation Receipt</span>
      </div>
      <h1 className="font-heading text-2xl font-bold text-[#F5F5F5]">
        Demo order confirmed · no charge, nothing will ship
      </h1>
      <p className="text-sm text-[#D1D5DB]">
        This simulated confirmation does not charge any payment method, reserve inventory, or
        automatically add records to your Owned Crate.
      </p>
      {children}
      <button
        type="button"
        onClick={onReturnDiscover}
        className="min-h-[44px] px-5 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm"
      >
        Return to Discover
      </button>
    </div>
  );
}

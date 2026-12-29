import {useDialog} from '../navigation'
import {cartSummary} from '../data/store'
import {money} from '../data/catalogue'
import { useEffect, useRef } from 'react';
import { X, ShoppingBag, Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { UiCartItem, UiVinylRecord } from '../types/ui';
import { PlaceholderSleeve } from './OpenSleeve';

interface DemoCartDrawerProps {
  open: boolean;
  items: UiCartItem[];
  records: UiVinylRecord[];
  onClose: () => void;
  onUpdateQty: (recordId: string, delta: number) => void;
  onRemoveItem: (recordId: string) => void;
  onOpenCartPage: () => void;
}

export function DemoCartDrawer({
  open,
  items,
  records,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOpenCartPage,
}: DemoCartDrawerProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useDialog(open,onClose)
  if (!open) return null;

  const { lines, subtotal } = cartSummary(items, records)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Demo Cart quick drawer"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div className="fixed inset-0 bg-black/70" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-[#121316] border-l border-white/15 h-full flex flex-col justify-between p-5">
        <div className="space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#00D4FF]" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold text-[#F5F5F5]">
                Demo Cart
              </h2>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close Demo Cart drawer"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md border border-white/15 text-[#D1D5DB] hover:text-[#F5F5F5]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-md bg-[#00D4FF]/10 border border-[#00D4FF]/30 px-3 py-2 font-mono-meta text-[11px] text-[#00D4FF]">
            SIMULATION ONLY · NO REAL PAYMENT OR DELIVERY
          </div>

          {lines.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm text-[#D1D5DB]">Your Demo Cart is empty.</p>
              <p className="text-xs text-[#9CA3AF]">Add a pressing from Discover or Detail.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {lines.map(({ item, record }) => (
                <div
                  key={record.id}
                  className="bg-[#1A1C21] border border-white/10 rounded-lg p-3 flex gap-3 items-center"
                >
                  <div className="w-14 h-14 rounded overflow-hidden border border-white/10 shrink-0">
                    <PlaceholderSleeve size={160} variant={record.sleeveVariant} title={record.title} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-[#F5F5F5] truncate">
                      {record.title}
                    </div>
                    <div className="font-mono-meta text-xs text-[#00D4FF]">
                      Demo {record.demoPriceFormatted}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(record.id, -1)}
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease quantity for ${record.title}`}
                        className="w-11 h-11 rounded border border-white/15 flex items-center justify-center text-[#D1D5DB] disabled:opacity-35"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono-meta text-xs w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(record.id, 1)}
                        disabled={item.quantity >= 9}
                        aria-label={`Increase quantity for ${record.title} (max 9)`}
                        className="w-11 h-11 rounded border border-white/15 flex items-center justify-center text-[#D1D5DB] disabled:opacity-35"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(record.id)}
                        aria-label={`Remove ${record.title} from Demo Cart`}
                        className="ml-auto w-11 h-11 rounded border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-[#F87171]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-white/10 space-y-3">
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-[#D1D5DB]">Demo Subtotal</span>
            <span className="font-mono-meta text-lg font-bold text-[#00D4FF]">
              {money(subtotal)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCartPage();
            }}
            className="w-full min-h-[44px] rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#33DDFF]"
          >
            <span>Open Demo Cart Page</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

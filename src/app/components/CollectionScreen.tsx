import {Link} from 'react-router'
import {useChoice} from '../navigation'
import { Disc3, Heart, Check, Trash2, ArrowRight } from 'lucide-react';
import { CollectionTab, UiVinylRecord } from '../types/ui';
import { PlaceholderSleeve } from './OpenSleeve';

interface CollectionScreenProps {
  records: UiVinylRecord[];
  wantlistIds: string[];
  ownedIds: string[];
  onOpenRecord: (recordId: string) => void;
  onMarkOwned: (recordId: string) => void;
  onRemoveWantlist: (recordId: string) => void;
  onRemoveOwned: (recordId: string) => void;
  onBrowseDiscover: () => void;
}

export function CollectionScreen({
  records,
  wantlistIds,
  ownedIds,
  onOpenRecord,
  onMarkOwned,
  onRemoveWantlist,
  onRemoveOwned,
  onBrowseDiscover,
}: CollectionScreenProps) {
  const [activeTab, setActiveTab] = useChoice<CollectionTab>('tab',['wantlist','owned'],'wantlist');

  const wantlistRecords = records.filter((r) => wantlistIds.includes(r.id));
  const ownedRecords = records.filter((r) => ownedIds.includes(r.id));
  const shown = activeTab === 'wantlist' ? wantlistRecords : ownedRecords;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-meta text-[11px] tracking-wider text-[#00D4FF] uppercase">
            Personal Record Crate · Saved on this device
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F5F5] mt-1">
            Collection
          </h1>
        </div>

        <div role="tablist" aria-label="Collection lists" className="grid grid-cols-2 sm:flex gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'wantlist'}
            onClick={() => setActiveTab('wantlist')}
            className={`min-h-[44px] px-4 rounded-md border text-xs font-mono-meta transition-colors ${
              activeTab === 'wantlist'
                ? 'bg-[#00D4FF] text-[#0A0A0A] border-[#00D4FF] font-semibold'
                : 'bg-[#121316] text-[#D1D5DB] border-white/15 hover:border-white/35'
            }`}
          >
            Wantlist ({wantlistRecords.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'owned'}
            onClick={() => setActiveTab('owned')}
            className={`min-h-[44px] px-4 rounded-md border text-xs font-mono-meta transition-colors ${
              activeTab === 'owned'
                ? 'bg-[#00D4FF] text-[#0A0A0A] border-[#00D4FF] font-semibold'
                : 'bg-[#121316] text-[#D1D5DB] border-white/15 hover:border-white/35'
            }`}
          >
            Owned Crate ({ownedRecords.length})
          </button>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="bg-[#121316] border border-white/12 rounded-lg p-8 text-center space-y-3">
          {activeTab === 'wantlist' ? (
            <Heart className="w-8 h-8 text-[#FF00FF] mx-auto" aria-hidden="true" />
          ) : (
            <Disc3 className="w-8 h-8 text-[#22C55E] mx-auto" aria-hidden="true" />
          )}
          <h2 className="font-heading text-lg font-semibold text-[#F5F5F5]">
            {activeTab === 'wantlist' ? 'Your Wantlist is empty' : 'Your Owned Crate is empty'}
          </h2>
          <p className="text-sm text-[#9CA3AF] max-w-md mx-auto">
            {activeTab === 'wantlist'
              ? 'Save pressings from Discover to keep track of records you want.'
              : 'Mark records as owned from Discover or your Wantlist. Marking a record as owned removes it from Wantlist.'}
          </p>
          <button
            type="button"
            onClick={onBrowseDiscover}
            className="min-h-[44px] px-4 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#33DDFF]"
          >
            <span>Browse Discover</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {shown.map((record) => (
            <article data-record={record.id}
              key={record.id}
              className="bg-[#121316] border border-white/12 rounded-lg overflow-hidden flex flex-col"
            >
              <Link
                
                state={{inside:true}} to={"/records/"+record.id}
                className="text-left w-full"
              >
                <div data-cover className="aspect-square border-b border-white/10 overflow-hidden">
                  <PlaceholderSleeve variant={record.sleeveVariant} title={record.title} />
                </div>
                <div className="p-3.5 pb-2 space-y-1">
                  <div
                    className={`font-mono-meta text-[10px] ${
                      activeTab === 'wantlist' ? 'text-[#FF00FF]' : 'text-[#22C55E]'
                    }`}
                  >
                    {record.catalogueNumber} · {activeTab === 'wantlist' ? 'WANTLIST' : 'OWNED'}
                  </div>
                  <h3 className="font-heading font-semibold text-base text-[#F5F5F5] truncate">
                    {record.title}
                  </h3>
                  <p className="text-xs text-[#D1D5DB] truncate">{record.artist}</p>
                </div>
              </Link>

              <div className="p-3.5 pt-2 mt-auto border-t border-white/10 flex flex-wrap gap-2">
                {activeTab === 'wantlist' && (
                  <button
                    type="button"
                    onClick={() => onMarkOwned(record.id)}
                    className="flex-1 min-h-[40px] px-2.5 rounded-md border border-white/20 text-xs text-[#F5F5F5] hover:border-[#22C55E] hover:text-[#22C55E] inline-flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mark as Owned</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    activeTab === 'wantlist'
                      ? onRemoveWantlist(record.id)
                      : onRemoveOwned(record.id)
                  }
                  aria-label={`Remove ${record.title}`}
                  className="min-h-[40px] px-2.5 rounded-md border border-white/15 text-xs text-[#9CA3AF] hover:text-[#F87171] hover:border-[#F87171]/50 inline-flex items-center justify-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

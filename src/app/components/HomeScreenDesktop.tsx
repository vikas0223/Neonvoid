import {useSearchParams} from 'react-router'
import {sorts,useProfile} from '../data/store'
import { toggleRelease, startDemo, stop } from '../data/audio'
import { Link } from 'react-router'
import { useMemo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Search, X, LayoutGrid, List, ArrowRight, RotateCcw, Play, Square, Disc3 } from 'lucide-react';
import { motion } from 'motion/react';
import {
  DiscoverViewMode,
  SortOption,
  UiMusicEvent,
  UiVinylRecord,
} from '../types/ui';
import { PROTOTYPE_GENRES } from '../data/catalogue';
import { VinylCardDesktop } from './VinylCardDesktop';
import { PlaceholderSleeve } from './OpenSleeve';

interface HomeScreenDesktopProps {
  records: UiVinylRecord[];
  events: UiMusicEvent[];
  wantlistIds: string[];
  ownedIds: string[];
  activePlayingRecordId: string | null;
  reducedMotion?: boolean;
  onRecordClick: (recordId: string) => void;
  onToggleWantlist: (recordId: string) => void;
  onAddToCart: (recordId: string, source?: HTMLElement) => void;
  onNavigateEvents: () => void;
}

export function HomeScreenDesktop({
  records,
  events,
  wantlistIds,
  ownedIds,
  activePlayingRecordId,
  reducedMotion = false,
  onRecordClick,
  onToggleWantlist,
  onAddToCart,
  onNavigateEvents,
}: HomeScreenDesktopProps) {
  const [params,setParams]=useSearchParams()
  const defaultSort=useProfile().preferences.sort
  const urlQuery=(params.get('q')??'').slice(0,120)
  // Router renders can lag input events. Only adopt a location that is still current.
  const [searchQuery, setDraft] = useState(urlQuery)
  const composing = useRef(false)
  useLayoutEffect(() => {
    if (params.toString() !== new URLSearchParams(window.location.search).toString()) return
    composing.current = false
    setDraft(urlQuery)
  }, [params, urlQuery])
  const selectedGenre=PROTOTYPE_GENRES.find(g=>g.toLowerCase()===params.get('genre')?.toLowerCase())??'All'
  const sortBy=sorts.find(v=>v===params.get('sort'))??defaultSort
  const viewMode=params.get('view')==='archive'?'archive':'grid'
  function write(values:Record<string,string>,replace=false){
    const copy=new URLSearchParams(window.location.search)
    for(const [k,v] of Object.entries(values))v?copy.set(k,v):copy.delete(k)
    setParams(copy,{replace})
  }
  function setSearchQuery(value:string) {
    const q = value.slice(0,120)
    setDraft(q)
    const live = new URLSearchParams(window.location.search)
    if (!composing.current && q !== (live.get('q') ?? '')) write({q},live.has('q'))
  }
  const setSelectedGenre=(genre:string)=>write({genre:genre==='All'?'':genre.toLowerCase()})
  const setSortBy=(sort:SortOption)=>write({sort})
  const setViewMode=(view:DiscoverViewMode)=>write({view})
  useEffect(()=>{
    if (params.toString() !== new URLSearchParams(window.location.search).toString()) return
    if((params.has('genre')&&selectedGenre==='All')||(params.has('sort')&&sortBy!==params.get('sort'))||
       (params.has('view')&&viewMode!==params.get('view'))||urlQuery!==(params.get('q')??'')){
      write({q:urlQuery,genre:selectedGenre==='All'?'':selectedGenre.toLowerCase(),sort:sortBy,view:viewMode},true)
    }
  },[params])
  const genreCounts = useMemo(() => {
    const counts: Record<string, number> = { All: records.length };
    for (const g of PROTOTYPE_GENRES) {
      if (g !== 'All') {
        counts[g] = records.filter((r) => r.genre === g).length;
      }
    }
    return counts;
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = records.filter((r) => {
      const genreMatch = selectedGenre === 'All' || r.genre === selectedGenre;
      if (!genreMatch) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.artist.toLowerCase().includes(q) ||
        r.catalogueNumber.toLowerCase().includes(q) ||
        r.genre.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'newest') return [...list].sort((a,b)=>(b.releasedOn??'').localeCompare(a.releasedOn??''))
    if (sortBy === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'artist') {
      return [...list].sort((a, b) => a.artist.localeCompare(b.artist));
    }
    return list;
  }, [records, searchQuery, selectedGenre, sortBy]);

  const featuredRecord = records[1] ?? records[0];
  const nextEvent = events[0];

  const resetFilters = () => {
    composing.current = false
    setDraft('')
    write({q:'',genre:'',sort:'curated'});
  };

  return (
    <div className="space-y-3 sm:space-y-6">
      {/* Editorial Header & Search / Sort / View Controls */}
      <section aria-labelledby="discover-heading" className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="font-mono-meta text-[11px] tracking-wider text-[#00D4FF] uppercase">
              Kreuzberg Vinyl Archive · Demo Simulation
            </p>
              <h1
                id="discover-heading"
                className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F5F5] mt-1"
              >
              Discover Releases
            </h1>
          </div>

          {/* Search + Sort + Grid/Archive Toggle (Accessible at every width including 320px) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto lg:min-w-[520px]">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                maxLength={120}
                onCompositionStart={() => { composing.current = true }}
                onCompositionEnd={e => {
                  composing.current = false
                  setSearchQuery(e.currentTarget.value)
                }}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search releases by title, artist, or catalogue number"
                placeholder="Search title, artist, selection..."
                className="w-full min-h-[44px] pl-9 pr-9 rounded-md bg-[#121316] border border-white/15 text-sm text-[#F5F5F5] placeholder:text-[#9CA3AF] focus:border-[#00D4FF] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={e => { composing.current = false; setSearchQuery(''); e.currentTarget.parentElement?.querySelector('input')?.focus() }}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-[#9CA3AF] hover:text-[#F5F5F5]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor="discover-sort">
                Sort releases
              </label>
              <select
                id="discover-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[44px] px-3 rounded-md bg-[#121316] border border-white/15 text-xs font-mono-meta text-[#F5F5F5] focus:border-[#00D4FF]"
              >
                <option value="curated">SORT: CURATED</option>
                <option value="title">SORT: TITLE (A–Z)</option>
                <option value="artist">SORT: ARTIST (A–Z)</option>{sorts.includes('newest') && <option value="newest">SORT: NEWEST</option>}
              </select>

              <div
                role="group"
                aria-label="Catalogue view mode"
                className="flex items-center p-1 rounded-md bg-[#121316] border border-white/15"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  aria-label="Grid view"
                  className={`min-h-[44px] min-w-[44px] justify-center px-2 rounded flex items-center gap-1 text-xs font-mono-meta transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#00D4FF] text-[#0A0A0A] font-semibold'
                      : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">GRID</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('archive')}
                  aria-pressed={viewMode === 'archive'}
                  aria-label="Archive list view"
                  className={`min-h-[44px] min-w-[44px] justify-center px-2 rounded flex items-center gap-1 text-xs font-mono-meta transition-colors ${
                    viewMode === 'archive'
                      ? 'bg-[#00D4FF] text-[#0A0A0A] font-semibold'
                      : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">LIST</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Asymmetric Editorial Featured Pressing (Mobile Compact + Desktop/Tablet Artwork-Led) */}
      {featuredRecord && (
        <motion.section
          aria-label="Featured release"
          initial={reducedMotion ? false : { y: 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-[#121316] border border-white/15 rounded-lg p-3 sm:p-4 md:p-5 lg:p-6"
        >
          {/* Mobile Compact Featured Pressing */}
          <div className="flex md:hidden items-center gap-3.5">
            <Link
              
              state={{inside:true}} to={"/records/"+featuredRecord.id}
              aria-label={`${featuredRecord.catalogueNumber} // ${featuredRecord.title} — inspect featured release`}
              className="w-16 h-16 rounded-md overflow-hidden border border-white/15 shrink-0"
            >
              <PlaceholderSleeve size={160}
                variant={featuredRecord.sleeveVariant}
                title={featuredRecord.title}
              />
            </Link>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-mono-meta text-[10px] px-1.5 py-0.5 rounded border border-[#00D4FF]/40 text-[#00D4FF]">
                  FEATURED
                </span>
                <span className="font-mono-meta text-[10px] text-[#9CA3AF]">
                  {featuredRecord.catalogueNumber} · Demo {featuredRecord.demoPriceFormatted}
                </span>
              </div>
              <h2 className="font-heading text-base font-bold text-[#F5F5F5] leading-snug [overflow-wrap:anywhere]">
                {featuredRecord.title}
              </h2>
              <p className="text-xs text-[#D1D5DB] truncate">{featuredRecord.artist}</p>
            </div>
            <Link
              
              state={{inside:true}} to={"/records/"+featuredRecord.id}
              className="min-h-[44px] px-3 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-xs shrink-0 inline-flex items-center justify-center"
            >
              Open
            </Link>
          </div>

          {/* Desktop & Tablet Editorial Featured Pressing */}
          <div className="hidden md:grid md:grid-cols-[200px_1fr] lg:grid-cols-[232px_1fr] gap-6 items-center">
            <Link
              
              state={{inside:true}} to={"/records/"+featuredRecord.id}
              aria-label={`${featuredRecord.catalogueNumber} // ${featuredRecord.title} — inspect featured release`}
              className="w-[200px] h-[200px] lg:w-[232px] lg:h-[232px] rounded-md overflow-hidden border border-white/15 shrink-0 hover:border-[#00D4FF] transition-colors"
            >
              <PlaceholderSleeve
                variant={featuredRecord.sleeveVariant}
                title={featuredRecord.title}
              />
            </Link>

            <div className="space-y-3 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-mono-meta text-[10px] px-2 py-0.5 rounded border border-[#00D4FF]/40 text-[#00D4FF]">
                  FEATURED RELEASE
                </span>
                <span className="font-mono-meta text-[11px] text-[#9CA3AF]">
                  {featuredRecord.catalogueNumber} · {featuredRecord.format} ·{' '}
                  {featuredRecord.genre.toUpperCase()}
                </span>
              </div>
              <h2 className="font-heading text-2xl lg:text-3xl font-bold text-[#F5F5F5] tracking-tight [overflow-wrap:anywhere]">
                <Link to={"/records/"+featuredRecord.id} state={{inside:true}}>{featuredRecord.title} — {featuredRecord.artist}</Link>
              </h2>
              <p className="text-sm text-[#D1D5DB] max-w-2xl leading-relaxed">
                {featuredRecord.curatorialNote}{' '}
                <span className="font-mono-meta text-[#00D4FF]">
                  Demo {featuredRecord.demoPriceFormatted}
                </span>
              </p>
              <div className="flex items-center gap-2.5 pt-1">
                <Link
                  
                  state={{inside:true}} to={"/records/"+featuredRecord.id}
                  className="min-h-[44px] px-5 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm hover:bg-[#33DDFF] transition-colors inline-flex items-center justify-center"
                >
                  Open Release
                </Link>
                <button
                  type="button"
                  onClick={() => onToggleWantlist(featuredRecord.id)}
                  aria-pressed={wantlistIds.includes(featuredRecord.id)}
                  className={`nv-heart min-h-[44px] px-4 rounded-md border text-sm transition-colors ${
                    wantlistIds.includes(featuredRecord.id)
                      ? 'border-[#ff79ae] text-[#ff79ae] bg-[#ff79ae]/10'
                      : 'border-white/20 text-[#F5F5F5] hover:border-white/40'
                  }`}
                >
                  <span aria-hidden="true">{wantlistIds.includes(featuredRecord.id) ? '♥' : '♡'}</span> Wantlist
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* Editorial Listening Entry Point: Afterimage — NEONVOID Studio */}
      <section data-record="studio-01"
        aria-label="Listen to NEONVOID Studio"
        className="bg-[#121316] border border-[#00D4FF]/25 rounded-lg p-3 sm:p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <Link data-cover
            to="/records/studio-01"
            state={{ inside: true }}
            aria-label="Open Afterimage by NEONVOID Studio"
            className="w-16 h-16 md:w-[72px] md:h-[72px] rounded-md overflow-hidden border border-white/15 bg-[#1A1C21] shrink-0 hover:border-[#00D4FF] transition-colors"
          >
            <img
              src="/art/afterimage.svg"
              alt="Afterimage — NEONVOID Studio original artwork"
              className="w-full h-full object-cover"
            />
          </Link>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-meta text-[10px] px-2 py-0.5 rounded border border-[#00D4FF]/40 text-[#00D4FF] uppercase">
                Studio listening
              </span>
              <span className="font-mono-meta text-[10px] text-[#9CA3AF]">
                ORIGINAL DEMO · 0:48
              </span>
            </div>
            <h2 className="font-heading text-base md:text-lg font-bold text-[#F5F5F5] break-words">
              Afterimage — NEONVOID Studio
            </h2>
            <p className="text-xs text-[#D1D5DB] leading-relaxed">
              Signal Bloom (0:24) · Night Relay (0:24)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (activePlayingRecordId === 'studio-01') {
                stop();
              } else {
                startDemo();
              }
            }}
            className="min-h-[44px] px-4 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-xs inline-flex items-center gap-1.5 hover:bg-[#33DDFF] transition-colors"
          >
            {activePlayingRecordId === 'studio-01' ? (
              <>
                <Square fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Stop Demo</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Play Demo</span>
              </>
            )}
          </button>
          <Link
            to="/records/studio-01"
            state={{ inside: true }}
            className="min-h-[44px] px-3.5 rounded-md border border-white/20 text-xs font-mono-meta text-[#F5F5F5] hover:border-[#00D4FF] inline-flex items-center gap-1.5 transition-colors"
          >
            <Disc3 className="w-3.5 h-3.5 text-[#00D4FF]" aria-hidden="true" />
            <span>Tracks</span>
          </Link>
        </div>
      </section>

      {/* Genre Filters & Live Result Count */}
      <section aria-label="Catalogue filters" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="relative flex-1 min-w-0">
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1 pr-8 scrollbar-hide"
              role="region"
              aria-label="Genre filter list"
            >
              {PROTOTYPE_GENRES.map((genre) => {
                const active = selectedGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(genre)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-3.5 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-[#00D4FF] text-[#0A0A0A] border-[#00D4FF] font-semibold'
                        : 'bg-[#121316] text-[#D1D5DB] border-white/15 hover:border-white/35'
                    }`}
                  >
                    {genre} ({genreCounts[genre] ?? 0})
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-1 w-10 bg-gradient-to-l from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent lg:hidden"
            />
          </div>
          <p
            aria-live="polite"
            className="font-mono-meta text-[11px] text-[#9CA3AF] shrink-0"
          >
            {filteredRecords.length} OF {records.length} RELEASES
          </p>
        </div>

        {/* Catalogue Results or Empty State */}
        {filteredRecords.length === 0 ? (
          <div className="bg-[#121316] border border-white/12 rounded-lg p-8 text-center space-y-3">
            <p className="font-mono-meta text-xs text-[#00D4FF] uppercase">No Matches</p>
            <h3 className="font-heading text-lg font-semibold text-[#F5F5F5]">
              No releases match the active filters
            </h3>
            <p className="text-sm text-[#9CA3AF]">
              Try clearing your search query or switching back to all genres.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[44px] px-4 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#33DDFF]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset all filters
            </button>
          </div>
        ) : viewMode === 'archive' ? (
          <div className="space-y-2.5">
            {filteredRecords.map((record) => (
              <VinylCardDesktop
                key={record.id}
                record={record}
                variant="archive"
                isInWantlist={wantlistIds.includes(record.id)}
                isOwned={ownedIds.includes(record.id)}
                isPlaying={activePlayingRecordId === record.id}
                reducedMotion={reducedMotion}
                onPlayTrack={toggleRelease} onOpenRecord={onRecordClick}
                onToggleWantlist={onToggleWantlist}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredRecords.map((record) => (
              <VinylCardDesktop
                key={record.id}
                record={record}
                variant="grid"
                isInWantlist={wantlistIds.includes(record.id)}
                isOwned={ownedIds.includes(record.id)}
                isPlaying={activePlayingRecordId === record.id}
                reducedMotion={reducedMotion}
                onPlayTrack={toggleRelease} onOpenRecord={onRecordClick}
                onToggleWantlist={onToggleWantlist}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Events Preview Strip */}
      {nextEvent && (
        <section
          aria-label="Illustrative events preview"
          className="bg-[#121316] border border-white/12 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="font-mono-meta text-[10px] px-2 py-0.5 rounded border border-[#FF00FF]/40 text-[#FF00FF]">
              EVENT SCHEDULE
            </span>
            <span className="text-sm font-semibold text-[#F5F5F5]">{nextEvent.title}</span>
            <span className="font-mono-meta text-xs text-[#9CA3AF]">
              {nextEvent.dateLabel} · {nextEvent.timeLabel} {nextEvent.timeZoneLabel} ·{' '}
              {nextEvent.venue}
            </span>
          </div>
          <button
            type="button"
            onClick={onNavigateEvents}
            className="min-h-[44px] px-3 rounded-md border border-white/15 text-xs font-mono-meta text-[#00D4FF] hover:border-[#00D4FF] inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0"
          >
            <span>View Schedule ({events.length})</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </section>
      )}
      <Link
        className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-mono-meta text-[#00D4FF] hover:underline"
        state={{ inside: true }}
        to="/records/studio-01"
      >
        <span>Explore Afterimage — NEONVOID Studio (2 original tracks)</span>
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

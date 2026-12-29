import {useChoice} from '../navigation'
import { Calendar, ArrowLeft, Bookmark, MapPin, Clock } from 'lucide-react';
import { EventsViewMode, UiMusicEvent } from '../types/ui';
import { EventCardDesktop } from './EventCardDesktop';

interface EventsScreenDesktopProps {
  events: UiMusicEvent[];
  savedEventIds: string[];
  selectedEventId: string | null;
  reducedMotion?: boolean;
  onToggleSaveEvent: (eventId: string) => void;
  onSelectEvent: (eventId: string | null) => void;
}

export function EventsScreenDesktop({
  events,
  savedEventIds,
  selectedEventId,
  reducedMotion = false,
  onToggleSaveEvent,
  onSelectEvent,
}: EventsScreenDesktopProps) {
  const [viewMode, setViewMode] = useChoice<EventsViewMode>('view',['all','saved'],'all');

  const selectedEvent = selectedEventId
    ? events.find((e) => e.id === selectedEventId) ?? null
    : null;

  if (selectedEventId && !selectedEvent) {
    return (
      <div className="bg-[#121316] border border-white/12 rounded-lg p-8 text-center space-y-3 max-w-lg mx-auto">
        <h1 className="font-heading text-2xl font-bold text-[#F5F5F5]">Event not found</h1>
        <button
          type="button"
          onClick={() => onSelectEvent(null)}
          className="min-h-[44px] px-4 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm"
        >
          Back to Events
        </button>
      </div>
    );
  }

  if (selectedEvent) {
    const isSaved = savedEventIds.includes(selectedEvent.id);
    return (
      <div className="space-y-6 max-w-3xl">
        <button
          type="button"
          onClick={() => onSelectEvent(null)}
          className="min-h-[44px] px-3.5 rounded-md border border-white/15 bg-[#121316] text-xs font-mono-meta text-[#D1D5DB] hover:text-[#F5F5F5] inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Events</span>
        </button>

        <div className="bg-[#121316] border border-white/12 rounded-lg p-6 space-y-4">
          <span className="font-mono-meta text-xs px-2.5 py-0.5 rounded border border-[#00D4FF]/40 text-[#00D4FF] inline-block">
            {selectedEvent.statusLabel} · {selectedEvent.dateLabel} · {selectedEvent.timeLabel} {selectedEvent.timeZoneLabel}
          </span>
          <img src={'/art/'+selectedEvent.id+'.png'} alt="" width={1200} height={760} className="w-full rounded mb-3" loading="lazy" decoding="async" onError={e=>{e.currentTarget.hidden=true}} />
          <h1 className="font-heading text-3xl font-bold text-[#F5F5F5]">
            {selectedEvent.title}
          </h1>
          <div className="space-y-1.5 text-sm text-[#D1D5DB]">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FF00FF]" aria-hidden="true" />
              <span>
                {selectedEvent.venue} · {selectedEvent.city}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#00D4FF]" aria-hidden="true" />
              <span>
                {selectedEvent.timeLabel} {selectedEvent.timeZoneLabel}
              </span>
            </div>
          </div>
          {selectedEvent.description && (
            <p className="text-sm text-[#D1D5DB] leading-relaxed pt-2 border-t border-white/10">
              {selectedEvent.description}
            </p>
          )}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onToggleSaveEvent(selectedEvent.id)}
              aria-pressed={isSaved}
              className={`min-h-[44px] px-5 rounded-md text-sm font-semibold inline-flex items-center gap-2 ${
                isSaved
                  ? 'bg-[#00D4FF] text-[#0A0A0A]'
                  : 'border border-white/20 text-[#F5F5F5] hover:border-[#00D4FF]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#0A0A0A]' : ''}`} aria-hidden="true" />
              <span>{isSaved ? 'Saved Event' : 'Save Event'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const displayedEvents =
    viewMode === 'saved'
      ? events.filter((e) => savedEventIds.includes(e.id))
      : events;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-meta text-[11px] tracking-wider text-[#00D4FF] uppercase">
            Kreuzberg Schedule · Local Save Only (No RSVP / Reservations)
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F5F5] mt-1">
            Events
          </h1>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setViewMode('all')}
            aria-pressed={viewMode === 'all'}
            className={`min-h-[44px] px-4 rounded-md border text-xs font-mono-meta ${
              viewMode === 'all'
                ? 'bg-[#00D4FF] text-[#0A0A0A] border-[#00D4FF] font-semibold'
                : 'bg-[#121316] text-[#D1D5DB] border-white/15'
            }`}
          >
            All Events ({events.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('saved')}
            aria-pressed={viewMode === 'saved'}
            className={`min-h-[44px] px-4 rounded-md border text-xs font-mono-meta ${
              viewMode === 'saved'
                ? 'bg-[#00D4FF] text-[#0A0A0A] border-[#00D4FF] font-semibold'
                : 'bg-[#121316] text-[#D1D5DB] border-white/15'
            }`}
          >
            Saved ({savedEventIds.length})
          </button>
        </div>
      </div>

      {displayedEvents.length === 0 ? (
        <div className="bg-[#121316] border border-white/12 rounded-lg p-8 text-center space-y-3">
          <Calendar className="w-8 h-8 text-[#00D4FF] mx-auto" aria-hidden="true" />
          <h2 className="font-heading text-lg font-semibold text-[#F5F5F5]">
            No saved events
          </h2>
          <p className="text-sm text-[#9CA3AF]">
            Save events from the schedule to bookmark them locally.
          </p>
          <button
            type="button"
            onClick={() => setViewMode('all')}
            className="min-h-[44px] px-4 rounded-md bg-[#00D4FF] text-[#0A0A0A] font-semibold text-sm"
          >
            Browse All Events
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {displayedEvents.map((event) => (
            <EventCardDesktop
              key={event.id}
              event={event}
              isSaved={savedEventIds.includes(event.id)}
              reducedMotion={reducedMotion}
              onToggleSave={onToggleSaveEvent}
              onOpenDetail={(id) => onSelectEvent(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

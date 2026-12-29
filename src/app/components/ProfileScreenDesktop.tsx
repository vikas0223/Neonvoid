import {useProfile,send,sorts} from '../data/store'
import {setVolume,mute} from '../data/audio'
import {useDialog} from '../navigation'
import { useState } from 'react';
import { Heart, Disc3, Calendar, RotateCcw, Trash2, Sparkles } from 'lucide-react';

interface ProfileScreenDesktopProps {
  wantlistCount: number;
  ownedCount: number;
  savedEventsCount: number;
  reducedMotion: boolean;
  onToggleReducedMotion: (next: boolean) => void;
  onReplayOnboarding: () => void;
  onResetSessionData: () => void;
}

export function ProfileScreenDesktop({
  wantlistCount,
  ownedCount,
  savedEventsCount,
  reducedMotion,
  onToggleReducedMotion,
  onReplayOnboarding,
  onResetSessionData,
}: ProfileScreenDesktopProps) {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useDialog(confirmResetOpen,()=>setConfirmResetOpen(false))
  const {preferences}=useProfile()
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="font-mono-meta text-[11px] tracking-wider text-[#00D4FF] uppercase">
          Local Profile · This device
        </p>
        <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F5F5F5] mt-1">
          Profile &amp; Preferences
        </h1>
      </div>

      {/* Derived Stats (Starts at 0 when empty — zero fake ranks/activity) */}
      <section aria-label="Collection summary" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#121316] border border-white/12 rounded-lg p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#FF00FF]">
            <Heart className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono-meta text-xs uppercase">Wantlist</span>
          </div>
          <div className="font-mono-meta text-3xl font-bold text-[#F5F5F5]">{wantlistCount}</div>
          <p className="text-xs text-[#9CA3AF]">Desired pressings</p>
        </div>

        <div className="bg-[#121316] border border-white/12 rounded-lg p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#22C55E]">
            <Disc3 className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono-meta text-xs uppercase">Owned Crate</span>
          </div>
          <div className="font-mono-meta text-3xl font-bold text-[#F5F5F5]">{ownedCount}</div>
          <p className="text-xs text-[#9CA3AF]">Records marked owned</p>
        </div>

        <div className="bg-[#121316] border border-white/12 rounded-lg p-5 space-y-2">
          <div className="flex items-center gap-2 text-[#00D4FF]">
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono-meta text-xs uppercase">Saved Events</span>
          </div>
          <div className="font-mono-meta text-3xl font-bold text-[#F5F5F5]">
            {savedEventsCount}
          </div>
          <p className="text-xs text-[#9CA3AF]">Bookmarked Berlin events</p>
        </div>
      </section>

      {/* Preferences */}
      <section
        id="preferences"
        aria-labelledby="prefs-heading"
        className="bg-[#121316] border border-white/12 rounded-lg divide-y divide-white/10"
      >
        <div className="p-5">
          <h2 id="prefs-heading" className="font-heading text-lg font-semibold text-[#F5F5F5]">
            Preferences
          </h2>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Device-local preferences for this browser.
          </p>
        </div>

        <div id="preferences" className="divide-y divide-white/10">
          {/* Catalogue Preferences */}
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label htmlFor="profile-default-sort" className="text-sm font-medium text-[#F5F5F5] block">
                Default Sort
              </label>
              <p className="text-xs text-[#9CA3AF]">
                Initial catalogue order when opening Discover without an explicit URL sort.
              </p>
            </div>
            <select
              id="profile-default-sort"
              value={preferences.sort}
              onChange={(e) => send({ kind: 'preferences', value: { sort: sorts.find((x) => x === e.target.value) } })}
              className="min-h-[44px] px-3 rounded-md bg-[#1A1C21] border border-white/15 text-xs font-mono-meta text-[#F5F5F5] focus:border-[#00D4FF]"
            >
              {sorts.map((x) => (
                <option key={x} value={x}>
                  {x.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          {/* Playback Preferences: Volume */}
          <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label htmlFor="profile-volume-slider" className="text-sm font-medium text-[#F5F5F5] block">
                Playback Volume
              </label>
              <p className="text-xs text-[#9CA3AF]">
                Stored volume is preserved when audio is muted.
              </p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-64">
              <input
                id="profile-volume-slider"
                type="range"
                min="0"
                max="1"
                step=".01"
                value={preferences.volume}
                aria-valuetext={`${Math.round(preferences.volume * 100)} percent`}
                onChange={(e) => setVolume(e.target.valueAsNumber)}
                className="flex-1 h-11 accent-[#00D4FF] cursor-pointer"
              />
              <span className="font-mono-meta text-xs text-[#00D4FF] w-10 text-right shrink-0">
                {Math.round(preferences.volume * 100)}%
              </span>
            </div>
          </div>

          {/* Playback Preferences: Mute */}
          <div className="p-5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#F5F5F5]">Mute Audio</div>
              <div className="text-xs text-[#9CA3AF]">
                {preferences.muted ? 'Audio output is currently muted.' : 'Audio output is active.'}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.muted}
              aria-label={`Mute Audio — ${preferences.muted ? 'Muted' : 'Unmuted'}`}
              onClick={mute}
              className={`min-h-[44px] px-4 rounded-md border text-xs font-mono-meta transition-colors ${
                preferences.muted
                  ? 'bg-[#00D4FF] text-[#0A0A0A] border-[#00D4FF] font-semibold'
                  : 'bg-[#1A1C21] text-[#D1D5DB] border-white/20 hover:border-white/40'
              }`}
            >
              {preferences.muted ? 'Muted' : 'Unmuted'}
            </button>
          </div>
        </div>
        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#F5F5F5]">Reduced Motion</div>
            <div className="text-xs text-[#9CA3AF]">
              Suppresses 3D card tilt, custom cursor follower, and decorative orb motion.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            aria-label="Toggle reduced motion"
            onClick={() => onToggleReducedMotion(!reducedMotion)}
            className={`min-w-[52px] min-h-[32px] p-1 rounded-full border transition-colors flex items-center ${
              reducedMotion
                ? 'bg-[#00D4FF] border-[#00D4FF] justify-end'
                : 'bg-[#1A1C21] border-white/20 justify-start'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full ${
                reducedMotion ? 'bg-[#0A0A0A]' : 'bg-[#D1D5DB]'
              }`}
            />
          </button>
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#F5F5F5]">Introduction Sequence</div>
            <div className="text-xs text-[#9CA3AF]">Replay the first-visit NEONVOID intro.</div>
          </div>
          <button
            type="button"
            onClick={onReplayOnboarding}
            className="min-h-[44px] px-4 rounded-md border border-white/20 text-xs font-mono-meta text-[#F5F5F5] hover:border-[#00D4FF] inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#00D4FF]" aria-hidden="true" />
            <span>Replay Onboarding</span>
          </button>
        </div>

        <div className="p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[#F5F5F5]">Reset Local Data</div>
            <div className="text-xs text-[#9CA3AF]">
              Clears Wantlist, Owned Crate, Saved Events, and Demo Cart on this device.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="min-h-[44px] px-4 rounded-md border border-[#F87171]/40 text-xs font-mono-meta text-[#F87171] hover:bg-[#F87171]/10 inline-flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Reset Data</span>
          </button>
        </div>
      </section>

      {/* Confirmation Dialog */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="bg-[#22252C] border border-white/20 rounded-lg p-6 max-w-md w-full space-y-4">
            <h3 id="reset-dialog-title" className="font-heading text-lg font-bold text-[#F5F5F5]">
              Confirm Reset?
            </h3>
            <p className="text-sm text-[#D1D5DB]">
              This will clear your current Wantlist ({wantlistCount}), Owned Crate ({ownedCount}),
              Saved Events ({savedEventsCount}), Demo Cart, receipt and preferences. Playback stops and the introduction returns.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="min-h-[44px] px-4 rounded-md border border-white/20 text-sm text-[#F5F5F5]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetSessionData();
                  setConfirmResetOpen(false);
                }}
                className="min-h-[44px] px-4 rounded-md bg-[#F87171] text-[#0A0A0A] font-semibold text-sm inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Confirm Reset</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

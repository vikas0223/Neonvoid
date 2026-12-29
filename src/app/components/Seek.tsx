import { seek, usePlayback } from "../data/audio"

function time(sec: number) {
  return (
    Math.floor(sec / 60) + ":" + String(Math.floor(sec % 60)).padStart(2, "0")
  )
}
export function Seek({ expanded = false }: { expanded?: boolean }) {
  const s = usePlayback()
  return (
    <div className="flex-1 min-w-0">
      <input
        type="range"
        className="accent-[#00D4FF] block w-full min-w-0 h-11 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        aria-label="Seek"
        min={0}
        max={s.durationSec || 1}
        step={0.1}
        value={s.elapsedSec}
        aria-valuetext={time(s.elapsedSec) + " of " + time(s.durationSec)}
        disabled={!s.seekable.length || !s.durationSec}
        onChange={(e) => seek(e.currentTarget.valueAsNumber)}
      />
      {expanded && (
        <div className="flex justify-between font-mono-meta text-xs">
          <span>{time(s.elapsedSec)}</span>
          <span>{time(s.durationSec)}</span>
        </div>
      )}
    </div>
  )
}

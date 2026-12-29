import { byId, credits, records } from '../data/catalogue'

export function Credits({id}: {id?:string|null}) {
  const list = id ? [byId(id)] : records
  if (id && !credits[id]) return null
  return <details className="text-sm text-[#D1D5DB] break-words">
    <summary className="cursor-pointer py-3 text-[#00D4FF]">Music and artwork credits</summary>
    {list.map(record => {
      if (!record) return null
      const info = credits[record.id]
      return <div key={record.id} className="pb-3">
        <p>{record.title} — {record.artist}{info.release && ' · ' + info.release}</p>
        <a className="inline-flex items-center min-h-11 underline" href={info.source} target="_blank" rel="noopener noreferrer">Free Music Archive</a> · {' '}
        <a className="inline-flex items-center min-h-11 underline" href={info.licenseUrl} target="_blank" rel="noopener noreferrer">{info.license}</a>
        {record.id === 'open-m18-deep-house-whispers' && <p><a className="inline-flex items-center min-h-11 underline" href="https://www.youtube.com/channel/UCN60LjSYTv1BV3Yiw1cIwJA" target="_blank" rel="noopener noreferrer">Play House channel</a></p>}
        {record.id === 'open-m07-the-firefly' && <p>Embedded picture removed. Audio unchanged.</p>}
      </div>
    })}
    <p>Original editorial illustrations by NEONVOID. Music credited to the artists above. No endorsement implied.</p>
  </details>
}

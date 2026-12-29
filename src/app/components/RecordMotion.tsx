import { useLayoutEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import { RotateCw, Play } from 'lucide-react'
import { records, sourceFor } from '../data/catalogue'
import { play, toggleRelease, usePlaying } from '../data/audio'
import { PlaceholderSleeve } from './OpenSleeve'
import type { UiVinylRecord } from '../types/ui'

const reduced = () => document.hidden || document.documentElement.classList.contains('nv-reduced-motion') ||
  matchMedia('(prefers-reduced-motion: reduce)').matches

export function NowPlaying() {
  return <span className="nv-now"><i aria-hidden="true"><b/><b/><b/><b/></i>Now playing</span>
}

// Only retain geometry for intentional in-app links. History and direct entries have no flight.
let origin: { path: string; box: DOMRect; time: number } | undefined
export function rememberSleeve(e: React.MouseEvent) {
  if (e.button || e.altKey || e.ctrlKey || e.shiftKey || e.metaKey || reduced()) return
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="/records/"]')
  const art = link?.closest('[data-record]')?.querySelector('[data-cover]')
  if (link && art) origin = { path: link.pathname, box: art.getBoundingClientRect(), time: performance.now() }
}

export function Vinyl({id, title, playing}: {id:string; title:string; playing:boolean}) {
  return (
    <div aria-hidden="true" className="nv-pressing" data-vinyl={id} data-running={playing}>
      <span><strong>{title}</strong></span>
    </div>
  )
}

export function Pressing({record}: {record: UiVinylRecord}) {
  const stage = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const playing = usePlaying() === record.id
  const available = (release: UiVinylRecord) =>
    release.tracks.some(track => track.audioAvailable && sourceFor(track.id))
  const alternatives = records.filter(item => item.id !== record.id && available(item))
  function listen() {
    if (!playing) return toggleRelease(record.id)
    const next = alternatives[Math.floor(Math.random() * alternatives.length)]
    if (!next) return
    play(next.id)
    navigate('/records/' + next.id, { state: { inside: true } })
  }
  useLayoutEffect(() => {
    const start = origin
    origin = undefined
    if (!start || reduced() || start.path !== location.pathname || performance.now()-start.time > 900) return
    const disc = stage.current!.querySelector<HTMLElement>('.nv-disc-path')!
    let flight: Animation | undefined
    const animation = requestAnimationFrame(() => {
      const end = disc.getBoundingClientRect()
      const x = start.box.x-end.x, y = start.box.y-end.y
      const scale = start.box.width/end.width
      const remaining = Math.max(560, 1200 - (performance.now()-start.time))
      flight = disc.animate([
        { transform: `translate(${x}px,${y}px) scale(${scale}) rotateY(42deg) rotate(-90deg)`,opacity:0 },
        { transform: `translate(${x*.68+start.box.width*.23}px,${y*.65-50}px) scale(${scale}) rotateY(26deg) rotate(-42deg)`, opacity:1, offset:.32 },
        { transform: 'translate(0,0) scale(1) rotateY(0deg) rotate(0deg)',opacity:1 }
      ], {duration:remaining,easing:'cubic-bezier(.22,.68,.28,1)'})
    })
    return () => {cancelAnimationFrame(animation);flight?.cancel()}
  },[record.id])
  return <>
    <div className="nv-stage" ref={stage}>
      <div className="nv-disc-path" aria-hidden="true">
        <div className="nv-disc-entry">
          <Vinyl id={record.id} title={record.title} playing={playing}/>
        </div>
      </div>
      <div className="nv-jacket" data-cover>
        <PlaceholderSleeve size={800} variant={record.sleeveVariant} title={record.title}/>
      </div>
    </div>
    <div className="flex items-center justify-between gap-2">
      <button type="button" className="nv-replay" onClick={listen}
        disabled={playing ? !alternatives.length : !available(record)}>
        {playing ? <RotateCw size={16}/> : <Play size={16}/>}
        {playing ? 'Spin another' : available(record) ? 'Play' : 'Audio unavailable'}
      </button>
      {playing && <NowPlaying/>}
    </div>
  </>
}

function cartTarget() {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-cart-target]')).find(el=>el.getClientRects().length)
}

// Start feedback only after the serialized store confirms the addition.
export async function cartFlight(source?: HTMLElement) {
  const cart = cartTarget()
  const cover = source?.closest('[data-record]')?.querySelector<HTMLElement>('[data-cover]')
  if (!cart || !cover || reduced()) return
  if (!cover.isConnected) return
  const box = cover.getBoundingClientRect()
  const dest = cart.getBoundingClientRect()
  const x = dest.x+dest.width/2, y = dest.y+dest.height/2
  const tile = cover.cloneNode(true) as HTMLElement
  tile.setAttribute('aria-hidden','true')
  tile.inert = true
  tile.className='nv-flight'
  Object.assign(tile.style,{left:box.x+'px',top:box.y+'px',width:box.width+'px',height:box.height+'px'})
  document.body.append(tile)
  const dx=x-box.x-box.width/2, dy=y-box.y-box.height/2
  try {
    const flight=tile.animate([
      {transform:'perspective(600px) scale(1)'},
      {transform:'perspective(600px) translateY(-30px) rotateY(-24deg) rotateZ(-9deg) scale(.76)',offset:.25},
      {transform:`perspective(600px) translate(${dx}px,${dy}px) rotateY(42deg) rotateZ(15deg) scale(.08)`}
    ],{duration:540,easing:'cubic-bezier(.3,.04,.22,1)'})
    const cancel = () => flight.cancel()
    document.addEventListener('visibilitychange',cancel,{once:true})
    await flight.finished.catch(()=>{})
    document.removeEventListener('visibilitychange',cancel)
    if (!source?.isConnected || !cart.isConnected || reduced() || cart!==cartTarget()) return
    const count=cart.querySelector('[data-count]') || cart
    count.animate([{transform:'scale(1)'},{transform:'scale(1.28)'},{transform:'scale(1)'}],{duration:230})
    for(let i=0;i<7;i++){
      const dot=document.createElement('i')
      dot.className='nv-spark'
      Object.assign(dot.style,{left:x+'px',top:y+'px'})
      document.body.append(dot)
      const angle=i*Math.PI*2/7
      dot.animate([{opacity:1,transform:'translate(0,0)'},{opacity:0,transform:`translate(${Math.cos(angle)*30}px,${Math.sin(angle)*26}px)`}],{duration:240}).finished.then(()=>dot.remove(),()=>dot.remove())
    }
  } finally { tile.remove() }
}

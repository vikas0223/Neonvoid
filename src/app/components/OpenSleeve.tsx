import { useState } from 'react'
import { credits } from '../data/catalogue'

export function PlaceholderSleeve({variant, title, size = 400, className = 'w-full h-full'}:
  {variant:string; title:string; size?:number; className?:string}) {
  const [failed, setFailed] = useState('')
  const item = credits[variant]
  if (failed === variant) return <span className="text-xs break-words">{title} · Artwork unavailable</span>
  const file = (width:number) => '/art/' + variant + '-' + width + '.webp'
  const next = [44,64,160,400,800].find(width => width > size)
  return <img key={variant} className={className + ' object-cover aspect-square'}
    src={item ? file(size) : '/art/afterimage.svg'}
    srcSet={item && next ? file(next) + ' ' + (next / size) + 'x' : undefined}
    width={size} height={size} decoding="async" loading={size === 800 ? 'eager' : 'lazy'}
    alt={size < 800 ? '' : item?.alt ?? 'Afterimage original sleeve'}
    onError={() => setFailed(variant)} />
}

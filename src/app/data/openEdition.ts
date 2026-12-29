import type { Artist, Label, ArtworkAsset, Edition, AudioSource } from './catalogue'

const programme = [
  {
    "id": "open-m17-clade-industries",
    "title": "CLADE Industries",
    "artist": "TOMMASO CROCE",
    "genre": "Minimal",
    "priceMinor": 2499,
    "release": "Cycles Trax vol. 10 - Colossus?",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "source": "https://freemusicarchive.org/music/Dilating_Times/cycles-trax-vol-10-colossus/clade-industries/",
    "alt": "CLADE Industries by Tommaso Croce. Three dark slots cut through a stepped cyan strip.",
    "duration": "4:46"
  },
  {
    "id": "open-m03-ambient-techno-x-dance-house-rhythms",
    "title": "Ambient Techno x Dance House Rhythms",
    "artist": "Splashkabona",
    "genre": "Techno",
    "priceMinor": 2250,
    "release": null,
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "source": "https://freemusicarchive.org/music/splashkabona/single/ambient-techno-x-dance-house-rhythms/",
    "alt": "Ambient Techno x Dance House Rhythms — Splashkabona. Blue terraces hover over a measured horizontal grid.",
    "duration": "4:02"
  },
  {
    "id": "open-m15-pvc",
    "title": "pvc",
    "artist": "voide",
    "genre": "Techno",
    "priceMinor": 1999,
    "release": "soft retaliation",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "source": "https://freemusicarchive.org/music/voide/soft-retaliation/pvc/",
    "alt": "pvc by voide. A cyan fold crosses a black square diagonally.",
    "duration": "3:27"
  },
  {
    "id": "open-m14-syncing-our-systems",
    "title": "Syncing Our Systems",
    "artist": "Aldous Ichnite",
    "genre": "Minimal",
    "priceMinor": 2800,
    "release": "Echoes in the Code",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "source": "https://freemusicarchive.org/music/aldous-ichnite/echoes-in-the-code/syncing-our-systems/",
    "alt": "Syncing Our Systems by Aldous Ichnite. Two dotted grids meet at a cyan seam.",
    "duration": "1:32"
  },
  {
    "id": "open-m22-lost-on-the-freeway",
    "title": "Lost On The Freeway",
    "artist": "HoliznaCC0",
    "genre": "Experimental",
    "priceMinor": 2650,
    "release": "Lost",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://freemusicarchive.org/music/holiznacc0/lost/lost-on-the-freeway/",
    "alt": "Lost On The Freeway — HoliznaCC0. Two orange tracks separate around a black rectangular gap.",
    "duration": "2:58"
  },
  {
    "id": "open-m18-deep-house-whispers",
    "title": "Deep House Whispers",
    "artist": "Play House",
    "genre": "House",
    "priceMinor": 2199,
    "release": null,
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://freemusicarchive.org/music/play-house/single/deep-house-whispers/",
    "alt": "Deep House Whispers by Play House. Three bands of reflected light fade into charcoal.",
    "duration": "6:12"
  },
  {
    "id": "open-m11-sting",
    "title": "Sting",
    "artist": "Roy Colwin",
    "genre": "IDM",
    "priceMinor": 2350,
    "release": null,
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "source": "https://freemusicarchive.org/music/roy-colwin/single/sting/",
    "alt": "Sting — Roy Colwin. A yellow slash interrupts five charcoal bars.",
    "duration": "1:31"
  },
  {
    "id": "open-m07-the-firefly",
    "title": "The-Firefly",
    "artist": "Koi-discovery",
    "genre": "Ambient",
    "priceMinor": 2500,
    "release": "Gaz Mask",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://freemusicarchive.org/music/koi-discovery/gaz-mask/the-firefly/",
    "alt": "The-Firefly by Koi-discovery. A cyan light leaves a curved trail on black.",
    "duration": "5:17"
  }
] as const
export const credits = Object.fromEntries(programme.map(item => [item.id, item]))
export const artists: Artist[] = [
  ...programme.map(item => ({ id: item.id, name: item.artist })),
  { id: 'studio', name: 'NEONVOID Studio' },
]
export const labels: Label[] = []
export const artwork: ArtworkAsset[] = [...programme.map(item => item.id), 'studio-01']
  .map(id => ({id, kind:'original-sleeve'}))
export const editions: Edition[] = programme.map((item, i) => ({
  id: item.id, artistId: item.id, sleeveVariant: item.id, legacyId: 101 + i,
  catalogueNumber: 'Selection ' + String(i+1).padStart(2, '0'),
  title: item.title, genre: item.genre, priceMinor: item.priceMinor,
  format: 'Digital track', curatorialNote: item.release ? 'From ' + item.release : 'Independent electronic music',
  tracks: [{ id: item.id, title: item.title, number: '01', fullDurationLabel: item.duration,
    audioAvailable: true, playableExtent: 'full' }],
}))
export const licensed: AudioSource[] = programme.map(({id}) => ({
  id: 'source-' + id, trackId: id, url: '/audio/' + id + '.mp3',
  extent:'full', origin:'licensed', cleared:true,
}))

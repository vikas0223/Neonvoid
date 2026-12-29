import { Credits } from './Credits'
import { motion } from 'motion/react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { useState } from 'react';

function BrandImage({src,alt,className}: {src:string;alt:string;className:string}) {
  const [failed, setFailed] = useState(false)
  if (!failed) {
    return <img src={src} alt={alt} width={1200} height={900} loading="lazy" decoding="async"
      className={className} onError={()=>setFailed(true)} />
  }
  return <div role="img" aria-label={alt + ' — illustration unavailable'} className="relative w-full h-full bg-[#121316]">
    <svg aria-hidden="true" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
      <path fill="#22252c" d="M0 105 176 10v230H0z"/>
      <path fill="#1a1c21" d="M176 10l144 65v165H176z"/>
      <path stroke="#00d4ff" fill="none" d="M0 135 176 48l144 60M176 48v192"/>
      <path stroke="#ff00ff" d="M0 162 176 83"/>
    </svg>
    <span className="absolute bottom-3 left-3 font-mono-meta text-xs text-[#D1D5DB]">{alt}</span>
  </div>
}
import { Zap, Waves, Radio, Disc3 } from 'lucide-react';

const moodBoardItems = [
  {
    id: 1,
    type: 'hero' as const,
    title: 'NEONVOID',
    subtitle: 'Where Sound Meets Space',
    description: 'An editorial project inspired by Berlin’s underground electronic culture',
    gradient: 'from-[var(--neon-blue)] to-[var(--neon-magenta)]'
  },
  {
    id: 2,
    type: 'image' as const,
    src: '/art/brand-01.png',
    caption: 'Concrete architecture · NEONVOID illustration',
    size: 'large' as const
  },
  {
    id: 3,
    type: 'quote' as const,
    text: 'Music is the space between the notes',
    author: 'Claude Debussy',
    icon: Waves
  },
  {
    id: 4,
    type: 'color-palette' as const,
    title: 'Identity'
  },


  {
    id: 7,
    type: 'manifesto' as const,
    title: 'Our Manifesto',
    points: [
      'Authentic vinyl culture',
      'Underground electronic sound',
      'Community-driven events',
      'Berlin\'s beating heart'
    ]
  },

  {
    id: 9,
    type: 'typography' as const,
    title: 'Typography'
  },
  {
    id: 10,
    type: 'image' as const,
    src: '/art/brand-02.png',
    caption: 'Turntable and stylus · NEONVOID illustration',
    size: 'large' as const
  },
  {
    id: 11,
    type: 'stat' as const,
    value: '8',
    label: 'Selections',
    icon: Disc3
  },
  {
    id: 12,
    type: 'image' as const,
    src: '/art/brand-03.png',
    caption: 'Modular patch · NEONVOID illustration',
    size: 'medium' as const
  },
  {
    id: 13,
    type: 'stat' as const,
    value: '4',
    label: 'Demo events',
    icon: Radio
  },
  {
    id: 14,
    type: 'image' as const,
    src: '/art/brand-04.png',
    caption: 'Empty room light · NEONVOID illustration',
    size: 'large' as const
  },
  {
    id: 15,
    type: 'quote' as const,
    text: 'In the void, we find ourselves',
    author: 'NEONVOID',
    icon: Zap
  },

];

export function MoodBoardScreen() {
  return (
    <div className="space-y-6">
      <Credits />
      {/* Editorial Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-2 border-b border-white/10 pb-5"
      >
        <p className="font-mono-meta text-[11px] tracking-wider text-[#00D4FF] uppercase">
          Brand Identity · Culture · Vision
        </p>
        <h1 className="font-wordmark text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F5F5]">
          NEONVOID
        </h1>
      </motion.div>

      {/* Balanced Editorial Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {moodBoardItems.map((item, index) => {
          const delay = index * 0.04;

          // Hero Card
          if (item.type === 'hero') {
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay, duration: 0.4 }}
                className="md:col-span-2 lg:col-span-2"
              >
                <Card className="h-full p-6 md:p-8 bg-[#121316] border-[#00D4FF]/30 relative overflow-hidden flex flex-col justify-center">
                  <div className="relative space-y-3">
                    <span className="font-mono-meta text-[11px] text-[#00D4FF] uppercase">
                      {item.title} · KREUZBERG
                    </span>
                    <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#F5F5F5]">
                      {item.subtitle}
                    </h2>
                    <p className="text-sm sm:text-base text-[#D1D5DB] leading-relaxed max-w-xl">
                      {item.description}
                    </p>
                  </div>
                </Card>
              </motion.div>
            );
          }

          // Image Card
          if (item.type === 'image') {
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay, duration: 0.4 }}
              >
                <Card className="h-full overflow-hidden border-white/12 bg-[#121316] group flex flex-col">
                  <div className="aspect-[4/3] relative overflow-hidden bg-[#1A1C21]">
                    <BrandImage
                      src={item.src}
                      alt={item.caption}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-4 py-2.5 border-t border-white/10 flex items-center justify-between">
                    <p className="font-mono-meta text-xs text-[#D1D5DB]">{item.caption}</p>
                    <span className="font-mono-meta text-[10px] text-[#9CA3AF]">ARCHIVE</span>
                  </div>
                </Card>
              </motion.div>
            );
          }

          // Quote Card
          if (item.type === 'quote') {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay, duration: 0.5 }}
                className="break-inside-avoid mb-4"
              >
                <Card className="p-6 bg-card border-border/50 relative overflow-hidden">
                  <div className="absolute top-4 right-4 opacity-10">
                    <Icon className="w-12 h-12" />
                  </div>
                  <div className="relative space-y-3">
                    <p className="text-lg italic leading-relaxed">"{item.text}"</p>
                    <p className="text-sm text-[var(--neon-blue)]">— {item.author}</p>
                  </div>
                </Card>
              </motion.div>
            );
          }

          // Color Palette Card
          if (item.type === 'color-palette') {
            const colors = [
              { name: 'Jet Black', value: '#0a0a0a', text: 'white' },
              { name: 'Gunmetal', value: '#2a2d34', text: 'white' },
              { name: 'Electric Blue', value: '#00d4ff', text: 'black' },
              { name: 'Neon Magenta', value: '#ff00ff', text: 'black' },
              { name: 'Off White', value: '#f5f5f5', text: 'black' }
            ];

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay, duration: 0.5 }}
                className="break-inside-avoid mb-4"
              >
                <Card className="p-4 bg-card border-border/50 space-y-3">
                  <h4>{item.title}</h4>
                  <div className="space-y-2">
                    {colors.map((color) => (
                      <div key={color.name} className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg border border-border/50 shadow-inner"
                          style={{ backgroundColor: color.value }}
                        />
                        <div className="flex-1">
                          <p className="text-sm">{color.name}</p>
                          <p className="text-xs text-muted-foreground font-mono">{color.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            );
          }

          // Typography Card
          if (item.type === 'typography') {
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay, duration: 0.5 }}
                className="break-inside-avoid mb-4"
              >
                <Card className="p-4 bg-card border-border/50 space-y-4">
                  <h4>{item.title}</h4>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <p className="font-mono-meta text-xs text-[#9CA3AF]">Wordmark • Space Grotesk</p>
                      <p className="font-wordmark text-2xl font-bold text-[#F5F5F5]">NEONVOID</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono-meta text-xs text-[#9CA3AF]">Interface &amp; Body • Figtree</p>
                      <p className="font-body text-sm text-[#D1D5DB]">Underground electronic music archive in Berlin&apos;s Kreuzberg.</p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-mono-meta text-xs text-[#9CA3AF]">Metadata • JetBrains Mono</p>
                      <p className="font-mono-meta text-xs text-[#00D4FF]">SELECTION 01 · DIGITAL · DEMO €24.99</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          }

          // Manifesto Card
          if (item.type === 'manifesto') {
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay, duration: 0.5 }}
                className="break-inside-avoid mb-4"
              >
                <Card className="p-5 bg-gradient-to-br from-card to-muted border-border/50 space-y-3">
                  <h4 className="text-[var(--neon-magenta)]">{item.title}</h4>
                  <div className="space-y-2">
                    {item.points.map((point, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-[var(--neon-blue)] mt-2 shrink-0" />
                        <p className="text-sm">{point}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            );
          }

          // Stat Card
          if (item.type === 'stat') {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay, duration: 0.5 }}
                className="break-inside-avoid mb-4"
              >
                <Card className="p-6 bg-gradient-to-br from-[var(--neon-blue)]/10 to-transparent border-[var(--neon-blue)]/20 text-center space-y-2">
                  <Icon className="w-8 h-8 mx-auto text-[var(--neon-blue)]" />
                  <h2 className="text-[var(--neon-blue)]">{item.value}</h2>
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                </Card>
              </motion.div>
            );
          }

          return null;
        })}
      </div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="text-center space-y-3 py-8"
      >
        <div className="flex items-center justify-center gap-2">
          <Badge variant="outline" className="border-[var(--neon-blue)]/30 text-[var(--neon-blue)] bg-[var(--neon-blue)]/10">
            Kreuzberg
          </Badge>
          <Badge variant="outline" className="border-[var(--neon-magenta)]/30 text-[var(--neon-magenta)] bg-[var(--neon-magenta)]/10">
            Berlin
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          NEONVOID • Where the underground meets the infinite
        </p>
      </motion.div>
    </div>
  );
}

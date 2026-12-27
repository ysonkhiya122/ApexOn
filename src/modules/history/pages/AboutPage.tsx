import React, { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/atoms/badge';
import { Link } from 'react-router-dom';
import {
  History,
  Trophy,
  Award,
  Zap,
  Fuel,
  Gauge,
  Shield,
  Clock,
  Flag,
  TrendingUp,
  Star,
  Target,
  Crown,
} from 'lucide-react';
import { PhotoGallery } from '../components/PhotoGallery';
import { HallOfFame } from '../components/HallOfFame';
import './about.scss';

interface TimelineEvent {
  year: string;
  title: string;
  description: string;
  era: 'Vintage' | 'Turbo' | 'Modern';
}

// Animated counter hook
function useCountUp(target: number, duration = 1500) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            setCount(Math.floor(progress * target));
            if (progress < 1) requestAnimationFrame(tick);
            else setCount(target);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

function StatCounter({
  target,
  suffix,
  icon: Icon,
  label,
}: {
  target: number;
  suffix: string;
  icon: React.ElementType;
  label: string;
}) {
  const { count, ref } = useCountUp(target);
  return (
    <div
      ref={ref}
      className="about-stats__item rounded-xl border border-slate-800 bg-slate-900/20 p-6 flex flex-col items-center gap-2"
    >
      <Icon className="text-red-500" size={28} />
      <div className="font-mono text-2xl font-black text-slate-100">
        {count}
        {suffix}
      </div>
      <div className="text-xs text-slate-400 uppercase tracking-widest font-semibold">{label}</div>
    </div>
  );
}

// Era comparison cards
const eraData = [
  {
    era: 'Vintage',
    period: '1950–1980',
    icon: Clock,
    color: '#f59e0b',
    description: 'Front-engine machines, brave men, and the birth of a global spectacle.',
    highlights: ['First championship 1950', 'Rear-engine revolution', 'Lotus ground effects'],
  },
  {
    era: 'Turbo',
    period: '1980–2013',
    icon: Zap,
    color: '#3b82f6',
    description: 'Explosive horsepower, legendary rivalries, and the arrival of electronics.',
    highlights: ['1.5L turbo era', 'Senna vs Prost', 'Active suspension'],
  },
  {
    era: 'Modern',
    period: '2014–Present',
    icon: Gauge,
    color: '#dc2626',
    description: 'Hybrid power, data-driven strategy, and the 2022 ground-effect reboot.',
    highlights: ['V6 hybrid era', 'Ground effect return', 'Sustainability push'],
  },
];

export const AboutPage: React.FC = () => {
  const [activeEra, setActiveEra] = useState<'All' | 'Vintage' | 'Turbo' | 'Modern'>('All');

  const milestones: TimelineEvent[] = [
    {
      year: '1950',
      title: 'The Inaugural Championship',
      description:
        'The first official F1 World Championship race takes place at Silverstone, England. Giuseppe Farina takes the crown.',
      era: 'Vintage',
    },
    {
      year: '1961',
      title: 'Rear-Engine Dominance',
      description:
        'Cooper leads the shift to rear-engine layouts, making lighter, more balanced cars the new standard.',
      era: 'Vintage',
    },
    {
      year: '1970',
      title: 'Aerodynamic Innovations',
      description:
        'Lotus introduces the iconic ground-effect concept, revolutionizing racecar downforce metrics exponentially.',
      era: 'Vintage',
    },
    {
      year: '1988',
      title: 'Senna vs Prost Rivalry',
      description:
        'McLaren-Honda captures 15 out of 16 GPs in a season fueled by aggressive engine limits and supreme internal competition.',
      era: 'Turbo',
    },
    {
      year: '2014',
      title: 'V6 Turbo Hybrid Era',
      description:
        'Shift from classic fuel formats into modern hybrid recovery setups. Mercedes begins unprecedented dominance.',
      era: 'Turbo',
    },
    {
      year: '2022',
      title: 'Return of Ground Effect',
      description:
        'Massive regulations remodel aiming to promote closer wheel-to-wheel battles across narrow street circuits.',
      era: 'Modern',
    },
    {
      year: '2026',
      title: 'New Horizons',
      description:
        'The sport enters a new era with expanded manufacturer involvement, sustainable fuels, and enhanced fan technology.',
      era: 'Modern',
    },
  ];

  const eras = [
    { id: 'All', name: 'Full Legacy' },
    { id: 'Vintage', name: 'Golden Years' },
    { id: 'Turbo', name: 'Forced Induction' },
    { id: 'Modern', name: 'Eco Hybrid' },
  ];

  const filteredMilestones =
    activeEra === 'All' ? milestones : milestones.filter((m) => m.era === activeEra);

  return (
    <div className="about-page mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 text-slate-100 space-y-12 pb-16">
      <div className="text-center space-y-3">
        <Badge variant="red" className="text-xs uppercase tracking-widest font-bold">
          SPORT CHRONOLOGY
        </Badge>
        <h1 className="text-4xl font-black italic tracking-tighter text-white sm:text-5xl uppercase">
          LEGACY OF SPEED
        </h1>
        <p className="mx-auto max-w-xl text-slate-400 text-sm sm:text-base">
          Formula 1 represents the absolute pinnacle of engineering persistence, courage, and
          aerodynamic breakthroughs. Explore the eras, the legends, and the moments that shaped the
          pinnacle of motorsport.
        </p>
      </div>

      {/* Animated Stats */}
      <div className="about-stats grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCounter target={10} suffix="+" icon={Trophy} label="Teams Competing" />
        <StatCounter target={24} suffix="" icon={Flag} label="Races per Season" />
        <StatCounter target={76} suffix="+ yrs" icon={History} label="Racing Heritage" />
        <StatCounter target={1000} suffix="+" icon={TrendingUp} label="All-Time Races" />
      </div>

      {/* Era Comparison */}
      <div>
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 mb-5">
          <Shield size={20} className="text-red-500" />
          Three Eras, One Pinnacle
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {eraData.map((era) => {
            const Icon = era.icon;
            return (
              <div
                key={era.era}
                className="rounded-xl border border-slate-800 bg-slate-900/30 p-5 backdrop-blur hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: era.color }}
                  />
                  <Icon size={20} style={{ color: era.color }} />
                  <div>
                    <h3 className="text-base font-extrabold text-slate-100">{era.era}</h3>
                    <span className="text-xs text-slate-500 font-mono">{era.period}</span>
                  </div>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed mb-3">{era.description}</p>
                <ul className="space-y-1.5">
                  {era.highlights.map((h, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-slate-300">
                      <Target size={12} className="text-slate-600" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline */}
      <div className="flex flex-wrap justify-center gap-2 border-b border-slate-800 pb-4">
        {eras.map((era) => (
          <button
            key={era.id}
            onClick={() => setActiveEra(era.id as any)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              activeEra === era.id
                ? 'bg-red-600 text-white'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100'
            }`}
          >
            {era.name}
          </button>
        ))}
      </div>

      <div className="relative border-l-2 border-slate-800 ml-4 md:ml-6 space-y-10 py-4">
        {filteredMilestones.map((item, idx) => (
          <div key={idx} className="relative pl-8 group">
            <div className="absolute -left-[9px] top-1.5 h-4 w-4 rounded-full border-2 border-slate-950 bg-red-600 group-hover:scale-125 transition-transform duration-200" />

            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 shadow-lg group-hover:border-slate-700 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-mono text-xl font-black text-red-500">{item.year}</span>
                <Badge variant="slate" className="text-xxs uppercase tracking-wider font-bold">
                  {item.era}
                </Badge>
              </div>
              <h3 className="text-base font-extrabold text-slate-100 mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Fun Facts Banner */}
      <div className="rounded-xl border border-slate-800 bg-gradient-to-r from-slate-900/60 to-slate-800/40 p-6 backdrop-blur">
        <div className="flex items-center gap-2 mb-4">
          <Star className="text-yellow-500" size={20} />
          <h2 className="text-lg font-bold text-slate-100 uppercase tracking-tight">
            Did You Know?
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: Fuel,
              text: 'F1 cars can accelerate from 0–200 km/h in under 7 seconds, generating over 5G of lateral force through corners.',
            },
            {
              icon: Gauge,
              text: 'A single F1 engine is assembled with over 5,000 parts and revs up to 15,000 RPM — a precision symphony.',
            },
            {
              icon: Crown,
              text: 'The total prize money distributed across a season exceeds $1.5 billion, making it the richest motorsport.',
            },
          ].map((fact, i) => {
            const Icon = fact.icon;
            return (
              <div
                key={i}
                className="rounded-lg bg-slate-950/50 border border-slate-800/60 p-4 flex gap-3"
              >
                <Icon size={22} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300 leading-relaxed">{fact.text}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        <PhotoGallery />
      </div>

      <div className="mt-12">
        <HallOfFame />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-slate-800/40">
        <Link to="/drivers">
          <button className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/30 px-4 py-2 text-sm text-slate-400 hover:text-red-400 transition-colors cursor-pointer">
            <Award size={16} className="text-red-500" />
            Explore Drivers
          </button>
        </Link>
        <Link to="/circuits">
          <button className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/30 px-4 py-2 text-sm text-slate-400 hover:text-red-400 transition-colors cursor-pointer">
            <History size={16} className="text-red-500" />
            Visit Circuits
          </button>
        </Link>
        <Link to="/games">
          <button className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/30 px-4 py-2 text-sm text-slate-400 hover:text-red-400 transition-colors cursor-pointer">
            <TrendingUp size={16} className="text-red-500" />
            Play Games
          </button>
        </Link>
      </div>
    </div>
  );
};

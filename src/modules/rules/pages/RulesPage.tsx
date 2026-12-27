import React, { useState } from 'react';
import { Badge } from '@/components/atoms/badge';
import {
  ShieldCheck,
  HelpCircle,
  AlertCircle,
  Sparkles,
  Trophy,
  Gauge,
  Disc,
  Clock,
  Wrench,
  Flag,
  Timer,
  Swords,
  Coins,
  Zap,
} from 'lucide-react';
import './rules.scss';

interface Rule {
  id: string;
  category: 'Sporting' | 'Technical' | 'Safety';
  title: string;
  summary: string;
  details: string[];
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const POINTS_TABLE = [
  { pos: 1, points: 25, color: '#eab308' },
  { pos: 2, points: 18, color: '#94a3b8' },
  { pos: 3, points: 15, color: '#b45309' },
  { pos: 4, points: 12, color: '#64748b' },
  { pos: 5, points: 10, color: '#64748b' },
  { pos: 6, points: 8, color: '#64748b' },
  { pos: 7, points: 6, color: '#64748b' },
  { pos: 8, points: 4, color: '#64748b' },
  { pos: 9, points: 2, color: '#64748b' },
  { pos: 10, points: 1, color: '#64748b' },
];

const TIRE_COMPOUNDS = [
  { name: 'Soft', color: '#ef4444', grip: 'High', wear: 'Fast' },
  { name: 'Medium', color: '#eab308', grip: 'Balanced', wear: 'Balanced' },
  { name: 'Hard', color: '#f1f5f9', grip: 'Lower', wear: 'Slow' },
];

const RACE_WEEKEND = [
  { day: 'Friday', sessions: 'Practice 1 & Practice 2', icon: Gauge },
  { day: 'Saturday', sessions: 'Practice 3 & Qualifying', icon: Clock },
  { day: 'Sunday', sessions: 'Warm-up & Grand Prix', icon: Flag },
];

export const RulesPage: React.FC = () => {
  const [selectedCat, setSelectedCat] = useState<'All' | 'Sporting' | 'Technical' | 'Safety'>(
    'All'
  );
  const [expandedRule, setExpandedRule] = useState<string | null>(null);

  const rulebook: Rule[] = [
    {
      id: 'pts',
      category: 'Sporting',
      title: 'Point Allocation Breakdown',
      summary:
        'Only the leading 10 finishers earn standard grand prix points, plus a fastest-lap bonus.',
      details: [
        '1st Place: 25 pts | 2nd Place: 18 pts | 3rd Place: 15 pts',
        '4th: 12 pts | 5th: 10 pts | 6th: 8 pts | 7th: 6 pts | 8th: 4 pts | 9th: 2 pts | 10th: 1 pt',
        'Fastest Lap Bonus: 1 extra point awarded if the driver finishes in the top 10.',
        "Points are the sole determinant of both the Drivers' and Constructors' Championships.",
        'In a tie, countback on number of wins, then 2nd places, then 3rd places decides the title.',
      ],
      icon: Trophy,
    },
    {
      id: 'qualifying',
      category: 'Sporting',
      title: 'Qualifying Format',
      summary: "A three-stage knockout session sets Sunday's starting grid.",
      details: [
        'Q1: All 20 cars race; the slowest 5 are eliminated and start from the back.',
        'Q2: The remaining 15 cars race; the slowest 5 are eliminated and start from positions 11-15.',
        'Q3: The final 10 cars battle for pole position and the top 10 grid slots.',
        'Each session is a timed sprint to set the fastest lap, with tire and fuel constraints.',
      ],
      icon: Timer,
    },
    {
      id: 'race',
      category: 'Sporting',
      title: 'Race Distance & Duration',
      summary: 'Grands Prix are capped by laps and a two-hour maximum.',
      details: [
        'A race consists of a set number of laps around the circuit, typically 50-70 laps.',
        'The total race time must not exceed two hours; the clock stops if a red flag is shown.',
        'Drivers must complete the full race distance under the safety car within a defined lap window.',
        'The race is won by the first driver to complete the scheduled number of laps.',
      ],
      icon: Flag,
    },
    {
      id: 'tire',
      category: 'Technical',
      title: 'Tire Compound Regulations',
      summary: 'Pirelli supplies three dry compounds each weekend with mandatory usage rules.',
      details: [
        'Pirelli distributes 3 dry compounds each weekend: Soft, Medium, and Hard.',
        'Drivers must use at least two different compounds during a dry race (mandatory two-stop rule).',
        'Each driver gets a fixed allocation of tire sets for the weekend based on the compound mix.',
        'Wet weather tires bypass compound selection limits and are used when conditions require.',
      ],
      icon: Disc,
    },
    {
      id: 'budget',
      category: 'Technical',
      title: 'Financial Cost Cap',
      summary: 'Restricting annual team expenditure to secure a level playing field.',
      details: [
        'Total seasonal spending is capped to keep competition balanced across the grid.',
        'The cap excludes driver wages, marketing funds, and certain administrative costs.',
        'Teams must submit detailed accounts; breaches bring point deductions and financial penalties.',
        'The cap is a cornerstone of the modern regulatory era, narrowing the gap between top and mid-field teams.',
      ],
      icon: Coins,
    },
    {
      id: 'drs',
      category: 'Technical',
      title: 'Drag Reduction System (DRS)',
      summary: 'An adjustable rear wing that boosts speed on straights to encourage overtaking.',
      details: [
        'DRS opens a flap in the rear wing to reduce drag and increase straight-line speed.',
        'It activates only when a driver is within one second of the car ahead at detection points.',
        'Drivers may use DRS in qualifying and the race, but only when the gap condition is met.',
        'The system is designed to promote closer racing and more overtaking opportunities.',
      ],
      icon: Zap,
    },
    {
      id: 'penalties',
      category: 'Sporting',
      title: 'Drive-Through & Grid Penalties',
      summary: 'Standardized enforcement policies for on-track infractions and rule breaches.',
      details: [
        '5-second or 10-second stop-and-go penalties are served inside the pitbox during a pit stop.',
        'Drive-through penalties require the driver to enter the pits and drive through without stopping.',
        'Engine-part replacements beyond the legal quota trigger grid-drop penalties.',
        'Time penalties, point deductions, and disqualifications are applied for serious offenses.',
      ],
      icon: Swords,
    },
    {
      id: 'safety-car',
      category: 'Safety',
      title: 'Safety Car & Red Flag Procedures',
      summary: 'Protocols that manage the field when track conditions become unsafe.',
      details: [
        'The safety car is deployed to bunch up the field during incidents, rebuilding gaps safely.',
        'Overtaking is prohibited while the safety car is active; drivers must hold position.',
        'A red flag completely stops the session for major incidents, with a restart procedure to follow.',
        'When the green flag is shown, racing resumes and the safety car returns to the pits.',
      ],
      icon: ShieldCheck,
    },
    {
      id: 'pitstops',
      category: 'Sporting',
      title: 'Pit Stop Rules',
      summary: 'Controlled refueling and tire changes within strict operational limits.',
      details: [
        'Teams execute tire changes during pit stops, with a crew operating over a defined area.',
        'Refueling is regulated and monitored; the pit lane has a strict speed limit.',
        'Unsafe releases (car leaving the pits dangerously) result in penalties.',
        'The pit stop window is influenced by tire regulations and strategic race planning.',
      ],
      icon: Wrench,
    },
    {
      id: 'engine',
      category: 'Technical',
      title: 'Power Unit Regulations',
      summary: 'Limits on engine components to control costs and ensure reliability.',
      details: [
        'Each driver has a limited number of power unit components (engine, turbo, MGU-K, MGU-H, etc.).',
        'Using a component beyond the allocation triggers grid-drop penalties.',
        'The hybrid era blends a 1.6L V6 turbo engine with two energy recovery systems.',
        'Reliability is balanced against the need for performance within the component budget.',
      ],
      icon: Gauge,
    },
  ];

  const filteredRules =
    selectedCat === 'All' ? rulebook : rulebook.filter((r) => r.category === selectedCat);

  return (
    <div className="f1-rules mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 text-slate-100 space-y-10 pb-16">
      <div className="space-y-2">
        <h1 className="text-3xl font-black tracking-tight uppercase text-red-500 flex items-center gap-2">
          <ShieldCheck size={32} />
          Rules
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl">
          A comprehensive guide to the regulations that define modern Formula 1 — from the scoring
          system and qualifying format to tire rules, the cost cap, and safety procedures. Built to
          make the sport easy to understand.
        </p>
      </div>

      {/* ===== Points Allocation Infographic ===== */}
      <section className="f1-rules__infographic rounded-xl border border-slate-800 bg-slate-900/30 p-6">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-1">
          <Trophy size={20} className="text-yellow-400" />
          Points System
        </h2>
        <p className="text-slate-400 text-xs mb-5">
          The top 10 finishers score points. The fastest lap earns an extra point if you finish in
          the top 10.
        </p>
        <div className="f1-rules__points-grid">
          {POINTS_TABLE.map((p) => (
            <div key={p.pos} className="f1-rules__points-cell">
              <div className="f1-rules__points-bar" style={{ background: p.color }} />
              <span className="f1-rules__points-pos">{p.pos}</span>
              <span className="f1-rules__points-val">{p.points}</span>
            </div>
          ))}
        </div>
        <div className="f1-rules__points-note mt-4 text-xs text-slate-500">
          +1 pt for the fastest lap (must finish in the top 10)
        </div>
      </section>

      {/* ===== Tire Compounds Infographic ===== */}
      <section className="f1-rules__infographic rounded-xl border border-slate-800 bg-slate-900/30 p-6">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-1">
          <Disc size={20} className="text-red-500" />
          Tire Compounds
        </h2>
        <p className="text-slate-400 text-xs mb-5">
          Three dry compounds are available each weekend. Drivers must use at least two different
          compounds in a dry race.
        </p>
        <div className="f1-rules__tires-grid">
          {TIRE_COMPOUNDS.map((t) => (
            <div key={t.name} className="f1-rules__tire-card">
              <div className="f1-rules__tire-dot" style={{ background: t.color }} />
              <span className="f1-rules__tire-name">{t.name}</span>
              <span className="f1-rules__tire-grip">{t.grip} grip</span>
              <span className="f1-rules__tire-wear">{t.wear} wear</span>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Race Weekend Infographic ===== */}
      <section className="f1-rules__infographic rounded-xl border border-slate-800 bg-slate-900/30 p-6">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 mb-1">
          <Clock size={20} className="text-blue-400" />
          Race Weekend Format
        </h2>
        <p className="text-slate-400 text-xs mb-5">
          A standard three-day weekend builds from practice to the Sunday grand prix.
        </p>
        <div className="f1-rules__weekend-grid">
          {RACE_WEEKEND.map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.day} className="f1-rules__weekend-card">
                <div className="f1-rules__weekend-day">{r.day}</div>
                <Icon size={22} className="text-red-500 mb-2" />
                <div className="f1-rules__weekend-sessions">{r.sessions}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===== Category Filter ===== */}
      <div className="flex gap-2 bg-slate-900 border border-slate-800 p-1 rounded-lg w-fit">
        {(['All', 'Sporting', 'Technical', 'Safety'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setSelectedCat(cat);
              setExpandedRule(null);
            }}
            className={`rounded-md px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              selectedCat === cat
                ? 'bg-red-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ===== Rule Cards ===== */}
      <div className="space-y-4">
        {filteredRules.map((rule) => {
          const RuleIcon = rule.icon;
          const isExpanded = expandedRule === rule.id;
          return (
            <div
              key={rule.id}
              className={`rounded-xl border border-slate-800 bg-slate-900/30 overflow-hidden transition-all ${
                isExpanded
                  ? 'border-red-500/40 bg-slate-900/50 shadow-red-500/5 shadow-md'
                  : 'hover:border-slate-700'
              }`}
            >
              <button
                onClick={() => setExpandedRule(isExpanded ? null : rule.id)}
                className="w-full flex items-center justify-between p-5 text-left cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="f1-rules__rule-icon">
                    <RuleIcon size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge
                        variant={
                          rule.category === 'Sporting'
                            ? 'blue'
                            : rule.category === 'Technical'
                              ? 'yellow'
                              : 'red'
                        }
                        className="font-bold text-xxs"
                      >
                        {rule.category}
                      </Badge>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-100">{rule.title}</h3>
                    <p className="text-slate-400 text-xs mt-0.5">{rule.summary}</p>
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-800 border border-slate-700/60 text-slate-400 text-xs font-bold uppercase tracking-widest font-mono">
                  {isExpanded ? 'Collapse' : 'Expand'}
                </div>
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-800/60 bg-slate-950/20">
                  <h4 className="text-xs font-black tracking-widest text-red-400 uppercase mb-3 flex items-center gap-1.5">
                    <Sparkles size={14} /> Comprehensive Details
                  </h4>
                  <ul className="space-y-2">
                    {rule.details.map((detail, dIdx) => (
                      <li
                        key={dIdx}
                        className="flex items-start gap-2 text-sm text-slate-300 leading-relaxed"
                      >
                        <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={14} />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-xl bg-blue-500/5 border border-blue-500/20 p-4 flex gap-3 text-sm text-slate-300">
        <HelpCircle className="text-blue-400 flex-shrink-0 mt-0.5" size={18} />
        <p>
          Need targeted specifics? Open the floating AI Chatbot Dock at the lower viewport corner to
          clarify standard sporting inquiries efficiently.
        </p>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { Link } from 'react-router-dom';
import { addPoints, markQuizCompleted } from '../../../store/slices/fanProfileSlice';
import { Button } from '@/components/atoms/button';
import {
  Gamepad2,
  CheckCircle2,
  XCircle,
  Award,
  Zap,
  Trophy,
  Flag,
  Timer,
  Users,
  TrendingUp,
  Brain,
  Flame,
  Sparkles,
} from 'lucide-react';
import './games.scss';

interface Question {
  id: number;
  text: string;
  options: string[];
  correct: number;
  explanation: string;
}

// ---- Quiz 1: General Knowledge ----
const triviaQuestions: Question[] = [
  {
    id: 1,
    text: "Which driver has won the most World Drivers' Championships?",
    options: ['Lewis Hamilton', 'Sebastian Vettel', 'Max Verstappen', 'Fernando Alonso'],
    correct: 0,
    explanation: 'Lewis Hamilton shares the all-time record of 7 titles with Michael Schumacher.',
  },
  {
    id: 2,
    text: 'How many teams typically compete on a modern F1 grid?',
    options: ['8 Teams', '10 Teams', '12 Teams', '15 Teams'],
    correct: 1,
    explanation:
      'Since 2022, the F1 grid has featured 10 teams (20 drivers), a format set to continue through 2026 and beyond.',
  },
  {
    id: 3,
    text: 'What does a yellow flag typically indicate?',
    options: ['Full Speed', 'Pitlane Open', 'Danger / Slow Down', 'Race Canceled'],
    correct: 2,
    explanation:
      'A yellow flag warns drivers of a hazard on the track — they must slow down and cannot overtake.',
  },
  {
    id: 4,
    text: 'Which circuit is known as the "Jewel in the Crown" of F1?',
    options: ['Monaco', 'Monza', 'Silverstone', 'Suzuka'],
    correct: 0,
    explanation:
      'Monaco is the most prestigious and challenging street circuit on the calendar, held since 1929.',
  },
  {
    id: 5,
    text: 'What is the maximum number of engines a driver can use per season?',
    options: ['3', '4', '6', '8'],
    correct: 1,
    explanation:
      'Drivers are limited to 4 power units per season under current regulations, with penalties for exceeding the allocation.',
  },
];

// ---- Quiz 2: Pit Strategy ----
const strategyQuestions: Question[] = [
  {
    id: 1,
    text: 'Lap 45/50: A sudden downpour hits Sector 2. You are running P3 on worn Soft tires. What is the best call?',
    options: [
      'Box for Intermediate tires',
      'Stay out on Softs and defend',
      'Box for Full Wets',
      'Push hard for one more lap then box',
    ],
    correct: 0,
    explanation:
      'Intermediates are the right choice for a sudden downpour — they handle standing water while still providing grip on drier sections.',
  },
  {
    id: 2,
    text: 'Your rival just pitted for fresh Softs on lap 30 of 50. You are on Mediums with 20 laps of life left. You are leading. What do you do?',
    options: [
      'Stay out and manage the gap',
      'Immediately box for new Softs',
      'Back off and let them pass',
      'Ignore the situation',
    ],
    correct: 0,
    explanation:
      'Staying out and managing tire degradation versus the fresher tires is a proven strategy to defend the lead.',
  },
  {
    id: 3,
    text: 'Under safety car conditions, what is the main strategic advantage of pitting?',
    options: [
      'Free pit stop — no time lost under SC',
      'Telemetry data collection',
      'Tire pressure adjustment only',
      'No real advantage',
    ],
    correct: 0,
    explanation:
      'Pit stops under safety car conditions are nearly free in terms of lost track time, making it the optimal moment to change tires.',
  },
];

// ---- Driver Matchup ----
interface Matchup {
  id: number;
  driverA: string;
  driverAId: string;
  driverB: string;
  driverBId: string;
  statLabel: string;
  statA: string;
  statB: string;
}

const matchups: Matchup[] = [
  {
    id: 1,
    driverA: 'Max Verstappen',
    driverAId: 'verstappen',
    driverB: 'Lewis Hamilton',
    driverBId: 'hamilton',
    statLabel: 'Most Wins',
    statA: '63+',
    statB: '105',
  },
  {
    id: 2,
    driverA: 'Charles Leclerc',
    driverAId: 'leclerc',
    driverB: 'Lando Norris',
    driverBId: 'norris',
    statLabel: 'Career Poles',
    statA: '27+',
    statB: '18+',
  },
  {
    id: 3,
    driverA: 'Fernando Alonso',
    driverAId: 'alonso',
    driverB: 'Lewis Hamilton',
    driverBId: 'hamilton',
    statLabel: 'World Titles',
    statA: '2',
    statB: '7',
  },
];

const GameCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({
  title,
  icon,
  children,
}) => (
  <div className="game-card">
    <div className="game-card__header">
      <span className="game-card__icon">{icon}</span>
      <h2 className="game-card__title">{title}</h2>
    </div>
    <div className="game-card__body">{children}</div>
  </div>
);

export const GamesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const completedQuizzes = useAppSelector((state) => state.fanProfile.completedQuizzes);

  // --- Quiz 1 state ---
  const [triviaIdx, setTriviaIdx] = useState(0);
  const [triviaSelected, setTriviaSelected] = useState<number | null>(null);
  const [triviaAnswered, setTriviaAnswered] = useState(false);
  const [triviaScore, setTriviaScore] = useState(0);
  const [triviaDone, setTriviaDone] = useState(false);

  // --- Quiz 2 state ---
  const [stratIdx, setStratIdx] = useState(0);
  const [stratSelected, setStratSelected] = useState<number | null>(null);
  const [stratAnswered, setStratAnswered] = useState(false);
  const [stratScore, setStratScore] = useState(0);
  const [stratDone, setStratDone] = useState(false);

  // --- Matchup state ---
  const [matchupResult, setMatchupResult] = useState<'a' | 'b' | null>(null);
  const [matchupScore, setMatchupScore] = useState(0);

  // --- Strategy scenario state ---
  const [scenarioResult, setScenarioResult] = useState<null | {
    correct: boolean;
    message: string;
  }>(null);

  const handleTriviaSelect = (idx: number) => {
    if (triviaAnswered) return;
    setTriviaSelected(idx);
  };

  const handleTriviaConfirm = () => {
    if (triviaSelected === null) return;
    setTriviaAnswered(true);
    if (triviaSelected === triviaQuestions[triviaIdx].correct) {
      setTriviaScore((prev) => prev + 1);
    }
  };

  const handleTriviaNext = () => {
    if (triviaIdx < triviaQuestions.length - 1) {
      setTriviaIdx((prev) => prev + 1);
      setTriviaSelected(null);
      setTriviaAnswered(false);
    } else {
      setTriviaDone(true);
      dispatch(addPoints(triviaScore * 50));
      dispatch(markQuizCompleted('trivia_1'));
    }
  };

  const restartTrivia = () => {
    setTriviaIdx(0);
    setTriviaSelected(null);
    setTriviaAnswered(false);
    setTriviaScore(0);
    setTriviaDone(false);
  };

  const handleStratSelect = (idx: number) => {
    if (stratAnswered) return;
    setStratSelected(idx);
  };

  const handleStratConfirm = () => {
    if (stratSelected === null) return;
    setStratAnswered(true);
    if (stratSelected === strategyQuestions[stratIdx].correct) {
      setStratScore((prev) => prev + 1);
    }
  };

  const handleStratNext = () => {
    if (stratIdx < strategyQuestions.length - 1) {
      setStratIdx((prev) => prev + 1);
      setStratSelected(null);
      setStratAnswered(false);
    } else {
      setStratDone(true);
      dispatch(addPoints(stratScore * 60));
      dispatch(markQuizCompleted('trivia_2'));
    }
  };

  const restartStrat = () => {
    setStratIdx(0);
    setStratSelected(null);
    setStratAnswered(false);
    setStratScore(0);
    setStratDone(false);
  };

  const handleMatchup = (choice: 'a' | 'b', statA: string, statB: string) => {
    if (matchupResult) return;
    setMatchupResult(choice);
    // Compare numeric values (strip non-digits)
    const aNum = parseInt(statA.replace(/[^0-9]/g, '') || '0', 10);
    const bNum = parseInt(statB.replace(/[^0-9]/g, '') || '0', 10);
    if ((choice === 'a' && aNum >= bNum) || (choice === 'b' && bNum > aNum)) {
      setMatchupScore((prev) => prev + 1);
    }
    setTimeout(() => {
      setMatchupResult(null);
    }, 1200);
  };

  const handleScenario = (choice: { text: string; correct: boolean }) => {
    if (scenarioResult) return;
    const message = choice.correct
      ? 'Outstanding call! Secured the podium seamlessly.'
      : 'Tough break. Grid positions compromised.';
    setScenarioResult({ correct: choice.correct, message });
    if (choice.correct) {
      dispatch(addPoints(25));
    }
    setTimeout(() => setScenarioResult(null), 2000);
  };

  const isTriviaTaken = completedQuizzes.includes('trivia_1');
  const isStratTaken = completedQuizzes.includes('trivia_2');

  const renderAnswerStyle = (
    optIdx: number,
    selected: number | null,
    answered: boolean,
    correct: number
  ) => {
    let style = 'border-slate-800 bg-slate-950 hover:bg-slate-800/60 text-slate-300';
    if (selected === optIdx) style = 'border-red-600 bg-slate-900 text-red-400 font-semibold';
    if (answered) {
      if (optIdx === correct)
        style = 'border-emerald-600 bg-emerald-950/20 text-emerald-400 font-bold';
      else if (selected === optIdx) style = 'border-rose-600 bg-rose-950/20 text-rose-400';
    }
    return style;
  };

  return (
    <div className="games-page mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 text-slate-100 space-y-8 pb-16">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
        <Gamepad2 className="text-red-500 flex-shrink-0" size={32} />
        <div>
          <h1 className="text-3xl font-extrabold uppercase tracking-tight text-white">
            Daily Fan Arcade
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Test your racing IQ, call the right strategy, and battle rivals for XP.
          </p>
        </div>
      </div>

      {/* QUIZ 1: General Knowledge */}
      <GameCard title="General Knowledge Quiz" icon={<Brain className="text-red-500" size={22} />}>
        {isTriviaTaken && !triviaDone && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 flex items-center gap-2 text-sm text-emerald-400 mb-4">
            <CheckCircle2 className="flex-shrink-0" size={16} />
            <span>You've completed this quiz! Practice again to sharpen your skills.</span>
          </div>
        )}

        {triviaDone ? (
          <div className="text-center py-6 space-y-4">
            <Award className="text-yellow-500 mx-auto" size={48} />
            <h2 className="text-2xl font-black text-slate-100">Quiz Completed!</h2>
            <p className="text-slate-400">
              You scored{' '}
              <span className="text-red-500 font-extrabold font-mono text-xl">{triviaScore}</span>{' '}
              out of {triviaQuestions.length}.
            </p>
            <div className="font-semibold text-emerald-400 flex items-center justify-center gap-1">
              <Zap size={16} /> +{triviaScore * 50} XP added to profile!
            </div>
            <Button onClick={restartTrivia} variant="primary" className="mt-4">
              Try Again
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold tracking-wider">
              <span className="flex items-center gap-1">
                <Brain size={12} /> GENERAL KNOWLEDGE
              </span>
              <span>
                QUESTION {triviaIdx + 1} OF {triviaQuestions.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-red-600 transition-all duration-300"
                  style={{ width: `${(triviaIdx / triviaQuestions.length) * 100}%` }}
                />
              </div>
              <span className="font-mono text-xs text-slate-500">Score: {triviaScore}</span>
            </div>

            <h2 className="text-lg font-bold text-slate-100">{triviaQuestions[triviaIdx].text}</h2>

            <div className="grid grid-cols-1 gap-3">
              {triviaQuestions[triviaIdx].options.map((opt, oIdx) => (
                <button
                  key={oIdx}
                  onClick={() => handleTriviaSelect(oIdx)}
                  disabled={triviaAnswered}
                  className={`w-full flex items-center justify-between rounded-lg border p-4 text-left text-sm transition-all cursor-pointer ${renderAnswerStyle(
                    oIdx,
                    triviaSelected,
                    triviaAnswered,
                    triviaQuestions[triviaIdx].correct
                  )}`}
                >
                  <span>{opt}</span>
                  {triviaAnswered && oIdx === triviaQuestions[triviaIdx].correct && (
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  )}
                  {triviaAnswered &&
                    oIdx === triviaSelected &&
                    oIdx !== triviaQuestions[triviaIdx].correct && (
                      <XCircle size={16} className="text-rose-400" />
                    )}
                </button>
              ))}
            </div>

            {triviaAnswered && (
              <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-3 text-xs text-slate-400 leading-relaxed">
                <span className="font-bold text-slate-300">Explanation: </span>
                {triviaQuestions[triviaIdx].explanation}
              </div>
            )}

            <div className="flex justify-end pt-2">
              {!triviaAnswered ? (
                <Button
                  onClick={handleTriviaConfirm}
                  disabled={triviaSelected === null}
                  variant="primary"
                >
                  Confirm Answer
                </Button>
              ) : (
                <Button onClick={handleTriviaNext} variant="secondary">
                  {triviaIdx === triviaQuestions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                </Button>
              )}
            </div>
          </div>
        )}
      </GameCard>

      {/* QUIZ 2: Pit Strategy */}
      <GameCard title="Pit Strategy Quiz" icon={<TrendingUp className="text-red-500" size={22} />}>
        {isStratTaken && !stratDone && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 flex items-center gap-2 text-sm text-emerald-400 mb-4">
            <CheckCircle2 className="flex-shrink-0" size={16} />
            <span>Strategy quiz completed! Take it again to master the pitwall.</span>
          </div>
        )}

        {stratDone ? (
          <div className="text-center py-6 space-y-4">
            <Trophy className="text-yellow-500 mx-auto" size={48} />
            <h2 className="text-2xl font-black text-slate-100">Strategy Master!</h2>
            <p className="text-slate-400">
              You scored{' '}
              <span className="text-red-500 font-extrabold font-mono text-xl">{stratScore}</span>{' '}
              out of {strategyQuestions.length}.
            </p>
            <div className="font-semibold text-emerald-400 flex items-center justify-center gap-1">
              <Zap size={16} /> +{stratScore * 60} XP added to profile!
            </div>
            <Button onClick={restartStrat} variant="primary" className="mt-4">
              Try Again
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-400 font-bold tracking-wider">
              <span className="flex items-center gap-1">
                <TrendingUp size={12} /> PIT STRATEGY
              </span>
              <span>
                QUESTION {stratIdx + 1} OF {strategyQuestions.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-red-600 transition-all duration-300"
                  style={{ width: `${(stratIdx / strategyQuestions.length) * 100}%` }}
                />
              </div>
              <span className="font-mono text-xs text-slate-500">Score: {stratScore}</span>
            </div>

            <h2 className="text-lg font-bold text-slate-100">{strategyQuestions[stratIdx].text}</h2>

            <div className="grid grid-cols-1 gap-3">
              {strategyQuestions[stratIdx].options.map((opt, oIdx) => (
                <button
                  key={oIdx}
                  onClick={() => handleStratSelect(oIdx)}
                  disabled={stratAnswered}
                  className={`w-full flex items-center justify-between rounded-lg border p-4 text-left text-sm transition-all cursor-pointer ${renderAnswerStyle(
                    oIdx,
                    stratSelected,
                    stratAnswered,
                    strategyQuestions[stratIdx].correct
                  )}`}
                >
                  <span>{opt}</span>
                  {stratAnswered && oIdx === strategyQuestions[stratIdx].correct && (
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  )}
                  {stratAnswered &&
                    oIdx === stratSelected &&
                    oIdx !== strategyQuestions[stratIdx].correct && (
                      <XCircle size={16} className="text-rose-400" />
                    )}
                </button>
              ))}
            </div>

            {stratAnswered && (
              <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-3 text-xs text-slate-400 leading-relaxed">
                <span className="font-bold text-slate-300">Explanation: </span>
                {strategyQuestions[stratIdx].explanation}
              </div>
            )}

            <div className="flex justify-end pt-2">
              {!stratAnswered ? (
                <Button
                  onClick={handleStratConfirm}
                  disabled={stratSelected === null}
                  variant="primary"
                >
                  Confirm Answer
                </Button>
              ) : (
                <Button onClick={handleStratNext} variant="secondary">
                  {stratIdx === strategyQuestions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                </Button>
              )}
            </div>
          </div>
        )}
      </GameCard>

      {/* DRIVER MATCHUP */}
      <GameCard title="Driver Showdown" icon={<Flame className="text-red-500" size={22} />}>
        <p className="text-xs text-slate-400 mb-4">
          Pick the driver with the better statistic. Get it right to earn XP.
        </p>

        {matchupResult === null ? (
          <div className="space-y-3">
            {matchups.map((m) => (
              <div key={m.id} className="space-y-2">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles size={12} className="text-yellow-500" />
                  {m.statLabel}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleMatchup('a', m.statA, m.statB)}
                    className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 text-left hover:border-red-600 transition-colors cursor-pointer group"
                  >
                    <div className="font-bold text-slate-100 group-hover:text-red-400 text-sm">
                      {m.driverA}
                    </div>
                    <div className="font-mono text-2xl font-black text-red-500 mt-1">{m.statA}</div>
                  </button>
                  <div className="flex items-center justify-center text-slate-600">
                    <Flame size={20} />
                  </div>
                  <button
                    onClick={() => handleMatchup('b', m.statA, m.statB)}
                    className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 text-left hover:border-red-600 transition-colors cursor-pointer group"
                  >
                    <div className="font-bold text-slate-100 group-hover:text-red-400 text-sm">
                      {m.driverB}
                    </div>
                    <div className="font-mono text-2xl font-black text-red-500 mt-1">{m.statB}</div>
                  </button>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-center pt-2">
              <span className="font-mono text-sm text-emerald-400">
                {matchupScore > 0 ? `+${matchupScore}0 XP earned!` : 'Pick a side to battle!'}
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 space-y-3">
            <div className="text-2xl font-black text-slate-100">
              {matchupResult === 'a' ? matchups[0].driverA : matchups[0].driverB} leads!
            </div>
            <p className="text-sm text-slate-400">
              {matchupScore > 0 ? 'Correct call! +10 XP' : 'Try again'}
            </p>
          </div>
        )}
      </GameCard>

      {/* PIT STRATEGY SCENARIO */}
      <GameCard title="Pit Wall Simulator" icon={<Users className="text-red-500" size={22} />}>
        <div className="rounded-lg bg-slate-950 p-4 border border-slate-800/80">
          <div className="flex items-center gap-1.5 mb-2">
            <Timer size={13} className="text-red-500" />
            <span className="text-xxs font-black text-slate-400 uppercase tracking-wider">
              Scenario
            </span>
          </div>
          <p className="text-sm font-semibold text-slate-200">
            Lap 45/50: A sudden downpour hits Sector 2. You are running P3 on worn Soft tires. Make
            the call!
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2">
            {[
              { text: 'Box for Intermediate tires.', correct: true },
              { text: 'Stay out on Softs and defend.', correct: false },
              { text: 'Box for Full Wets.', correct: false },
            ].map((choice, cIdx) => (
              <button
                key={cIdx}
                onClick={() => handleScenario(choice)}
                disabled={scenarioResult !== null}
                className="text-left text-xs bg-slate-900 border border-slate-800 hover:border-red-500 p-3 rounded transition-all cursor-pointer text-slate-300 hover:text-white disabled:opacity-50"
              >
                {choice.text}
              </button>
            ))}
          </div>

          {scenarioResult && (
            <div
              className={`mt-3 rounded-lg p-3 text-sm font-semibold ${
                scenarioResult.correct
                  ? 'bg-emerald-950/30 border border-emerald-600 text-emerald-400'
                  : 'bg-rose-950/30 border border-rose-600 text-rose-400'
              }`}
            >
              {scenarioResult.message}
              {scenarioResult.correct && ' (+25 XP)'}
            </div>
          )}
        </div>
      </GameCard>

      {/* XP SUMMARY */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-slate-800/40">
        <Link to="/standings">
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/30 px-4 py-2 text-sm">
            <Trophy size={16} className="text-yellow-500" />
            <span className="text-slate-400">Check your fan profile</span>
          </div>
        </Link>
        <Link to="/drivers">
          <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/30 px-4 py-2 text-sm">
            <Flag size={16} className="text-red-500" />
            <span className="text-slate-400">Browse the driver grid</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

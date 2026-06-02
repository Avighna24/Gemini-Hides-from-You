/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Users, Trophy, MapPin, Loader2, RefreshCw, Eye, EyeOff, Target, Compass, Globe, Clock, Sun, Moon, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Player } from '../types';
import StreetView from './StreetView';
import { ZONES } from '../constants';

const ADJECTIVES = ['Sneaky', 'Hidden', 'Clever', 'Swift', 'Silent', 'Shadowy', 'Mystic', 'Brave', 'Wandering', 'Lost', 'Curious', 'Invisible', 'Phantom', 'Ghostly'];
const NOUNS = ['Fox', 'Dragon', 'Owl', 'Ninja', 'Ghost', 'Seeker', 'Hunter', 'Panda', 'Tiger', 'Wolf', 'Panther', 'Falcon', 'Raven', 'Leopard'];

function generateName() {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj} ${noun}`;
}

const EMOJIS = ['🙈', '🥶', '🔥', '🏃💨', '👀', '🤫'];

export default function GameSidebar() {
  const { gameState, playerId, joinGame, startGame, resetGame, setZone, sendReaction, timeLeft, theme, setTheme, finishRoundEarly, jumpToNextRound } = useGame();
  const [hasJoined, setHasJoined] = useState(false);
  const [dismissSuccessPrompt, setDismissSuccessPrompt] = useState(false);

  useEffect(() => {
    setDismissSuccessPrompt(false);
  }, [gameState?.round]);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const generatedName = generateName();
    const success = await joinGame(generatedName);
    if (success) {
      setHasJoined(true);
    }
  };

  const currentPlayer = gameState?.players[playerId || ''];
  const hiderName = gameState?.hiderId ? gameState.players[gameState.hiderId]?.name : 'Unknown';

  // Sort players by best score (lowest distance)
  const sortedPlayers = gameState
    ? (Object.values(gameState.players) as Player[])
      .filter(p => p.role === 'seeker')
      .sort((a, b) => a.score - b.score)
    : [];

  const showStreetView = gameState?.hiderLocation && (gameState.status === 'seeking' || gameState.status === 'finished');

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Header */}
      <div className="p-6 border-b border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors duration-300 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-blue-400 dark:to-cyan-400 flex items-center gap-2 font-display">
            <MapPin className="text-blue-600 dark:text-blue-400 w-8 h-8" />
            GeoSeeker
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
            Round {gameState?.round || 1}
          </p>
        </div>

        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-3 rounded-2xl border border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-200 active:scale-95 flex items-center justify-center shadow-sm"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-500 fill-amber-500" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-600 fill-indigo-100" />
          )}
        </button>
      </div>

      {/* Game Status Banner */}
      {gameState && gameState.status !== 'waiting' && (
        <div className={`px-6 py-5 text-white shadow-inner transition-colors duration-500
          ${gameState?.status === 'hiding' ? 'bg-amber-500' : ''}
          ${gameState?.status === 'seeking' ? 'bg-blue-600' : ''}
          ${gameState?.status === 'finished' ? (gameState.gameResult === 'won' ? 'bg-emerald-600' : 'bg-rose-600') : ''}
        `}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {gameState?.status === 'hiding' && (
                <>
                  <Eye className="w-8 h-8 text-white" strokeWidth={1.5} />
                  <div className="leading-tight text-lg font-bold">
                    {hiderName} is hiding...
                  </div>
                </>
              )}
              {gameState?.status === 'seeking' && (
                <>
                  <Target className="w-8 h-8 text-white" strokeWidth={1.5} />
                  <div className="leading-tight text-lg font-bold">
                    Seekers are searching!
                  </div>
                </>
              )}
              {gameState?.status === 'finished' && (
                <>
                  <Trophy className="w-8 h-8 text-white" strokeWidth={1.5} />
                  <div className="leading-tight text-lg font-bold">
                    Round Over!
                  </div>
                </>
              )}
            </div>
            {gameState?.zoneId && (
              <div className="flex items-center gap-3 text-sm bg-slate-800/30 px-5 py-2.5 rounded-3xl">
                <Globe className="w-5 h-5 text-white" strokeWidth={1.5} />
                <div className="leading-tight font-bold">
                  {(() => {
                    const name = ZONES[gameState.zoneId as keyof typeof ZONES]?.name || 'Global';
                    const parts = name.split(' (');
                    if (parts.length > 1) {
                      return (
                        <>
                          <div>{parts[0]}</div>
                          <div>({parts[1]}</div>
                        </>
                      );
                    }
                    return name;
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-slate-50/50 dark:bg-slate-950/40">

        {/* Prominent Countdown Timer Widget */}
        {hasJoined && gameState && gameState.status === 'seeking' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-5 rounded-2xl border shadow-md flex flex-col gap-3 transition-all duration-300 ${
              timeLeft <= 15
                ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40 text-rose-950 dark:text-rose-100 animate-pulse'
                : 'bg-blue-50/40 dark:bg-slate-800/60 border-blue-100 dark:border-slate-750/70 text-slate-900 dark:text-slate-100'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`p-2.5 rounded-xl flex items-center justify-center ${
                  timeLeft <= 15 ? 'bg-rose-500 text-white' : 'bg-blue-600 text-white'
                }`}>
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-xs uppercase tracking-wider leading-none">
                    Time Remaining
                  </h3>
                  <p className="text-[11px] opacity-70 mt-1">Make your guess before time runs out!</p>
                </div>
              </div>
              
              <div className="flex flex-col items-end">
                <span className={`text-3xl font-extrabold tracking-tight font-display ${timeLeft <= 15 ? 'text-rose-600 dark:text-rose-450' : 'text-blue-600 dark:text-blue-400'}`}>
                  {timeLeft}s
                </span>
              </div>
            </div>

            {/* Glowing Progress bar */}
            <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '100%' }}
                animate={{ width: `${(timeLeft / 60) * 100}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  timeLeft <= 15
                    ? 'bg-gradient-to-r from-rose-500 to-red-600 shadow-lg shadow-rose-500/20'
                    : 'bg-gradient-to-r from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/20'
                }`}
              />
            </div>

            {timeLeft <= 15 && (
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-500 text-center animate-bounce">
                Hurry up! Gemini is waiting!
              </p>
            )}
          </motion.div>
        )}

        {/* Join Form */}
        {!hasJoined && (
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleJoin}
            className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200/60 dark:border-slate-700/60 transition-colors duration-350"
          >
            <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-2 font-display text-xl">Play vs Gemini AI</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">You will be the Seeker. Find where Gemini is hiding!</p>
            <div className="space-y-5">
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-xl transition-all shadow-md shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <Target className="w-5 h-5" />
                Join as Seeker
              </button>
            </div>
          </motion.form>
        )}

        {/* Player Role Card */}
        {hasJoined && (
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm transition-colors duration-350">
            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Your Role</p>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                <Target className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-slate-900 dark:text-slate-50 text-lg">Seeker</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Find where the hider is!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Play Guesses & Attempt Progress & Win/Loss Banner */}
        {hasJoined && gameState && (gameState.status === 'seeking' || gameState.status === 'finished') && (() => {
          const hasWinningGuess = currentPlayer?.guesses?.some(g => g.distance <= 50) || false;
          return (
            <div className="space-y-4">
              
              {/* Guesses Status Card */}
              <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm space-y-4 transition-colors duration-350">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700/60 pb-3">
                  <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm font-sans">Guess Progress</h3>
                  <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md font-semibold">
                    Attempts: {currentPlayer?.guesses?.length || 0} / 3
                  </span>
                </div>
                
                {/* Guess List */}
                {(!currentPlayer?.guesses || currentPlayer.guesses.length === 0) ? (
                  <p className="text-sm text-slate-400 dark:text-slate-500 italic py-2 text-center">No guesses placed yet. Click on the map to choose a spot and click "Confirm Guess"!</p>
                ) : (
                  <div className="space-y-2">
                    {currentPlayer.guesses.map((g, idx) => {
                      const isClose = g.distance <= 50;
                      return (
                        <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/60 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                              {idx + 1}
                            </span>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">Distance:</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className={`font-mono font-bold ${isClose ? 'text-emerald-600 dark:text-emerald-450' : 'text-rose-500 dark:text-rose-400'}`}>
                              {g.distance.toFixed(1)} km
                            </span>
                            <span className={`text-[11px] font-medium ${isClose ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-slate-400 dark:text-slate-500'}`}>
                              ({isClose ? '≤ 50km 🎉' : '> 50km ❄️'})
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Success / Option prompt to finish or continue */}
              {gameState.status === 'seeking' && hasWinningGuess && (currentPlayer?.guesses?.length || 0) < 3 && !dismissSuccessPrompt && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 p-5 rounded-2xl shadow-lg space-y-4 text-emerald-950 dark:text-emerald-100"
                >
                  <div className="flex items-center gap-2">
                    <span className="p-1 px-2.5 text-[10px] font-black uppercase rounded bg-emerald-500 text-white animate-pulse font-sans">
                      SUCCESS!
                    </span>
                    <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-350">Within 50 km Hiding Area!</h4>
                  </div>
                  
                  <p className="text-xs leading-relaxed opacity-95">
                    Excellent guess! You are within the winning <strong>50 km</strong> range limit. 
                    Do you want to complete all remaining attempts to try and get an even more accurate position, or stop guessing now?
                  </p>
                  
                  <div className="flex flex-col gap-2 pt-1">
                    <button
                      onClick={jumpToNextRound}
                      className="w-full bg-emerald-600 hover:bg-emerald-750 dark:bg-emerald-650 dark:hover:bg-emerald-555 text-white text-xs font-bold py-2.5 px-3 rounded-lg shadow-sm transition active:scale-[0.98] cursor-pointer text-center flex items-center justify-center gap-1.5"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      Jump to Next Round
                    </button>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => setDismissSuccessPrompt(true)}
                        className="flex-1 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 text-xs font-bold py-2.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 transition cursor-pointer text-center"
                      >
                        Keep Guessing ({3 - (currentPlayer?.guesses?.length || 0)} left)
                      </button>

                      <button
                        onClick={finishRoundEarly}
                        className="flex-1 bg-zinc-900 dark:bg-slate-100 hover:bg-zinc-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-bold py-2.5 px-2 rounded-lg transition cursor-pointer text-center"
                      >
                        Reveal Location
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Game Result Banner (if finished) */}
              {gameState.status === 'finished' && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`p-6 rounded-2xl border shadow-xl flex flex-col gap-3 ${
                    gameState.gameResult === 'won' 
                      ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-100' 
                      : 'bg-rose-50 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800/60 text-rose-950 dark:text-rose-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      gameState.gameResult === 'won' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                    }`}>
                      {gameState.gameResult === 'won' ? (
                        <Trophy className="w-5 h-5 animate-bounce" />
                      ) : (
                        <EyeOff className="w-5 h-5 animate-pulse" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-xl tracking-tight leading-none">
                        {gameState.gameResult === 'won' ? 'You Won!' : 'You Lost!'}
                      </h3>
                      <p className="text-xs font-semibold opacity-70 mt-1 uppercase tracking-wider">
                        {gameState.gameResult === 'won' ? 'Successfully Hidden Spot Found!' : 'Failed to Guess Location'}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed mt-1">
                    {gameState.gameResult === 'won' ? (
                      "Superb work! You successfully guessed Gemini's hiding spot by getting within 50 km of its location!"
                    ) : (
                      "None of your attempts were within 50 km of Gemini. Gemini won this round!"
                    )}
                  </p>

                  {/* Always show the hider's exact location on lost, as requested */}
                  {gameState.gameResult === 'lost' && gameState.hiderLocation && (
                    <div className="mt-2 p-3.5 bg-rose-100/50 dark:bg-rose-950/40 rounded-xl border border-rose-200/50 dark:border-rose-900/40 space-y-2">
                       <p className="text-xs font-bold text-rose-900 dark:text-rose-350 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                        <MapPin className="w-3.5 h-3.5" />
                        Gemini's Exact Hiding Location
                      </p>
                      <div className="font-mono text-xs text-rose-900 dark:text-rose-350 flex justify-between gap-1 items-center bg-white/70 dark:bg-slate-900/70 px-3 py-2 rounded-lg border border-rose-200/60 dark:border-rose-800/60 font-semibold shadow-inner">
                        <span>Lat: {gameState.hiderLocation.lat.toFixed(6)}</span>
                        <span>Lng: {gameState.hiderLocation.lng.toFixed(6)}</span>
                      </div>
                    </div>
                  )}
                  
                  {gameState.gameResult === 'won' && gameState.hiderLocation && (
                    <div className="mt-2 p-3.5 bg-emerald-100/50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200/50 dark:border-emerald-900/40 space-y-2">
                      <p className="text-xs font-bold text-emerald-900 dark:text-emerald-350 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                        <MapPin className="w-3.5 h-3.5" />
                        Gemini Hidden Spot Coordinates
                      </p>
                      <div className="font-mono text-xs text-emerald-950 dark:text-emerald-350 flex justify-between gap-1 items-center bg-white/70 dark:bg-slate-900/70 px-3 py-2 rounded-lg border border-emerald-200/60 dark:border-emerald-800/60 font-semibold shadow-inner">
                        <span>Lat: {gameState.hiderLocation.lat.toFixed(6)}</span>
                        <span>Lng: {gameState.hiderLocation.lng.toFixed(6)}</span>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

            </div>
          );
        })()}

        {/* Zone Selector & Start Game Button */}
        {hasJoined && gameState?.status === 'waiting' && Object.keys(gameState?.players || {}).length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm transition-colors duration-350">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                <Globe className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                Select Game Zone
              </label>
              <select
                value={gameState.zoneId || 'global'}
                onChange={(e) => setZone(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50 dark:bg-slate-900 font-medium text-slate-700 dark:text-slate-250 transition-colors duration-350"
              >
                {Object.values(ZONES).map(zone => (
                  <option key={zone.id} value={zone.id} className="bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200">{zone.name}</option>
                ))}
              </select>
            </div>

            <button
              onClick={startGame}
              className="w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-bold py-4 rounded-2xl shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-lg cursor-pointer"
            >
              <Target className="w-6 h-6" />
              Start Game
            </button>
          </motion.div>
        )}

        {/* Street View */}
        {showStreetView && gameState.hiderLocation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-colors duration-350"
          >
            <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
              <Compass className="w-4 h-4 text-blue-500" />
              Hider's Location
            </h3>
            <div className="h-64 w-full relative">
              <StreetView location={gameState.hiderLocation} />
            </div>
          </motion.div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors duration-350">
        {gameState?.status === 'finished' && (
          <button
            onClick={resetGame}
            className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-150 text-white dark:text-slate-950 font-medium py-3 rounded-xl transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Next Round
          </button>
        )}
        {gameState?.status !== 'finished' && (
          <div className="text-center text-xs text-slate-400 dark:text-slate-500">
            Waiting for round to end...
          </div>
        )}
      </div>
    </div>
  );
}

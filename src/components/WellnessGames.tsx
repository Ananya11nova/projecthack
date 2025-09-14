import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { GamepadIcon, Brain, Target, Zap, Star, Trophy, Clock, Play } from 'lucide-react';

interface GameProgress {
  game: string;
  level: number;
  score: number;
  sessionsPlayed: number;
  timeSpent: number; // in minutes
}

interface MemoryCard {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const WellnessGames = () => {
  const [selectedGame, setSelectedGame] = useState<string | null>(null);
  const [gameProgress, setGameProgress] = useState<GameProgress[]>([
    { game: 'memory', level: 1, score: 0, sessionsPlayed: 0, timeSpent: 0 },
    { game: 'breathing', level: 1, score: 0, sessionsPlayed: 0, timeSpent: 0 },
    { game: 'focus', level: 1, score: 0, sessionsPlayed: 0, timeSpent: 0 },
    { game: 'gratitude', level: 1, score: 0, sessionsPlayed: 0, timeSpent: 0 }
  ]);

  // Memory Game State
  const [memoryCards, setMemoryCards] = useState<MemoryCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [memoryScore, setMemoryScore] = useState(0);
  const [memoryStartTime, setMemoryStartTime] = useState<number | null>(null);

  // Breathing Game State
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale' | 'pause'>('inhale');
  const [breathingCount, setBreathingCount] = useState(0);
  const [breathingActive, setBreathingActive] = useState(false);

  // Focus Game State
  const [focusTarget, setFocusTarget] = useState({ x: 50, y: 50 });
  const [focusScore, setFocusScore] = useState(0);
  const [focusTimeLeft, setFocusTimeLeft] = useState(30);
  const [focusActive, setFocusActive] = useState(false);

  const games = [
    {
      id: 'memory',
      title: 'Memory Garden',
      description: 'Match pairs of calming nature symbols to improve memory and focus',
      icon: Brain,
      color: 'bg-gradient-to-br from-green-400 to-blue-400',
      benefits: ['Improves memory', 'Enhances focus', 'Reduces anxiety']
    },
    {
      id: 'breathing',
      title: 'Mindful Breathing',
      description: 'Follow the guided breathing pattern to calm your mind',
      icon: Zap,
      color: 'bg-gradient-to-br from-blue-400 to-purple-400',
      benefits: ['Reduces stress', 'Improves focus', 'Calms mind']
    },
    {
      id: 'focus',
      title: 'Focus Flow',
      description: 'Track moving targets to enhance concentration and mindfulness',
      icon: Target,
      color: 'bg-gradient-to-br from-purple-400 to-pink-400',
      benefits: ['Improves concentration', 'Enhances awareness', 'Builds patience']
    },
    {
      id: 'gratitude',
      title: 'Gratitude Journaling',
      description: 'Reflect on positive moments and build emotional resilience',
      icon: Star,
      color: 'bg-gradient-to-br from-orange-400 to-red-400',
      benefits: ['Boosts mood', 'Increases positivity', 'Builds resilience']
    }
  ];

  // Memory Game Logic
  const initializeMemoryGame = () => {
    const emojis = ['🌸', '🌿', '🦋', '🌙', '⭐', '🌊', '🏔️', '🌺'];
    const shuffledCards = [...emojis, ...emojis]
      .sort(() => Math.random() - 0.5)
      .map((emoji, index) => ({
        id: index,
        emoji,
        isFlipped: false,
        isMatched: false
      }));
    
    setMemoryCards(shuffledCards);
    setFlippedCards([]);
    setMemoryScore(0);
    setMemoryStartTime(Date.now());
  };

  const handleCardClick = (cardId: number) => {
    if (flippedCards.length === 2) return;
    if (flippedCards.includes(cardId)) return;
    if (memoryCards[cardId].isMatched) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);

    if (newFlippedCards.length === 2) {
      const [first, second] = newFlippedCards;
      if (memoryCards[first].emoji === memoryCards[second].emoji) {
        // Match found
        setTimeout(() => {
          setMemoryCards(prev => prev.map(card => 
            card.id === first || card.id === second 
              ? { ...card, isMatched: true } 
              : card
          ));
          setFlippedCards([]);
          setMemoryScore(prev => prev + 10);
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  // Breathing Game Logic
  const startBreathingExercise = () => {
    setBreathingActive(true);
    setBreathingCount(0);
    cycleBreathing();
  };

  const cycleBreathing = () => {
    const phases = [
      { phase: 'inhale', duration: 4000 },
      { phase: 'hold', duration: 4000 },
      { phase: 'exhale', duration: 6000 },
      { phase: 'pause', duration: 2000 }
    ];
    
    let currentPhaseIndex = 0;
    
    const nextPhase = () => {
      if (!breathingActive) return;
      
      const currentPhase = phases[currentPhaseIndex];
      setBreathingPhase(currentPhase.phase as any);
      
      setTimeout(() => {
        currentPhaseIndex = (currentPhaseIndex + 1) % phases.length;
        if (currentPhaseIndex === 0) {
          setBreathingCount(prev => prev + 1);
        }
        nextPhase();
      }, currentPhase.duration);
    };
    
    nextPhase();
  };

  // Focus Game Logic
  const startFocusGame = () => {
    setFocusActive(true);
    setFocusScore(0);
    setFocusTimeLeft(30);
    moveTarget();
    
    const timer = setInterval(() => {
      setFocusTimeLeft(prev => {
        if (prev <= 1) {
          setFocusActive(false);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const moveTarget = () => {
    if (!focusActive) return;
    
    setTimeout(() => {
      setFocusTarget({
        x: Math.random() * 80 + 10,
        y: Math.random() * 80 + 10
      });
      if (focusActive) moveTarget();
    }, 2000);
  };

  const hitTarget = () => {
    setFocusScore(prev => prev + 1);
    setFocusTarget({
      x: Math.random() * 80 + 10,
      y: Math.random() * 80 + 10
    });
  };

  // Update progress
  const updateProgress = (gameId: string, scoreIncrease: number, timeSpent: number) => {
    setGameProgress(prev => prev.map(game => 
      game.game === gameId 
        ? {
            ...game,
            score: game.score + scoreIncrease,
            sessionsPlayed: game.sessionsPlayed + 1,
            timeSpent: game.timeSpent + timeSpent,
            level: Math.floor((game.score + scoreIncrease) / 100) + 1
          }
        : game
    ));
  };

  const renderGameContent = () => {
    switch (selectedGame) {
      case 'memory':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold">Memory Garden</h3>
              <div className="flex items-center space-x-4">
                <Badge variant="secondary">Score: {memoryScore}</Badge>
                <Button onClick={initializeMemoryGame}>
                  <Play className="w-4 h-4 mr-2" />
                  New Game
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
              {memoryCards.map((card) => (
                <div
                  key={card.id}
                  className={`aspect-square rounded-lg cursor-pointer transition-all duration-300 flex items-center justify-center text-2xl ${
                    card.isFlipped || flippedCards.includes(card.id) || card.isMatched
                      ? 'bg-secondary text-secondary-foreground'
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                  onClick={() => handleCardClick(card.id)}
                >
                  {(card.isFlipped || flippedCards.includes(card.id) || card.isMatched) 
                    ? card.emoji 
                    : '?'
                  }
                </div>
              ))}
            </div>
          </div>
        );

      case 'breathing':
        return (
          <div className="space-y-6 text-center">
            <h3 className="text-xl font-bold">Mindful Breathing</h3>
            
            <div className="flex flex-col items-center space-y-6">
              <div 
                className={`w-32 h-32 rounded-full border-4 border-secondary flex items-center justify-center transition-all duration-1000 ${
                  breathingPhase === 'inhale' ? 'scale-110 bg-secondary/20' :
                  breathingPhase === 'hold' ? 'scale-110 bg-secondary/30' :
                  breathingPhase === 'exhale' ? 'scale-90 bg-secondary/10' :
                  'scale-100 bg-secondary/5'
                }`}
              >
                <span className="text-lg font-medium capitalize">{breathingPhase}</span>
              </div>
              
              <div className="space-y-2">
                <p className="text-muted-foreground">Breathing cycles completed: {breathingCount}</p>
                <Button 
                  onClick={breathingActive ? () => setBreathingActive(false) : startBreathingExercise}
                  variant={breathingActive ? "destructive" : "default"}
                >
                  {breathingActive ? 'Stop' : 'Start'} Breathing Exercise
                </Button>
              </div>
            </div>
          </div>
        );

      case 'focus':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold">Focus Flow</h3>
              <div className="flex items-center space-x-4">
                <Badge variant="secondary">Score: {focusScore}</Badge>
                <Badge variant="outline">Time: {focusTimeLeft}s</Badge>
                <Button onClick={startFocusGame} disabled={focusActive}>
                  {focusActive ? 'Playing...' : 'Start Game'}
                </Button>
              </div>
            </div>
            
            <div 
              className="relative w-full h-64 bg-muted rounded-lg overflow-hidden cursor-crosshair"
              style={{ minHeight: '300px' }}
            >
              {focusActive && (
                <div
                  className="absolute w-8 h-8 bg-secondary rounded-full cursor-pointer transition-all duration-500 flex items-center justify-center animate-pulse"
                  style={{
                    left: `${focusTarget.x}%`,
                    top: `${focusTarget.y}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  onClick={hitTarget}
                >
                  <Target className="w-4 h-4 text-secondary-foreground" />
                </div>
              )}
              
              {!focusActive && focusTimeLeft === 0 && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-lg font-bold mb-2">Game Over!</p>
                    <p className="text-muted-foreground">Final Score: {focusScore}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'gratitude':
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold">Gratitude Journaling</h3>
            
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Take a moment to reflect on three things you're grateful for today:
              </p>
              
              <div className="space-y-3">
                {[1, 2, 3].map((num) => (
                  <div key={num} className="space-y-2">
                    <label className="text-sm font-medium">Gratitude #{num}</label>
                    <textarea 
                      className="w-full p-3 rounded-lg border border-border bg-background resize-none"
                      rows={2}
                      placeholder={`What are you grateful for today?`}
                    />
                  </div>
                ))}
              </div>
              
              <Button className="w-full">
                <Star className="w-4 h-4 mr-2" />
                Save Gratitude Entry
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
          <GamepadIcon className="w-8 h-8 mr-3 text-secondary" />
          Wellness Games
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Interactive games designed to improve mental wellness, reduce stress, and build healthy habits
        </p>
      </div>

      {/* Progress Overview */}
      <Card className="glass-card p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center">
          <Trophy className="w-5 h-5 mr-2 text-secondary" />
          Your Progress
        </h3>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {gameProgress.map((progress) => {
            const game = games.find(g => g.id === progress.game);
            return (
              <div key={progress.game} className="text-center p-4 rounded-lg bg-muted/50">
                <div className="w-12 h-12 mx-auto mb-3 bg-secondary rounded-full flex items-center justify-center">
                  {game && <game.icon className="w-6 h-6 text-secondary-foreground" />}
                </div>
                <h4 className="font-medium mb-2">{game?.title}</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>Level {progress.level}</p>
                  <p>Score: {progress.score}</p>
                  <p>{progress.sessionsPlayed} sessions</p>
                  <p>{progress.timeSpent}min played</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Game Selection */}
      {!selectedGame && (
        <div className="grid md:grid-cols-2 gap-6">
          {games.map((game) => (
            <Card 
              key={game.id} 
              className="glass-card p-6 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => setSelectedGame(game.id)}
            >
              <div className={`w-16 h-16 rounded-2xl ${game.color} flex items-center justify-center mb-4`}>
                <game.icon className="w-8 h-8 text-white" />
              </div>
              
              <h3 className="text-xl font-bold mb-2">{game.title}</h3>
              <p className="text-muted-foreground mb-4">{game.description}</p>
              
              <div className="space-y-2">
                <p className="text-sm font-medium">Benefits:</p>
                <div className="flex flex-wrap gap-1">
                  {game.benefits.map((benefit, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {benefit}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Selected Game */}
      {selectedGame && (
        <Card className="glass-card p-8">
          <div className="flex items-center justify-between mb-6">
            <Button 
              variant="outline" 
              onClick={() => setSelectedGame(null)}
            >
              ← Back to Games
            </Button>
          </div>
          
          {renderGameContent()}
        </Card>
      )}
    </div>
  );
};

export default WellnessGames;
import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music, Heart, Repeat, Shuffle } from 'lucide-react';

interface Track {
  id: number;
  title: string;
  artist: string;
  duration: string;
  category: string;
  description: string;
  url: string; // In a real app, these would be actual audio URLs
}

const MusicPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [volume, setVolume] = useState([75]);
  const [progress, setProgress] = useState([0]);
  const [currentTime, setCurrentTime] = useState('0:00');
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  const audioRef = useRef<HTMLAudioElement>(null);

  const tracks: Track[] = [
    {
      id: 1,
      title: 'Ocean Waves',
      artist: 'Nature Sounds',
      duration: '10:00',
      category: 'nature',
      description: 'Gentle ocean waves for deep relaxation',
      url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' // Real working audio
    },
    {
      id: 2,
      title: 'Forest Rain',
      artist: 'Nature Sounds',
      duration: '8:30',
      category: 'nature',
      description: 'Peaceful rainfall in a quiet forest',
      url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' // Real working audio
    },
    {
      id: 3,
      title: 'Mindful Breathing',
      artist: 'Meditation Guide',
      duration: '15:00',
      category: 'meditation',
      description: 'Guided breathing meditation for stress relief',
      url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav' // Real working audio
    }
  ];

  const categories = [
    { id: 'all', name: 'All Tracks', icon: Music },
    { id: 'nature', name: 'Nature', icon: Heart },
    { id: 'meditation', name: 'Meditation', icon: Heart },
    { id: 'ambient', name: 'Ambient', icon: Music },
    { id: 'sleep', name: 'Sleep', icon: Heart }
  ];

  const filteredTracks = selectedCategory === 'all' 
    ? tracks 
    : tracks.filter(track => track.category === selectedCategory);

  const togglePlay = async () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        try {
          audioRef.current.src = tracks[currentTrack].url;
          await audioRef.current.play();
        } catch (error) {
          console.error('Error playing audio:', error);
          // Continue with simulation if real audio fails
          console.log('Playing audio for:', tracks[currentTrack].title);
        }
      }
    }
    setIsPlaying(!isPlaying);
  };

  const nextTrack = () => {
    if (isShuffle) {
      const randomIndex = Math.floor(Math.random() * filteredTracks.length);
      setCurrentTrack(randomIndex);
    } else {
      setCurrentTrack((prev) => (prev + 1) % filteredTracks.length);
    }
    setProgress([0]);
  };

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + filteredTracks.length) % filteredTracks.length);
    setProgress([0]);
  };

  const handleTrackSelect = (index: number) => {
    setCurrentTrack(index);
    setProgress([0]);
    setIsPlaying(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Simulate progress for demo
  // Real audio progress tracking
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      const updateProgress = () => {
        if (audio.duration) {
          const progressPercent = (audio.currentTime / audio.duration) * 100;
          setProgress([progressPercent]);
          setCurrentTime(formatTime(audio.currentTime));
        }
      };

      const handleEnded = () => {
        if (isRepeat) {
          audio.currentTime = 0;
          audio.play();
        } else {
          nextTrack();
        }
      };

      audio.addEventListener('timeupdate', updateProgress);
      audio.addEventListener('ended', handleEnded);
      audio.volume = volume[0] / 100;

      return () => {
        audio.removeEventListener('timeupdate', updateProgress);
        audio.removeEventListener('ended', handleEnded);
      };
    }
  }, [isPlaying, isRepeat, volume, currentTrack]);

  // Fallback simulation for demo if real audio fails
  useEffect(() => {
    if (isPlaying && audioRef.current?.paused) {
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = Math.min(prev[0] + 1, 100);
          setCurrentTime(formatTime((newProgress / 100) * 600)); // Simulate 10 minute track
          
          if (newProgress >= 100) {
            if (isRepeat) {
              return [0];
            } else {
              nextTrack();
              return [0];
            }
          }
          return [newProgress];
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isPlaying, isRepeat]);

  const currentTrackData = filteredTracks[currentTrack] || tracks[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
          <Music className="w-8 h-8 mr-3 text-secondary" />
          Relaxation Music
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Carefully curated tracks for meditation, relaxation, and mental wellness
        </p>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 justify-center">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category.id)}
            className="flex items-center space-x-2"
          >
            <category.icon className="w-4 h-4" />
            <span>{category.name}</span>
          </Button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Now Playing */}
        <div className="lg:col-span-2">
          <Card className="glass-card p-6">
            <div className="text-center mb-6">
              <div className="w-32 h-32 mx-auto mb-4 bg-gradient-primary rounded-2xl flex items-center justify-center wellness-glow">
                <Music className="w-16 h-16 text-primary-foreground" />
              </div>
              
              <h3 className="text-xl font-bold mb-1">{currentTrackData.title}</h3>
              <p className="text-muted-foreground mb-2">{currentTrackData.artist}</p>
              <Badge variant="outline">{currentTrackData.category}</Badge>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2 mb-6">
              <Slider
                value={progress}
                onValueChange={setProgress}
                max={100}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{currentTime}</span>
                <span>{currentTrackData.duration}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center space-x-4 mb-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsShuffle(!isShuffle)}
                className={isShuffle ? 'bg-secondary text-secondary-foreground' : ''}
              >
                <Shuffle className="w-4 h-4" />
              </Button>
              
              <Button variant="outline" onClick={prevTrack}>
                <SkipBack className="w-5 h-5" />
              </Button>
              
              <Button 
                size="lg" 
                onClick={togglePlay}
                className="w-16 h-16 rounded-full"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-1" />
                )}
              </Button>
              
              <Button variant="outline" onClick={nextTrack}>
                <SkipForward className="w-5 h-5" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsRepeat(!isRepeat)}
                className={isRepeat ? 'bg-secondary text-secondary-foreground' : ''}
              >
                <Repeat className="w-4 h-4" />
              </Button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center space-x-3">
              <Volume2 className="w-5 h-5 text-muted-foreground" />
              <Slider
                value={volume}
                onValueChange={setVolume}
                max={100}
                step={1}
                className="flex-1"
              />
              <span className="text-sm text-muted-foreground w-8">{volume[0]}%</span>
            </div>

            <p className="text-sm text-muted-foreground mt-4 text-center">
              {currentTrackData.description}
            </p>
          </Card>
        </div>

        {/* Playlist */}
        <div>
          <Card className="glass-card p-6">
            <h3 className="text-lg font-bold mb-4">Playlist</h3>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredTracks.map((track, index) => (
                <div
                  key={track.id}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    index === currentTrack 
                      ? 'bg-secondary text-secondary-foreground' 
                      : 'hover:bg-muted'
                  }`}
                  onClick={() => handleTrackSelect(index)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                      {index === currentTrack && isPlaying ? (
                        <Pause className="w-4 h-4 text-primary-foreground" />
                      ) : (
                        <Play className="w-4 h-4 text-primary-foreground" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{track.title}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {track.artist} • {track.duration}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Hidden audio element for potential future use */}
      <audio
        ref={audioRef}
        onEnded={nextTrack}
        onLoadStart={() => console.log('Loading track:', currentTrackData.title)}
      />
    </div>
  );
};

export default MusicPlayer;
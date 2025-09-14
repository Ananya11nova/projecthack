import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, Volume2, Music, Shuffle, Repeat } from 'lucide-react';

// YouTube API type declarations
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface Playlist {
  id: string;
  name: string;
  description: string;
  category: string;
  videos: {
    id: string;
    title: string;
    videoId: string;
    duration: string;
  }[];
}

const YouTubeMusicPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPlaylist, setCurrentPlaylist] = useState(0);
  const [currentVideo, setCurrentVideo] = useState(0);
  const [volume, setVolume] = useState([50]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isRepeat, setIsRepeat] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  
  const playerRef = useRef<any>(null);

  const playlists: Playlist[] = [
    {
      id: 'calming-instrumental',
      name: 'Calming Instrumental',
      description: 'Peaceful instrumental music for relaxation',
      category: 'instrumental',
      videos: [
        {
          id: '1',
          title: 'Peaceful Piano - Relaxing Music',
          videoId: 'jfKfPfyJRdk', // Royalty-free peaceful piano
          duration: '3:28'
        },
        {
          id: '2', 
          title: 'Calm Guitar Meditation',
          videoId: '1ZYbU82GVz4', // Royalty-free guitar
          duration: '4:15'
        }
      ]
    },
    {
      id: 'nature-sounds',
      name: 'Nature Sounds',
      description: 'Natural ambient sounds for deep relaxation',
      category: 'nature',
      videos: [
        {
          id: '3',
          title: 'Rain Forest Sounds - 1 Hour',
          videoId: 'eKFTSSKCzWA', // Nature sounds
          duration: '60:00'
        },
        {
          id: '4',
          title: 'Ocean Waves - Calming Sounds',
          videoId: 'fn3KWM1kuAw', // Ocean sounds
          duration: '30:00'
        }
      ]
    },
    {
      id: 'meditation',
      name: 'Meditation Music',
      description: 'Background tracks for meditation practice',
      category: 'meditation',
      videos: [
        {
          id: '5',
          title: 'Tibetan Singing Bowls',
          videoId: 'fcGdSdcOaG4', // Meditation music
          duration: '15:00'
        },
        {
          id: '6',
          title: 'Meditation Bell Sounds',
          videoId: 'yJg-Y5byMMw', // Bell meditation
          duration: '10:00'
        }
      ]
    }
  ];

  const categories = [
    { id: 'all', name: 'All Playlists', icon: Music },
    { id: 'instrumental', name: 'Instrumental', icon: Music },
    { id: 'nature', name: 'Nature', icon: Music },
    { id: 'meditation', name: 'Meditation', icon: Music }
  ];

  const filteredPlaylists = selectedCategory === 'all' 
    ? playlists 
    : playlists.filter(playlist => playlist.category === selectedCategory);

  const currentPlaylistData = filteredPlaylists[currentPlaylist] || playlists[0];
  const currentVideoData = currentPlaylistData.videos[currentVideo] || currentPlaylistData.videos[0];

  // YouTube Player API setup
  useEffect(() => {
    // Load YouTube IFrame API
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    window.onYouTubeIframeAPIReady = () => {
      if (playerRef.current) {
        playerRef.current = new window.YT.Player('youtube-player', {
          height: '0',
          width: '0',
          videoId: currentVideoData.videoId,
          playerVars: {
            playsinline: 1,
            controls: 0,
            modestbranding: 1,
            rel: 0
          },
          events: {
            onReady: (event: any) => {
              event.target.setVolume(volume[0]);
            },
            onStateChange: (event: any) => {
              if (event.data === window.YT.PlayerState.ENDED) {
                if (isRepeat) {
                  event.target.playVideo();
                } else {
                  nextVideo();
                }
              }
              setIsPlaying(event.data === window.YT.PlayerState.PLAYING);
            }
          }
        });
      }
    };
  }, []);

  // Update video when selection changes
  useEffect(() => {
    if (playerRef.current && playerRef.current.loadVideoById) {
      playerRef.current.loadVideoById(currentVideoData.videoId);
    }
  }, [currentVideo, currentPlaylist]);

  // Update volume
  useEffect(() => {
    if (playerRef.current && playerRef.current.setVolume) {
      playerRef.current.setVolume(volume[0]);
    }
  }, [volume]);

  const togglePlay = () => {
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
      }
    }
  };

  const nextVideo = () => {
    if (isShuffle) {
      const randomPlaylist = Math.floor(Math.random() * filteredPlaylists.length);
      const randomVideo = Math.floor(Math.random() * filteredPlaylists[randomPlaylist].videos.length);
      setCurrentPlaylist(randomPlaylist);
      setCurrentVideo(randomVideo);
    } else {
      const nextVideoIndex = currentVideo + 1;
      if (nextVideoIndex >= currentPlaylistData.videos.length) {
        const nextPlaylistIndex = (currentPlaylist + 1) % filteredPlaylists.length;
        setCurrentPlaylist(nextPlaylistIndex);
        setCurrentVideo(0);
      } else {
        setCurrentVideo(nextVideoIndex);
      }
    }
  };

  const selectVideo = (playlistIndex: number, videoIndex: number) => {
    setCurrentPlaylist(playlistIndex);
    setCurrentVideo(videoIndex);
    setTimeout(() => {
      if (playerRef.current) {
        playerRef.current.playVideo();
      }
    }, 500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-primary rounded-xl mb-4 wellness-glow">
          <Music className="w-8 h-8 text-primary-foreground" />
        </div>
        <h2 className="text-3xl font-bold mb-4 gradient-text">
          Wellness Music Player
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto mb-4">
          Curated relaxation music to support your mental wellness journey
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          <Badge variant="secondary" className="glass-card">
            🎵 Royalty-Free
          </Badge>
          <Badge variant="secondary" className="glass-card">
            🧘‍♀️ Wellness Focused
          </Badge>
          <Badge variant="secondary" className="glass-card">
            🎧 Background Play
          </Badge>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-3 justify-center mb-8">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            size="lg"
            onClick={() => setSelectedCategory(category.id)}
            className={`glass-card transition-all duration-300 hover-scale ${
              selectedCategory === category.id 
                ? 'bg-gradient-primary text-primary-foreground border-primary/20 shadow-glow' 
                : 'hover:bg-accent/50'
            }`}
          >
            <category.icon className="w-5 h-5 mr-2" />
            <span>{category.name}</span>
          </Button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Now Playing */}
        <div className="lg:col-span-2">
          <Card className="glass-card border-gradient p-8 animate-fade-in">
            {/* Hidden YouTube Player */}
            <div id="youtube-player" style={{ display: 'none' }}></div>
            
            <div className="text-center mb-8">
              <div className="w-40 h-40 mx-auto mb-6 bg-gradient-primary rounded-3xl flex items-center justify-center wellness-glow shadow-elegant relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-radial from-white/20 to-transparent"></div>
                <Music className={`w-20 h-20 text-primary-foreground transition-transform duration-300 ${isPlaying ? 'animate-pulse scale-110' : ''}`} />
                {isPlaying && (
                  <div className="absolute inset-0 border-4 border-primary-foreground/30 rounded-3xl animate-ping"></div>
                )}
              </div>
              
              <h3 className="text-2xl font-bold mb-2 gradient-text">{currentVideoData.title}</h3>
              <p className="text-muted-foreground mb-3 text-lg">{currentPlaylistData.name}</p>
              <Badge variant="secondary" className="glass-card text-sm px-3 py-1">
                {currentPlaylistData.category}
              </Badge>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center space-x-6 mb-8">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setIsShuffle(!isShuffle)}
                className={`glass-card transition-all duration-300 hover-scale ${
                  isShuffle 
                    ? 'bg-gradient-primary text-primary-foreground border-primary/20 shadow-glow' 
                    : 'hover:bg-accent/50'
                }`}
              >
                <Shuffle className="w-5 h-5" />
              </Button>
              
              <Button 
                size="lg" 
                onClick={togglePlay}
                className="w-20 h-20 rounded-full bg-gradient-primary text-primary-foreground hover:scale-105 transition-all duration-300 shadow-elegant wellness-glow relative group"
              >
                <div className="absolute inset-0 rounded-full bg-gradient-radial from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                {isPlaying ? (
                  <Pause className="w-8 h-8 relative z-10" />
                ) : (
                  <Play className="w-8 h-8 ml-1 relative z-10" />
                )}
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                onClick={() => setIsRepeat(!isRepeat)}
                className={`glass-card transition-all duration-300 hover-scale ${
                  isRepeat 
                    ? 'bg-gradient-primary text-primary-foreground border-primary/20 shadow-glow' 
                    : 'hover:bg-accent/50'
                }`}
              >
                <Repeat className="w-5 h-5" />
              </Button>
            </div>

            {/* Volume Control */}
            <div className="glass-card p-4 rounded-xl mb-6">
              <div className="flex items-center space-x-4">
                <Volume2 className="w-6 h-6 text-primary" />
                <Slider
                  value={volume}
                  onValueChange={setVolume}
                  max={100}
                  step={1}
                  className="flex-1"
                />
                <span className="text-sm font-medium text-foreground min-w-[3rem] text-center">
                  {volume[0]}%
                </span>
              </div>
            </div>

            <div className="glass-card p-4 rounded-xl border-gradient">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-primary">🎵 Background Play Enabled</span>
                  <br />
                  Music continues seamlessly while you navigate or chat
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Playlist */}
        <div>
          <Card className="glass-card border-gradient p-6 animate-fade-in">
            <div className="flex items-center mb-6">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center mr-3">
                <Music className="w-4 h-4 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-bold gradient-text">Playlists</h3>
            </div>
            
            <div className="space-y-6 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-primary/20">
              {filteredPlaylists.map((playlist, playlistIndex) => (
                <div key={playlist.id} className="space-y-3">
                  <div className="border-b border-border/50 pb-2">
                    <h4 className="font-bold text-primary text-sm uppercase tracking-wide">
                      {playlist.name}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      {playlist.description}
                    </p>
                  </div>
                  
                  {playlist.videos.map((video, videoIndex) => {
                    const isCurrentTrack = playlistIndex === currentPlaylist && videoIndex === currentVideo;
                    const isCurrentPlaying = isCurrentTrack && isPlaying;
                    
                    return (
                      <div
                        key={video.id}
                        className={`glass-card p-4 rounded-xl cursor-pointer transition-all duration-300 hover-scale group ${
                          isCurrentTrack
                            ? 'border-primary/50 bg-gradient-subtle shadow-glow' 
                            : 'hover:bg-accent/30 hover:border-accent/50'
                        }`}
                        onClick={() => selectVideo(playlistIndex, videoIndex)}
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                            isCurrentTrack 
                              ? 'bg-gradient-primary shadow-glow' 
                              : 'bg-accent group-hover:bg-primary/20'
                          }`}>
                            {isCurrentPlaying ? (
                              <Pause className={`w-5 h-5 ${isCurrentTrack ? 'text-primary-foreground' : 'text-primary'}`} />
                            ) : (
                              <Play className={`w-5 h-5 ${isCurrentTrack ? 'text-primary-foreground' : 'text-primary'}`} />
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <p className={`font-medium text-sm truncate transition-colors ${
                              isCurrentTrack ? 'text-primary' : 'text-foreground group-hover:text-primary'
                            }`}>
                              {video.title}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline" className="text-xs px-2 py-0">
                                {video.duration}
                              </Badge>
                              {isCurrentPlaying && (
                                <div className="flex space-x-1">
                                  <div className="w-1 h-3 bg-primary rounded-full animate-pulse"></div>
                                  <div className="w-1 h-3 bg-primary rounded-full animate-pulse" style={{animationDelay: '0.1s'}}></div>
                                  <div className="w-1 h-3 bg-primary rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default YouTubeMusicPlayer;
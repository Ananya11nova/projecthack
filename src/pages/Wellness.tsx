import { useState } from 'react';
import Navigation from '@/components/Navigation';
import WellnessGames from '@/components/WellnessGames';
import MusicPlayer from '@/components/MusicPlayer';
import QuotesSection from '@/components/QuotesSection';
import PeerToPeerConnection from '@/components/PeerToPeerConnection';
import MoodDashboard from '@/components/MoodDashboard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GamepadIcon, Music, Quote, Users, Heart, Sparkles, BarChart3 } from 'lucide-react';

const Wellness = () => {
  const [activeSection, setActiveSection] = useState<'mood' | 'games' | 'music' | 'quotes' | 'peer'>('mood');

  const sections = [
    {
      id: 'mood' as const,
      title: 'Mood Tracker',
      description: 'Track your emotional wellness journey',
      icon: BarChart3,
      component: MoodDashboard
    },
    {
      id: 'games' as const,
      title: 'Wellness Games',
      description: 'Interactive games for mental wellness',
      icon: GamepadIcon,
      component: WellnessGames
    },
    {
      id: 'music' as const,
      title: 'Relaxation Music',
      description: 'Calming sounds and meditation tracks',
      icon: Music,
      component: MusicPlayer
    },
    {
      id: 'quotes' as const,
      title: 'Daily Inspiration',
      description: 'Motivational quotes and wisdom',
      icon: Quote,
      component: QuotesSection
    },
    {
      id: 'peer' as const,
      title: 'Peer Support',
      description: 'Connect with supportive community',
      icon: Users,
      component: PeerToPeerConnection
    }
  ];

  const ActiveComponent = sections.find(s => s.id === activeSection)?.component || MoodDashboard;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 pb-12">
        <div className="container-responsive">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <div className="flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 mr-3 text-secondary" />
              <Heart className="w-8 h-8 text-secondary animate-gentle-pulse" />
              <Sparkles className="w-8 h-8 ml-3 text-secondary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Wellness <span className="gradient-text">Hub</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover interactive tools, calming music, and daily inspiration to support your mental wellness journey
            </p>
          </div>

          {/* Section Navigation */}
          <Card className="glass-card p-6 mb-8">
            <div className="flex flex-wrap justify-center gap-4">
              {sections.map((section) => (
                <Button
                  key={section.id}
                  variant={activeSection === section.id ? "default" : "outline"}
                  size="lg"
                  onClick={() => setActiveSection(section.id)}
                  className="flex items-center space-x-3 px-6 py-3"
                >
                  <section.icon className="w-5 h-5" />
                  <div className="text-left">
                    <p className="font-medium">{section.title}</p>
                    <p className="text-xs opacity-70">{section.description}</p>
                  </div>
                </Button>
              ))}
            </div>
          </Card>

          {/* Active Section Content */}
          <div className="animate-fade-in">
            <ActiveComponent />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Wellness;
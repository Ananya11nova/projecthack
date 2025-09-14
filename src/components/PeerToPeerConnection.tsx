import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Users, MessageCircle, Video, Phone, Heart, Clock, Globe } from 'lucide-react';

interface PeerConnection {
  id: string;
  name: string;
  status: 'available' | 'busy' | 'away';
  interests: string[];
  lastSeen: string;
}

const PeerToPeerConnection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInterest, setSelectedInterest] = useState<string | null>(null);

  // Mock data for demonstration
  const availablePeers: PeerConnection[] = [
    {
      id: '1',
      name: 'Sarah M.',
      status: 'available',
      interests: ['anxiety', 'meditation', 'journaling'],
      lastSeen: 'online now'
    },
    {
      id: '2',
      name: 'Alex K.',
      status: 'available',
      interests: ['depression', 'music therapy', 'breathing'],
      lastSeen: 'online now'
    },
    {
      id: '3',
      name: 'Maya L.',
      status: 'away',
      interests: ['stress', 'yoga', 'mindfulness'],
      lastSeen: '5 minutes ago'
    },
    {
      id: '4',
      name: 'Jordan T.',
      status: 'available',
      interests: ['sleep', 'gratitude', 'meditation'],
      lastSeen: 'online now'
    }
  ];

  const interests = ['anxiety', 'depression', 'stress', 'meditation', 'breathing', 'journaling', 'yoga', 'mindfulness', 'music therapy', 'sleep', 'gratitude'];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'busy': return 'bg-red-500';
      case 'away': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const filteredPeers = availablePeers.filter(peer => {
    const matchesSearch = peer.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesInterest = !selectedInterest || peer.interests.includes(selectedInterest);
    return matchesSearch && matchesInterest;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center mb-4">
          <Users className="w-8 h-8 mr-3 text-secondary" />
          <Heart className="w-6 h-6 text-secondary" />
        </div>
        <h2 className="text-3xl font-bold mb-2">
          Peer Support <span className="gradient-text">Network</span>
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Connect with others who understand your journey. Share experiences, find support, and build meaningful connections in a safe, supportive environment.
        </p>
      </div>

      {/* Search and Filters */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="w-5 h-5 mr-2" />
            Find Your Support Circle
          </CardTitle>
          <CardDescription>
            Search for peers or filter by shared interests
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
          
          <div className="space-y-2">
            <p className="text-sm font-medium">Filter by interests:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedInterest === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedInterest(null)}
              >
                All
              </Button>
              {interests.map((interest) => (
                <Button
                  key={interest}
                  variant={selectedInterest === interest ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedInterest(interest)}
                  className="capitalize"
                >
                  {interest}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Peers */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredPeers.map((peer) => (
          <Card key={peer.id} className="glass-card hover-scale">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-medium">
                      {peer.name.charAt(0)}
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getStatusColor(peer.status)} rounded-full border-2 border-background`} />
                  </div>
                  <div>
                    <h3 className="font-semibold">{peer.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {peer.lastSeen}
                    </p>
                  </div>
                </div>
                <Badge variant={peer.status === 'available' ? 'default' : 'secondary'} className="capitalize">
                  {peer.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">Shared interests:</p>
                <div className="flex flex-wrap gap-1">
                  {peer.interests.map((interest) => (
                    <Badge key={interest} variant="outline" className="text-xs capitalize">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button size="sm" className="flex-1">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Chat
                </Button>
                <Button size="sm" variant="outline" className="flex-1">
                  <Video className="w-4 h-4 mr-2" />
                  Video
                </Button>
                <Button size="sm" variant="outline">
                  <Phone className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPeers.length === 0 && (
        <Card className="glass-card">
          <CardContent className="text-center py-8">
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No peers found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search terms or interests to find more connections.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Safety Notice */}
      <Card className="glass-card border-yellow-200 bg-yellow-50/50 dark:bg-yellow-900/10">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <Heart className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-1">
                Safe Space Guidelines
              </h4>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                This is a peer support network. While meaningful connections can provide comfort, 
                please remember this is not a substitute for professional mental health care. 
                Always prioritize your safety and seek professional help when needed.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PeerToPeerConnection;
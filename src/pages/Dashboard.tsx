import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Heart, 
  Brain, 
  Phone, 
  Users, 
  Calendar, 
  TrendingUp, 
  Shield, 
  Settings,
  AlertTriangle,
  MapPin
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import MoodTracker from '@/components/MoodTracker';
import SOSEmergencyButton from '@/components/SOSEmergencyButton';
import EmergencyContactManager from '@/components/EmergencyContactManager';
import CrisisDetectionAlert from '@/components/CrisisDetectionAlert';

interface UserProfile {
  id: string;
  first_name?: string;
  last_name?: string;
  username?: string;
  age?: number;
  phone?: string;
}

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  is_primary: boolean;
}

const Dashboard = () => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [recentMoods, setRecentMoods] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    checkUser();
    loadDashboardData();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (!user) {
      // Redirect to auth page or show login prompt
      console.log('User not authenticated');
    }
  };

  const loadDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      setProfile(profileData);

      // Load emergency contacts
      const { data: contactsData } = await supabase
        .from('emergency_contacts')
        .select('*')
        .eq('user_id', user.id)
        .order('is_primary', { ascending: false });

      setEmergencyContacts(contactsData || []);

      // Load recent mood entries
      const { data: moodsData } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentMoods(moodsData || []);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getMoodEmoji = (score: number) => {
    if (score >= 8) return '🌟';
    if (score >= 6) return '😊';
    if (score >= 4) return '😐';
    if (score >= 2) return '😔';
    return '😢';
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto p-6 text-center">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>
              Please sign in to access your mental health dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = '/auth'}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold gradient-text">
            Welcome back, {profile?.first_name || 'Friend'}! 👋
          </h1>
          <p className="text-muted-foreground mt-2">
            Here's your mental wellness overview for today
          </p>
        </div>
        <Badge variant="outline" className="bg-security/10 text-security border-security/20">
          <Shield className="w-4 h-4 mr-2" />
          Secure & Private
        </Badge>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="mood">Mood Tracker</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Crisis Detection Alerts */}
          <CrisisDetectionAlert userId={user?.id} showMoodWarnings={true} />
          
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Today's Mood</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <div className="text-3xl">
                    {recentMoods[0] ? getMoodEmoji(recentMoods[0].mood_score) : '😊'}
                  </div>
                  <div>
                    <div className="text-2xl font-bold">
                      {recentMoods[0] ? recentMoods[0].mood_score : '-'}/10
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {recentMoods[0] ? 'Recorded today' : 'No entry yet'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Emergency Contacts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Phone className="w-8 h-8 text-primary" />
                  <div>
                    <div className="text-2xl font-bold">{emergencyContacts.length}</div>
                    <div className="text-xs text-muted-foreground">
                      {emergencyContacts.length > 0 ? 'Ready to help' : 'Add contacts'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Entries</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Calendar className="w-8 h-8 text-primary" />
                  <div>
                    <div className="text-2xl font-bold">{recentMoods.length}</div>
                    <div className="text-xs text-muted-foreground">Mood tracking</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" />
                Recent Mood Entries
              </CardTitle>
              <CardDescription>
                Your latest mood tracking entries
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentMoods.length > 0 ? (
                <div className="space-y-3">
                  {recentMoods.map((mood) => (
                    <div key={mood.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">{getMoodEmoji(mood.mood_score)}</div>
                        <div>
                          <div className="font-medium">Mood: {mood.mood_score}/10</div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(mood.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      {mood.notes && (
                        <div className="text-sm text-muted-foreground max-w-xs truncate">
                          "{mood.notes}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Heart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No mood entries yet. Start tracking your mood today!</p>
                  <Button className="mt-4" onClick={() => {}}>
                    Add First Entry
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Emergency Contacts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Emergency Contacts
              </CardTitle>
              <CardDescription>
                People who can help you in times of need
              </CardDescription>
            </CardHeader>
            <CardContent>
              {emergencyContacts.length > 0 ? (
                <div className="space-y-3">
                  {emergencyContacts.map((contact) => (
                    <div key={contact.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium flex items-center">
                          {contact.name}
                          {contact.is_primary && (
                            <Badge variant="secondary" className="ml-2">Primary</Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {contact.relationship} • {contact.phone}
                        </div>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <a href={`tel:${contact.phone}`}>
                          <Phone className="w-4 h-4" />
                        </a>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No emergency contacts added yet.</p>
                  <Button className="mt-4" onClick={() => {}}>
                    Add Emergency Contact
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mood">
          <MoodTracker />
        </TabsContent>

        <TabsContent value="resources">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Phone className="w-5 h-5 mr-2" />
                  Crisis Support
                </CardTitle>
                <CardDescription>
                  Immediate help available 24/7
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Crisis Helpline</div>
                      <div className="text-sm text-muted-foreground">24/7 emotional support</div>
                    </div>
                    <Button asChild>
                      <a href="tel:9152987821">Call 9152987821</a>
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Emergency Services</div>
                      <div className="text-sm text-muted-foreground">Police, ambulance, fire</div>
                    </div>
                    <Button variant="outline" asChild>
                      <a href="tel:100">Call 100/108</a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Profile Settings
              </CardTitle>
              <CardDescription>
                Manage your profile and privacy settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">First Name</label>
                    <div className="text-sm text-muted-foreground">
                      {profile?.first_name || 'Not set'}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Last Name</label>
                    <div className="text-sm text-muted-foreground">
                      {profile?.last_name || 'Not set'}
                    </div>
                  </div>
                </div>
                <Button variant="outline">Edit Profile</Button>
              </div>
            </CardContent>
          </Card>
          
          <EmergencyContactManager />
        </TabsContent>
      </Tabs>

      {/* SOS Button */}
      <SOSEmergencyButton />
    </div>
  );
};

export default Dashboard;
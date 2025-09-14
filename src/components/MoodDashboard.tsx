import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, TrendingUp, Heart, Brain, Download, Award, Target } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import MoodSelector, { MoodType, moodTypes } from './MoodSelector';

interface MoodEntry {
  id: string;
  mood_score: number;
  mood_type: string;
  emoji: string;
  notes: string;
  activities: string[];
  created_at: string;
}

interface MoodStats {
  totalEntries: number;
  averageMood: number;
  moodTrend: string | null;
  bestDay: MoodEntry | null;
  worstDay: MoodEntry | null;
  currentStreak: number;
  longestStreak: number;
  moodDistribution: Array<{ name: string; value: number; color: string }>;
  weeklyData: Array<{ date: string; mood: number; day: string }>;
}

const MoodDashboard = () => {
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [stats, setStats] = useState<MoodStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showQuickMood, setShowQuickMood] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadMoodData();
    
    // Set up real-time subscription
    const channel = supabase
      .channel('mood-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'mood_entries'
        },
        () => {
          loadMoodData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadMoodData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.functions.invoke('mood-tracker', {
        body: { method: 'GET', days: 30 }
      });

      if (error) throw error;

      setMoodHistory(data.moodHistory || []);
      setStats(data.stats || null);
    } catch (error) {
      console.error('Error loading mood data:', error);
      toast({
        title: "Error",
        description: "Failed to load mood data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickMoodSelect = async (mood: MoodType, notes?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Sign In Required",
          description: "Please sign in to track your mood.",
          variant: "destructive",
        });
        return;
      }

      const { data, error } = await supabase.functions.invoke('mood-tracker', {
        body: {
          userId: user.id,
          moodType: mood.id,
          moodScore: mood.value,
          emoji: mood.emoji,
          notes: notes || null,
          activities: []
        }
      });

      if (error) throw error;

      toast({
        title: "Mood Recorded! ✨",
        description: `Your ${mood.label.toLowerCase()} mood has been saved.`,
      });

      setShowQuickMood(false);
      loadMoodData();
    } catch (error) {
      console.error('Error saving quick mood:', error);
      toast({
        title: "Error",
        description: "Failed to save mood entry. Please try again.",
        variant: "destructive",
      });
    }
  };

  const exportMoodData = async () => {
    try {
      const csvContent = [
        ['Date', 'Mood', 'Emoji', 'Notes', 'Activities'].join(','),
        ...moodHistory.map(entry => [
          new Date(entry.created_at).toLocaleDateString(),
          entry.mood_score,
          entry.emoji,
          `"${entry.notes?.replace(/"/g, '""') || ''}"`,
          `"${entry.activities?.join(', ') || ''}"`
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mood-data-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Export Complete",
        description: "Your mood data has been downloaded as a CSV file.",
      });
    } catch (error) {
      console.error('Error exporting data:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export mood data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getMoodEmoji = (score: number): string => {
    const mood = moodTypes.find(m => m.value === score);
    return mood?.emoji || '😐';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-lg">Loading your mood dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Quick Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-3xl font-bold gradient-text">Mood Dashboard</h2>
          <p className="text-muted-foreground">Track your emotional wellness journey</p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={() => setShowQuickMood(true)} className="flex items-center">
            <Heart className="w-4 h-4 mr-2" />
            Quick Mood Check
          </Button>
          <Button variant="outline" onClick={exportMoodData} disabled={moodHistory.length === 0}>
            <Download className="w-4 h-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Quick Mood Selector */}
      {showQuickMood && (
        <div className="mb-6">
          <MoodSelector
            onMoodSelect={handleQuickMoodSelect}
            showNotes={true}
            title="Quick Mood Check"
            description="How are you feeling right now?"
          />
          <div className="text-center mt-4">
            <Button variant="outline" onClick={() => setShowQuickMood(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Stats Overview */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-primary">{stats.totalEntries}</p>
                  <p className="text-xs text-muted-foreground">Total Entries</p>
                </div>
                <Calendar className="w-8 h-8 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-primary">{stats.averageMood.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">Average Mood</p>
                </div>
                <TrendingUp className="w-8 h-8 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-orange-500">{stats.currentStreak}</p>
                  <p className="text-xs text-muted-foreground">Current Streak</p>
                </div>
                <Target className="w-8 h-8 text-orange-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-green-600">{stats.longestStreak}</p>
                  <p className="text-xs text-muted-foreground">Longest Streak</p>
                </div>
                <Award className="w-8 h-8 text-green-600 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs for Different Views */}
      <Tabs defaultValue="trends" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Mood Trend</CardTitle>
              <CardDescription>Your mood patterns over the last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.weeklyData && stats.weeklyData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={stats.weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis domain={[1, 8]} />
                    <Tooltip 
                      formatter={(value: number) => [
                        `${value} ${getMoodEmoji(value)}`,
                        'Mood Score'
                      ]}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="mood" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No trend data available yet. Record more moods to see patterns!
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mood Distribution</CardTitle>
              <CardDescription>How often you experience different moods</CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.moodDistribution && stats.moodDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stats.moodDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {stats.moodDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No distribution data available yet. Record more moods to see patterns!
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Mood Entries</CardTitle>
              <CardDescription>Your mood tracking history</CardDescription>
            </CardHeader>
            <CardContent>
              {moodHistory.length > 0 ? (
                <div className="space-y-3">
                  {moodHistory.slice(0, 10).map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl">{entry.emoji}</span>
                          <span className="font-medium">{moodTypes.find(m => m.id === entry.mood_type)?.label || 'Unknown'}</span>
                          <Badge variant="outline" className="text-xs">
                            {new Date(entry.created_at).toLocaleDateString()}
                          </Badge>
                        </div>
                        {entry.notes && (
                          <p className="text-sm text-muted-foreground">{entry.notes}</p>
                        )}
                        {entry.activities && entry.activities.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {entry.activities.map((activity) => (
                              <Badge key={activity} variant="secondary" className="text-xs">
                                {activity}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="text-lg font-bold text-primary ml-4">
                        {entry.mood_score}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No mood entries yet. Start tracking your mood to build your history!
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stats?.bestDay && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-600">Best Day</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center space-y-2">
                    <div className="text-4xl">{stats.bestDay.emoji}</div>
                    <div className="text-2xl font-bold">{stats.bestDay.mood_score}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(stats.bestDay.created_at).toLocaleDateString()}
                    </div>
                    {stats.bestDay.notes && (
                      <p className="text-sm italic">{stats.bestDay.notes}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="w-5 h-5 mr-2" />
                  Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats && (
                  <>
                    <div className="p-3 bg-primary/5 rounded-lg">
                      <p className="text-sm">
                        <strong>Mood Trend:</strong> Your mood is{' '}
                        <span className={
                          stats.moodTrend === 'improving' ? 'text-green-600' :
                          stats.moodTrend === 'declining' ? 'text-red-600' :
                          'text-gray-600'
                        }>
                          {stats.moodTrend || 'stable'}
                        </span>
                      </p>
                    </div>
                    <div className="p-3 bg-accent/5 rounded-lg">
                      <p className="text-sm">
                        <strong>Consistency:</strong> You've logged {stats.currentStreak} days in a row. 
                        {stats.currentStreak >= 7 ? ' Amazing dedication! 🌟' : ' Keep it up!'}
                      </p>
                    </div>
                    <div className="p-3 bg-secondary/5 rounded-lg">
                      <p className="text-sm">
                        <strong>Average Mood:</strong> Your overall mood is{' '}
                        {stats.averageMood >= 7 ? 'excellent' :
                         stats.averageMood >= 5 ? 'good' :
                         stats.averageMood >= 3 ? 'moderate' : 'concerning'}.
                        {stats.averageMood < 3 && ' Consider reaching out for support.'}
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MoodDashboard;
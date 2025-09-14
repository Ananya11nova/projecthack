import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Calendar, TrendingUp, Heart, Brain, Activity } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface MoodEntry {
  id: string;
  mood_score: number;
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
}

const MoodTracker = () => {
  const [moodScore, setMoodScore] = useState([5]);
  const [notes, setNotes] = useState('');
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [stats, setStats] = useState<MoodStats | null>(null);
  const { toast } = useToast();

  const activities = [
    'Exercise', 'Sleep', 'Work', 'Social', 'Meditation', 'Music',
    'Reading', 'Cooking', 'Gaming', 'Nature', 'Family', 'Therapy'
  ];

  const moodLabels = {
    1: '😢 Very Sad',
    2: '😔 Sad', 
    3: '😐 Low',
    4: '🙂 Okay',
    5: '😊 Neutral',
    6: '😄 Good',
    7: '😁 Happy',
    8: '🤩 Great',
    9: '🥳 Excellent',
    10: '🌟 Amazing'
  };

  useEffect(() => {
    loadMoodHistory();
  }, []);

  const loadMoodHistory = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase.functions.invoke('mood-tracker', {
        body: { method: 'GET' }
      });

      if (error) throw error;

      setMoodHistory(data.moodHistory || []);
      setStats(data.stats || null);
    } catch (error) {
      console.error('Error loading mood history:', error);
    }
  };

  const saveMoodEntry = async () => {
    setLoading(true);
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
          moodScore: moodScore[0],
          notes,
          activities: selectedActivities
        }
      });

      if (error) throw error;

      toast({
        title: "Mood Recorded",
        description: "Your mood has been saved successfully.",
      });

      // Check for warnings
      if (data.warning) {
        toast({
          title: "💙 We Care About You",
          description: data.warning.message,
          variant: "default",
        });
      }

      // Reset form
      setMoodScore([5]);
      setNotes('');
      setSelectedActivities([]);
      
      // Reload history
      loadMoodHistory();
    } catch (error) {
      console.error('Error saving mood:', error);
      toast({
        title: "Error",
        description: "Failed to save mood entry. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleActivity = (activity: string) => {
    setSelectedActivities(prev => 
      prev.includes(activity) 
        ? prev.filter(a => a !== activity)
        : [...prev, activity]
    );
  };

  const getTrendColor = (trend: string | null) => {
    switch (trend) {
      case 'improving': return 'text-green-600';
      case 'declining': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend: string | null) => {
    switch (trend) {
      case 'improving': return '📈';
      case 'declining': return '📉';
      default: return '📊';
    }
  };

  return (
    <div className="space-y-6">
      {/* Mood Entry Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Heart className="w-5 h-5 mr-2 text-primary" />
            How are you feeling today?
          </CardTitle>
          <CardDescription>
            Track your mood and activities to better understand your mental wellness patterns.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mood Slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Mood Level</label>
              <Badge variant="outline" className="text-lg">
                {moodLabels[moodScore[0] as keyof typeof moodLabels]}
              </Badge>
            </div>
            <Slider
              value={moodScore}
              onValueChange={setMoodScore}
              min={1}
              max={10}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1 - Very Sad</span>
              <span>10 - Amazing</span>
            </div>
          </div>

          {/* Activities */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Activities (Select all that apply)</label>
            <div className="flex flex-wrap gap-2">
              {activities.map(activity => (
                <Badge
                  key={activity}
                  variant={selectedActivities.includes(activity) ? 'default' : 'outline'}
                  className="cursor-pointer hover:bg-primary/20"
                  onClick={() => toggleActivity(activity)}
                >
                  {activity}
                </Badge>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Notes (Optional)</label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What's on your mind? Any thoughts about your day..."
              className="resize-none"
              rows={3}
            />
          </div>

          <Button onClick={saveMoodEntry} disabled={loading} className="w-full">
            {loading ? 'Saving...' : 'Save Mood Entry'}
          </Button>
        </CardContent>
      </Card>

      {/* Stats Card */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-primary" />
              Your Mood Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{stats.totalEntries}</div>
                <div className="text-xs text-muted-foreground">Total Entries</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{stats.averageMood.toFixed(1)}</div>
                <div className="text-xs text-muted-foreground">Average Mood</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${getTrendColor(stats.moodTrend)}`}>
                  {getTrendIcon(stats.moodTrend)}
                </div>
                <div className="text-xs text-muted-foreground capitalize">
                  {stats.moodTrend || 'Stable'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {stats.bestDay ? stats.bestDay.mood_score : '-'}
                </div>
                <div className="text-xs text-muted-foreground">Best Day</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Entries */}
      {moodHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-primary" />
              Recent Entries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {moodHistory.slice(0, 5).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">
                        {moodLabels[entry.mood_score as keyof typeof moodLabels]}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </span>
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
                  <div className="text-2xl font-bold text-primary">
                    {entry.mood_score}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MoodTracker;
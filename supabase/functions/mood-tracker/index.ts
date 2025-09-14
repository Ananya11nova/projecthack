import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

// Enhanced mood type mappings for emoji-based tracking
const moodTypes = {
  'very_sad': { emoji: '😢', label: 'Very Sad', value: 1 },
  'sad': { emoji: '😔', label: 'Sad', value: 2 },
  'angry': { emoji: '😠', label: 'Angry', value: 3 },
  'anxious': { emoji: '😰', label: 'Anxious', value: 4 },
  'neutral': { emoji: '😐', label: 'Neutral', value: 5 },
  'tired': { emoji: '😴', label: 'Tired', value: 6 },
  'happy': { emoji: '😊', label: 'Happy', value: 7 },
  'very_happy': { emoji: '😄', label: 'Very Happy', value: 8 }
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

    if (req.method === 'POST') {
      // Add new enhanced mood entry with emoji support
      const { 
        userId, 
        sessionId,
        moodScore, 
        moodType,
        emoji,
        notes, 
        activities 
      } = await req.json();
      
      console.log("Adding enhanced mood entry for user/session:", userId || sessionId, "Type:", moodType, "Score:", moodScore);

      // Support both new emoji-based format and legacy mood score
      let finalMoodScore = moodScore;
      let finalMoodType = moodType;
      let finalEmoji = emoji;

      // If moodType is provided, use it to set score and emoji
      if (moodType && moodTypes[moodType as keyof typeof moodTypes]) {
        const moodData = moodTypes[moodType as keyof typeof moodTypes];
        finalMoodScore = finalMoodScore || moodData.value;
        finalEmoji = finalEmoji || moodData.emoji;
        finalMoodType = moodType;
      } else if (moodScore) {
        // Legacy support: convert mood score to emoji format
        const moodTypeKey = Object.keys(moodTypes).find(key => 
          moodTypes[key as keyof typeof moodTypes].value === moodScore
        ) as keyof typeof moodTypes;
        
        if (moodTypeKey) {
          finalMoodType = moodTypeKey;
          finalEmoji = moodTypes[moodTypeKey].emoji;
        }
      }

      if (!finalMoodScore || finalMoodScore < 1 || finalMoodScore > 8) {
        throw new Error('Invalid mood score (must be between 1 and 8)');
      }

      // Insert enhanced mood entry
      const { data: moodEntry, error } = await supabase
        .from('mood_entries')
        .insert({
          user_id: userId || null,
          session_id: sessionId || null,
          mood_score: finalMoodScore,
          mood_type: finalMoodType,
          emoji: finalEmoji,
          notes: notes || null,
          activities: activities || []
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating mood entry:', error);
        throw new Error('Failed to save mood entry');
      }

      // Check for concerning patterns (support both authenticated and anonymous users)
      const { data: recentMoods } = await supabase
        .from('mood_entries')
        .select('mood_score, created_at')
        .or(userId ? `user_id.eq.${userId}` : `session_id.eq.${sessionId}`)
        .order('created_at', { ascending: false })
        .limit(7);

      let warning = null;
      if (recentMoods && recentMoods.length >= 3) {
        const avgMood = recentMoods.slice(0, 3).reduce((sum, entry) => sum + entry.mood_score, 0) / 3;
        if (avgMood <= 3) {
          warning = {
            type: 'low_mood_pattern',
            message: 'We notice you\'ve been feeling low lately. Consider reaching out to someone you trust.',
            resources: [
              { name: 'Crisis Helpline', phone: '9152987821', available: '24/7' },
              { name: 'Professional Support', action: 'Consider speaking with a counselor' }
            ]
          };
        }
      }

      return new Response(JSON.stringify({
        success: true,
        moodEntry,
        warning
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else if (req.method === 'GET') {
      // Get enhanced mood history with support for both auth and anonymous users
      const { method, userId, sessionId, days = 30 } = await req.json().catch(() => ({}));
      const url = new URL(req.url);
      const queryUserId = url.searchParams.get('userId') || userId;
      const querySessionId = url.searchParams.get('sessionId') || sessionId;
      const queryDays = parseInt(url.searchParams.get('days') || days.toString());

      if (!queryUserId && !querySessionId) {
        throw new Error('User ID or Session ID is required');
      }

      const { data: moodHistory, error } = await supabase
        .from('mood_entries')
        .select('*')
        .or(queryUserId ? `user_id.eq.${queryUserId}` : `session_id.eq.${querySessionId}`)
        .gte('created_at', new Date(Date.now() - queryDays * 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching mood history:', error);
        throw new Error('Failed to fetch mood history');
      }

      // Calculate enhanced statistics with new features
      const stats = {
        totalEntries: moodHistory?.length || 0,
        averageMood: moodHistory?.length ? 
          moodHistory.reduce((sum, entry) => sum + entry.mood_score, 0) / moodHistory.length : 0,
        moodTrend: null as string | null,
        bestDay: null as any,
        worstDay: null as any,
        currentStreak: 0,
        longestStreak: 0,
        moodDistribution: [] as Array<{ name: string; value: number; color: string }>,
        weeklyData: [] as Array<{ date: string; mood: number; day: string }>
      };

      if (moodHistory && moodHistory.length > 0) {
        stats.bestDay = moodHistory.reduce((best, entry) => 
          entry.mood_score > best.mood_score ? entry : best);
        stats.worstDay = moodHistory.reduce((worst, entry) => 
          entry.mood_score < worst.mood_score ? entry : worst);

        // Calculate streak information
        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 0;
        const today = new Date();
        
        for (let i = 0; i < moodHistory.length; i++) {
          const entryDate = new Date(moodHistory[i].created_at);
          const daysDiff = Math.floor((today.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (daysDiff === i) {
            tempStreak++;
            if (i === 0) currentStreak = tempStreak;
          } else {
            longestStreak = Math.max(longestStreak, tempStreak);
            tempStreak = 0;
          }
        }
        
        stats.currentStreak = currentStreak;
        stats.longestStreak = Math.max(longestStreak, tempStreak);

        // Calculate mood distribution
        const moodCounts: { [key: string]: number } = {};
        moodHistory.forEach(entry => {
          const moodKey = entry.mood_type || 'unknown';
          moodCounts[moodKey] = (moodCounts[moodKey] || 0) + 1;
        });

        stats.moodDistribution = Object.entries(moodCounts).map(([key, count]) => ({
          name: moodTypes[key as keyof typeof moodTypes]?.label || key,
          value: count,
          color: `hsl(${Math.random() * 360}, 70%, 50%)`
        }));

        // Calculate weekly data (last 7 days)
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dayEntries = moodHistory.filter(entry => {
            const entryDate = new Date(entry.created_at);
            return entryDate.toDateString() === date.toDateString();
          });
          
          if (dayEntries.length > 0) {
            const avgMood = dayEntries.reduce((sum, entry) => sum + entry.mood_score, 0) / dayEntries.length;
            last7Days.push({
              date: date.toISOString().split('T')[0],
              mood: Math.round(avgMood * 10) / 10,
              day: date.toLocaleDateString('en', { weekday: 'short' })
            });
          }
        }
        stats.weeklyData = last7Days;

        // Calculate trend (comparing first and second half)
        if (moodHistory.length >= 6) {
          const firstHalf = moodHistory.slice(0, Math.floor(moodHistory.length / 2));
          const secondHalf = moodHistory.slice(Math.floor(moodHistory.length / 2));
          
          const firstAvg = firstHalf.reduce((sum, entry) => sum + entry.mood_score, 0) / firstHalf.length;
          const secondAvg = secondHalf.reduce((sum, entry) => sum + entry.mood_score, 0) / secondHalf.length;
          
          if (firstAvg > secondAvg + 0.5) stats.moodTrend = 'improving';
          else if (secondAvg > firstAvg + 0.5) stats.moodTrend = 'declining';
          else stats.moodTrend = 'stable';
        }
      }

      return new Response(JSON.stringify({
        success: true,
        moodHistory: moodHistory || [],
        stats
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    throw new Error('Method not allowed');

    } catch (error) {
      // Secure error logging
      console.error('Error in mood tracker function:', {
        message: error.message,
        type: error.constructor.name,
        timestamp: new Date().toISOString()
      });
      
      return new Response(JSON.stringify({ 
        error: "Failed to process mood data",
        success: false 
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
});
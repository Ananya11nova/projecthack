import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Sparkles } from 'lucide-react';
import MoodSelector, { MoodType } from './MoodSelector';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface PostChatMoodCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId?: string;
  onMoodRecorded?: (mood: MoodType) => void;
}

const PostChatMoodCapture: React.FC<PostChatMoodCaptureProps> = ({
  isOpen,
  onClose,
  sessionId,
  onMoodRecorded
}) => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleMoodSelect = async (mood: MoodType, notes?: string) => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase.functions.invoke('mood-tracker', {
        body: {
          userId: user?.id || null,
          sessionId: sessionId || null,
          moodType: mood.id,
          moodScore: mood.value,
          emoji: mood.emoji,
          notes: notes || null,
          activities: ['Therapy Chat'] // Automatically tag as therapy chat
        }
      });

      if (error) throw error;

      toast({
        title: "Mood Recorded! 🌟",
        description: `Thank you for sharing that you're feeling ${mood.label.toLowerCase()}. This helps us understand your journey better.`,
      });

      // Show encouraging message based on mood
      setTimeout(() => {
        if (mood.value <= 3) {
          toast({
            title: "💙 You're Not Alone",
            description: "Remember that difficult feelings are temporary. Consider reaching out to someone you trust or a mental health professional.",
            variant: "default",
          });
        } else if (mood.value >= 7) {
          toast({
            title: "🎉 Wonderful!",
            description: "It's great to see you feeling positive! Keep doing what makes you feel good.",
            variant: "default",
          });
        }
      }, 2000);

      onMoodRecorded?.(mood);
      onClose();
    } catch (error) {
      console.error('Error saving post-chat mood:', error);
      toast({
        title: "Error",
        description: "Failed to record your mood. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    toast({
      title: "That's okay!",
      description: "You can always track your mood later in the wellness hub.",
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <DialogTitle>How are you feeling after our chat?</DialogTitle>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <DialogDescription className="text-left">
            Taking a moment to reflect on your emotions after therapy can help you track your progress and identify patterns in your mental wellness journey.
          </DialogDescription>
          <div className="flex flex-wrap gap-2 justify-center py-2">
            <Badge variant="outline" className="bg-primary/10 text-primary">
              🔒 Private & Secure
            </Badge>
            <Badge variant="outline" className="bg-accent/20 text-accent-foreground">
              📊 Progress Tracking
            </Badge>
            <Badge variant="outline" className="bg-security/10 text-security">
              💝 Self-Care Tool
            </Badge>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <MoodSelector
            onMoodSelect={handleMoodSelect}
            loading={loading}
            showNotes={true}
            title="Select your current mood"
            description="Choose the emoji that best describes how you're feeling right now"
          />
          
          <div className="flex justify-center pt-4">
            <Button variant="outline" onClick={handleSkip} disabled={loading}>
              Skip for now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PostChatMoodCapture;
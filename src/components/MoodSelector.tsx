import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart } from 'lucide-react';

export interface MoodType {
  id: string;
  emoji: string;
  label: string;
  value: number;
  color: string;
}

interface MoodSelectorProps {
  onMoodSelect: (mood: MoodType, notes?: string) => Promise<void>;
  loading?: boolean;
  showNotes?: boolean;
  title?: string;
  description?: string;
}

const moodTypes: MoodType[] = [
  { id: 'very_sad', emoji: '😢', label: 'Very Sad', value: 1, color: 'text-red-600' },
  { id: 'sad', emoji: '😔', label: 'Sad', value: 2, color: 'text-red-500' },
  { id: 'angry', emoji: '😠', label: 'Angry', value: 3, color: 'text-orange-600' },
  { id: 'anxious', emoji: '😰', label: 'Anxious', value: 4, color: 'text-yellow-600' },
  { id: 'neutral', emoji: '😐', label: 'Neutral', value: 5, color: 'text-gray-600' },
  { id: 'tired', emoji: '😴', label: 'Tired', value: 6, color: 'text-blue-600' },
  { id: 'happy', emoji: '😊', label: 'Happy', value: 7, color: 'text-green-500' },
  { id: 'very_happy', emoji: '😄', label: 'Very Happy', value: 8, color: 'text-green-600' },
];

const MoodSelector: React.FC<MoodSelectorProps> = ({
  onMoodSelect,
  loading = false,
  showNotes = true,
  title = "How are you feeling right now?",
  description = "Choose the emoji that best represents your current mood"
}) => {
  const [selectedMood, setSelectedMood] = useState<MoodType | null>(null);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleMoodClick = (mood: MoodType) => {
    setSelectedMood(mood);
  };

  const handleSubmit = async () => {
    if (!selectedMood) return;
    
    setIsSubmitting(true);
    try {
      await onMoodSelect(selectedMood, notes);
      setSelectedMood(null);
      setNotes('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto animate-fade-in">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center">
          <Heart className="w-5 h-5 mr-2 text-primary" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Mood Emoji Grid */}
        <div className="grid grid-cols-4 gap-4">
          {moodTypes.map((mood) => (
            <Button
              key={mood.id}
              variant={selectedMood?.id === mood.id ? "default" : "outline"}
              className={`h-20 w-full flex flex-col items-center justify-center space-y-1 transition-all duration-200 hover-scale ${
                selectedMood?.id === mood.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => handleMoodClick(mood)}
              disabled={loading || isSubmitting}
            >
              <span className="text-3xl">{mood.emoji}</span>
              <span className={`text-xs font-medium ${mood.color}`}>
                {mood.label}
              </span>
            </Button>
          ))}
        </div>

        {/* Selected Mood Display */}
        {selectedMood && (
          <div className="text-center p-4 bg-primary/5 rounded-lg border animate-scale-in">
            <div className="flex items-center justify-center space-x-2 text-lg">
              <span className="text-4xl">{selectedMood.emoji}</span>
              <span className="font-medium">You're feeling {selectedMood.label.toLowerCase()}</span>
            </div>
          </div>
        )}

        {/* Notes Section */}
        {showNotes && selectedMood && (
          <div className="space-y-2 animate-fade-in">
            <label className="text-sm font-medium">
              Tell us more about your mood (optional)
            </label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What's contributing to this feeling? Any thoughts you'd like to share..."
              className="resize-none"
              rows={3}
            />
          </div>
        )}

        {/* Submit Button */}
        {selectedMood && (
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting || loading}
            className="w-full animate-fade-in"
            size="lg"
          >
            {isSubmitting ? 'Recording your mood...' : 'Record Mood'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default MoodSelector;
export { moodTypes };
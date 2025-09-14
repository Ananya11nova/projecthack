import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  BookOpen, 
  Heart, 
  Wind, 
  Clock,
  Save,
  ChevronDown,
  ChevronUp 
} from 'lucide-react';

interface JournalEntry {
  id: string;
  content: string;
  entry_type: string;
  language: string;
  created_at: string;
}

interface JournalSidebarProps {
  language: string;
  sessionId?: string;
}

const JournalSidebar = ({ language, sessionId }: JournalSidebarProps) => {
  const [journalText, setJournalText] = useState('');
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [showGratitude, setShowGratitude] = useState(false);
  const [showActionPlan, setShowActionPlan] = useState(false);
  const [gratitudeText, setGratitudeText] = useState('');
  const [actionPlanText, setActionPlanText] = useState('');
  const [showEntries, setShowEntries] = useState(false);
  const { toast } = useToast();

  const texts = {
    English: {
      title: 'Journal & Wellness',
      journal: 'Journal',
      writePlaceholder: 'Write your thoughts here...',
      save: 'Save Entry',
      breathing: 'Breathing Exercise',
      breathingDesc: '4-7-8 Breathing: Inhale for 4 sec → Hold for 7 sec → Exhale for 8 sec. Repeat 4 times.',
      gratitude: 'Gratitude Note',
      gratitudePlaceholder: 'Write something you\'re grateful for...',
      actionPlan: '15-min Action Plan',
      actionPlanDesc: 'Pick one small task and focus only 15 minutes on it.',
      actionPlanPlaceholder: 'What will you focus on for 15 minutes?',
      pastEntries: 'Past Entries',
      saved: 'Entry saved successfully!',
      error: 'Failed to save entry',
      close: 'Close'
    },
    Hindi: {
      title: 'डायरी और कल्याण',
      journal: 'डायरी',
      writePlaceholder: 'यहाँ अपने विचार लिखें...',
      save: 'एंट्री सेव करें',
      breathing: 'सांस लेने का अभ्यास',
      breathingDesc: '4-7-8 सांस लेना: 4 सेकंड सांस लें → 7 सेकंड रोकें → 8 सेकंड छोड़ें। 4 बार दोहराएं।',
      gratitude: 'कृतज्ञता नोट',
      gratitudePlaceholder: 'कुछ लिखें जिसके लिए आप आभारी हैं...',
      actionPlan: '15-मिनट की कार्य योजना',
      actionPlanDesc: 'एक छोटा काम चुनें और सिर्फ 15 मिनट उस पर ध्यान दें।',
      actionPlanPlaceholder: 'आप 15 मिनट तक किस पर ध्यान देंगे?',
      pastEntries: 'पुरानी एंट्रीज',
      saved: 'एंट्री सफलतापूर्वक सेव हो गई!',
      error: 'एंट्री सेव करने में विफल',
      close: 'बंद करें'
    },
    Urdu: {
      title: 'ڈائری اور بہبود',
      journal: 'ڈائری',
      writePlaceholder: 'یہاں اپنے خیالات لکھیں...',
      save: 'انٹری محفوظ کریں',
      breathing: 'سانس لینے کی مشق',
      breathingDesc: '4-7-8 سانس لینا: 4 سیکنڈ سانس لیں → 7 سیکنڈ روکیں → 8 سیکنڈ چھوڑیں۔ 4 بار دہرائیں۔',
      gratitude: 'شکر گزاری کا نوٹ',
      gratitudePlaceholder: 'کچھ لکھیں جس کے لیے آپ شکر گزار ہیں...',
      actionPlan: '15 منٹ کا عمل منصوبہ',
      actionPlanDesc: 'ایک چھوٹا کام منتخب کریں اور صرف 15 منٹ اس پر توجہ دیں۔',
      actionPlanPlaceholder: 'آپ 15 منٹ تک کس پر توجہ دیں گے؟',
      pastEntries: 'پرانی انٹریز',
      saved: 'انٹری کامیابی سے محفوظ ہو گئی!',
      error: 'انٹری محفوظ کرنے میں ناکام',
      close: 'بند کریں'
    }
  };

  const t = texts[language as keyof typeof texts] || texts.English;

  useEffect(() => {
    loadEntries();
  }, [sessionId]);

  const loadEntries = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      
      let query = supabase
        .from('journal_entries')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (user.user) {
        query = query.eq('user_id', user.user.id);
      } else if (sessionId) {
        query = query.eq('session_id', sessionId);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setEntries(data || []);
    } catch (error) {
      console.error('Error loading entries:', error);
    }
  };

  const saveEntry = async (content: string, type: string = 'general') => {
    if (!content.trim()) return;

    setIsLoading(true);
    try {
      const { data: user } = await supabase.auth.getUser();
      
      const { error } = await supabase.from('journal_entries').insert({
        content,
        entry_type: type,
        language,
        user_id: user.user?.id,
        session_id: user.user ? null : sessionId
      });

      if (error) throw error;

      toast({
        title: t.saved,
        duration: 2000,
      });

      loadEntries();
      
      // Clear the appropriate field
      if (type === 'general') setJournalText('');
      if (type === 'gratitude') setGratitudeText('');
      if (type === 'action_plan') setActionPlanText('');
      
    } catch (error) {
      console.error('Error saving entry:', error);
      toast({
        title: t.error,
        variant: 'destructive',
        duration: 2000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEntryTypeIcon = (type: string) => {
    switch (type) {
      case 'gratitude': return <Heart className="w-4 h-4" />;
      case 'breathing': return <Wind className="w-4 h-4" />;
      case 'action_plan': return <Clock className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
  };

  return (
    <div className="w-80 border-l border-border bg-card/50 p-4 space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-4">{t.title}</h3>
        
        {/* Journal Section */}
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              {t.journal}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              placeholder={t.writePlaceholder}
              value={journalText}
              onChange={(e) => setJournalText(e.target.value)}
              rows={3}
              className="resize-none"
            />
            <Button 
              onClick={() => saveEntry(journalText)}
              disabled={isLoading || !journalText.trim()}
              size="sm"
              className="w-full"
            >
              <Save className="w-4 h-4 mr-2" />
              {t.save}
            </Button>
          </CardContent>
        </Card>

        {/* Wellness Tools */}
        <div className="space-y-2">
          <Button
            variant="outline"
            onClick={() => setShowBreathing(!showBreathing)}
            className="w-full justify-start"
            size="sm"
          >
            <Wind className="w-4 h-4 mr-2" />
            {t.breathing}
          </Button>

          {showBreathing && (
            <Card className="ml-4">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground mb-3">{t.breathingDesc}</p>
                <Button 
                  onClick={() => {
                    saveEntry(t.breathingDesc, 'breathing');
                    setShowBreathing(false);
                  }}
                  size="sm"
                  variant="secondary"
                >
                  {t.close}
                </Button>
              </CardContent>
            </Card>
          )}

          <Button
            variant="outline"
            onClick={() => setShowGratitude(!showGratitude)}
            className="w-full justify-start"
            size="sm"
          >
            <Heart className="w-4 h-4 mr-2" />
            {t.gratitude}
          </Button>

          {showGratitude && (
            <Card className="ml-4">
              <CardContent className="p-4 space-y-3">
                <Textarea
                  placeholder={t.gratitudePlaceholder}
                  value={gratitudeText}
                  onChange={(e) => setGratitudeText(e.target.value)}
                  rows={2}
                  className="resize-none"
                />
                <div className="flex gap-2">
                  <Button 
                    onClick={() => saveEntry(gratitudeText, 'gratitude')}
                    disabled={!gratitudeText.trim()}
                    size="sm"
                  >
                    {t.save}
                  </Button>
                  <Button 
                    onClick={() => setShowGratitude(false)}
                    size="sm"
                    variant="secondary"
                  >
                    {t.close}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Button
            variant="outline"
            onClick={() => setShowActionPlan(!showActionPlan)}
            className="w-full justify-start"
            size="sm"
          >
            <Clock className="w-4 h-4 mr-2" />
            {t.actionPlan}
          </Button>

          {showActionPlan && (
            <Card className="ml-4">
              <CardContent className="p-4 space-y-3">
                <p className="text-sm text-muted-foreground">{t.actionPlanDesc}</p>
                <Textarea
                  placeholder={t.actionPlanPlaceholder}
                  value={actionPlanText}
                  onChange={(e) => setActionPlanText(e.target.value)}
                  rows={2}
                  className="resize-none"
                />
                <div className="flex gap-2">
                  <Button 
                    onClick={() => saveEntry(actionPlanText, 'action_plan')}
                    disabled={!actionPlanText.trim()}
                    size="sm"
                  >
                    {t.save}
                  </Button>
                  <Button 
                    onClick={() => setShowActionPlan(false)}
                    size="sm"
                    variant="secondary"
                  >
                    {t.close}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Separator className="my-4" />

        {/* Past Entries */}
        <div>
          <Button
            variant="ghost"
            onClick={() => setShowEntries(!showEntries)}
            className="w-full justify-between p-2 h-auto"
            size="sm"
          >
            <span className="font-medium">{t.pastEntries}</span>
            {showEntries ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>

          {showEntries && (
            <ScrollArea className="h-60 mt-2">
              <div className="space-y-2">
                {entries.map((entry) => (
                  <Card key={entry.id} className="p-3">
                    <div className="flex items-start gap-2 mb-2">
                      {getEntryTypeIcon(entry.entry_type)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="secondary" className="text-xs">
                            {entry.entry_type}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(entry.created_at)}
                          </span>
                        </div>
                        <p className="text-sm line-clamp-3">{entry.content}</p>
                      </div>
                    </div>
                  </Card>
                ))}
                {entries.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No entries yet
                  </p>
                )}
              </div>
            </ScrollArea>
          )}
        </div>
      </div>
    </div>
  );
};

export default JournalSidebar;
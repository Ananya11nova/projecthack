import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield } from 'lucide-react';
import LanguageToggle from './LanguageToggle';
import JournalSidebar from './JournalSidebar';
import PostChatMoodCapture from './PostChatMoodCapture';
import { MoodType } from './MoodSelector';

const EnhancedAIChat = () => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [showMoodCapture, setShowMoodCapture] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  // Simulate post-chat mood capture trigger
  useEffect(() => {
    // Listen for iframe messages or use a timer to trigger mood capture
    const handleChatCompletion = () => {
      // Trigger mood capture after a chat session (you can customize this logic)
      setTimeout(() => {
        setShowMoodCapture(true);
      }, 30000); // Show after 30 seconds as example
    };

    handleChatCompletion();
  }, []);

  const handleMoodRecorded = (mood: MoodType) => {
    console.log('Mood recorded after chat:', mood);
    // You can add additional logic here like analytics tracking
  };

  return (
    <>
      <div className="flex h-[600px]">
        <div className="flex-1 space-y-6">
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <Shield className="w-8 h-8 text-security" />
              <h2 className="text-3xl font-bold gradient-text">AuraMind AI Chat</h2>
              <LanguageToggle 
                currentLanguage={currentLanguage} 
                onLanguageChange={setCurrentLanguage} 
              />
            </div>
          
            <div className="flex flex-wrap gap-2 justify-center mb-4">
              <Badge variant="outline" className="bg-security/10 text-security border-security/20">
                🔒 End-to-End Encrypted
              </Badge>
              <Badge variant="outline" className="bg-accent/20 text-accent-foreground">
                ⏰ Auto-Delete 24h
              </Badge>
              <Badge variant="outline" className="bg-primary/10 text-primary">
                👤 Anonymous Mode
              </Badge>
            </div>
          </div>

          {/* AuraMind Chat Interface */}
          <Card className="glass-card h-[500px] overflow-hidden">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">AuraMind Chat</h3>
                <Badge variant="secondary">AI Assistant</Badge>
              </div>
            </div>
            <iframe
              src="https://www.galichat.com/chat/owgt7r731h5hupf2jlai7"
              className="w-full h-[calc(100%-60px)] border-0"
              title="AuraMind AI Chat"
              allow="microphone; camera; geolocation"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-top-navigation"
            />
          </Card>
        </div>

        {/* Journal Sidebar */}
        <JournalSidebar language={currentLanguage} />
      </div>
      
      {/* Post-Chat Mood Capture Modal */}
      <PostChatMoodCapture
        isOpen={showMoodCapture}
        onClose={() => setShowMoodCapture(false)}
        sessionId={sessionId}
        onMoodRecorded={handleMoodRecorded}
      />
    </>
  );
};

export default EnhancedAIChat;
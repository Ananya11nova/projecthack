import Navigation from '@/components/Navigation';
import EnhancedAIChat from '@/components/EnhancedAIChat';

const Chat = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container-responsive py-8">
        <EnhancedAIChat />
      </div>
    </div>
  );
};

export default Chat;
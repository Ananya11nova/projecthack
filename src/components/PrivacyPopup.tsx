import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Lock, Clock, X, CheckCircle } from 'lucide-react';

const PrivacyPopup = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    // Check if user has seen privacy popup before
    const hasSeenPrivacy = localStorage.getItem('auramind-privacy-seen');
    if (!hasSeenPrivacy) {
      setTimeout(() => setIsVisible(true), 1000); // Show after 1 second
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('auramind-privacy-seen', 'true');
    setIsClosing(true);
    setTimeout(() => setIsVisible(false), 300);
  };

  const handleDismiss = () => {
    setIsClosing(true);
    setTimeout(() => setIsVisible(false), 300);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 bg-black/20 backdrop-blur-sm">
      <Card className={`glass-card max-w-md w-full p-6 transform transition-all duration-300 ${
        isClosing ? 'translate-y-full opacity-0' : 'translate-y-0 opacity-100'
      }`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Shield className="w-6 h-6 text-security" />
            <Badge variant="outline" className="bg-security/10 text-security border-security/20">
              🔒 Privacy First
            </Badge>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleDismiss}
            className="h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <h3 className="text-lg font-bold mb-3 gradient-text">
          Your Privacy is Our Priority
        </h3>

        <div className="space-y-3 mb-6">
          <div className="flex items-center space-x-3">
            <Lock className="w-5 h-5 text-security flex-shrink-0" />
            <div>
              <p className="font-medium text-sm">End-to-End Encryption</p>
              <p className="text-xs text-muted-foreground">AES-256 encryption protects your chats</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Clock className="w-5 h-5 text-security flex-shrink-0" />
            <div>
              <p className="font-medium text-sm">Auto-Delete in 24 Hours</p>
              <p className="text-xs text-muted-foreground">All conversations permanently deleted</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-security flex-shrink-0" />
            <div>
              <p className="font-medium text-sm">No Data Storage</p>
              <p className="text-xs text-muted-foreground">Zero long-term message storage</p>
            </div>
          </div>
        </div>

        <div className="bg-accent/20 rounded-lg p-3 mb-4">
          <p className="text-xs text-muted-foreground text-center">
            <strong>Anonymous Mode:</strong> No registration required. Start chatting immediately with complete privacy.
          </p>
        </div>

        <div className="flex space-x-2">
          <Button 
            onClick={handleAccept}
            className="flex-1 bg-gradient-primary text-primary-foreground hover:opacity-90"
          >
            I Understand
          </Button>
          <Button 
            variant="outline" 
            onClick={handleDismiss}
            className="px-4"
          >
            Later
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-3 text-center">
          🔐 <strong>HTTPS/SSL:</strong> Secure encrypted connection throughout
        </p>
      </Card>
    </div>
  );
};

export default PrivacyPopup;
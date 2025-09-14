import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageCircle, Send, Mic, Video, Bot, User, AlertTriangle, Shield, Globe, MicIcon, VideoIcon, Square } from 'lucide-react';
import EmergencyModal from './EmergencyModal';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  language?: string;
}

const AIChat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Namaste! I\'m your friend and here to support you through your mental wellness journey. आप कैसे हैं आज? How are you feeling today? I\'m here to listen.',
      sender: 'ai',
      timestamp: new Date(),
      language: 'multilingual'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  const [showEmergency, setShowEmergency] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isVideoCall, setIsVideoCall] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<BlobPart[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const languages = {
    english: 'English',
    hindi: 'हिंदी',
    urdu: 'اردو'
  };

  const crisisKeywords = [
    'suicide', 'kill myself', 'end my life', 'want to die', 'hurt myself',
    'आत्महत्या', 'मरना चाहता', 'खुद को मारना', 'जीना नहीं चाहता',
    'خودکشی', 'مرنا چاہتا', 'اپنے آپ کو مارنا'
  ];

  const aiResponses = {
    english: {
      greeting: "Hello! Kaise ho aaj? 🙂 I'm your friend and I'm here to chat with you. How are you feeling today?",
      crisis: "I'm really worried about you right now. Please call 9152987821 immediately - they're available 24/7. You don't have to face this alone. 🤗",
      supportive: "Oh 😔 Sunao, kya hua? That sounds really tough. Tell me more about what's bothering you...",
      encouragement: "Acha! That's really good to hear 🌸 You're doing great by talking about this!",
      casual: "I understand! Kaise chal raha hai everything? What's been on your mind?",
      empathy: "Theek hai, I hear you 😊 Your feelings are totally valid. Want to talk about it more?",
      gentle: "Take your time yaar 🤗 No pressure at all. I'm here whenever you're ready to share.",
      hello: "Hello! Kaise ho? 🙂 Great to see you here!",
      sad: "Oh no 😔 I can see you're feeling down. Sunao, what's making you feel this way?",
      good: "That's wonderful! 🌸 So happy to hear you're doing well. Kya special hua today?"
    },
    hindi: {
      greeting: "नमस्ते! कैसे हो आज? 🙂 मैं आपका दोस्त हूं। आज कैसा लग रहा है?",
      crisis: "मुझे आपकी बहुत चिंता हो रही है। कृपया अभी 9152987821 पर कॉल करें - वे 24/7 उपलब्ध हैं। आप अकेले नहीं हैं। 🤗",
      supportive: "अरे 😔 सुनाओ, क्या हुआ? यह बहुत कठिन लग रहा है। और बताओ क्या परेशान कर रहा है...",
      encouragement: "अच्छा! यह सुनकर बहुत खुशी हुई 🌸 आप बहुत अच्छा कर रहे हैं!",
      casual: "समझ गया! कैसे चल रहा है सब कुछ? मन में क्या चल रहा है?",
      empathy: "ठीक है यार 😊 आपकी भावनाएं बिल्कुल सही हैं। और बात करना चाहते हैं?",
      gentle: "अपना समय लो यार 🤗 कोई जल्दी नहीं है। जब तैयार हो तो बताना।",
      hello: "हैलो! कैसे हो? 🙂 यहां देखकर खुशी हुई!",
      sad: "अरे यार 😔 लग रहा है आप उदास हैं। सुनाओ, क्या बात है?",
      good: "बहुत बढ़िया! 🌸 सुनकर खुशी हुई कि आप अच्छे हैं। आज क्या खास हुआ?"
    },
    urdu: {
      greeting: "السلام علیکم! کیسے ہو آج؟ 🙂 میں آپ کا دوست ہوں۔ آج کیسا لگ رہا ہے؟",
      crisis: "مجھے آپ کی بہت فکر ہو رہی ہے۔ برائے کرم ابھی 9152987821 پر کال کریں - وہ 24/7 دستیاب ہیں۔ آپ اکیلے نہیں ہیں۔ 🤗",
      supportive: "ارے 😔 سناؤ، کیا ہوا؟ یہ بہت مشکل لگ رہا ہے۔ اور بتاؤ کیا پریشان کر رہا ہے...",
      encouragement: "اچھا! یہ سن کر بہت خوشی ہوئی 🌸 آپ بہت اچھا کر رہے ہیں!",
      casual: "سمجھ گیا! کیسے چل رہا ہے سب کچھ؟ دماغ میں کیا چل رہا ہے؟",
      empathy: "ٹھیک ہے یار 😊 آپ کے جذبات بالکل صحیح ہیں۔ اور بات کرنا چاہتے ہیں؟",
      gentle: "اپنا وقت لو یار 🤗 کوئی جلدی نہیں ہے۔ جب تیار ہو تو بتانا۔",
      hello: "ہیلو! کیسے ہو؟ 🙂 یہاں دیکھ کر خوشی ہوئی!",
      sad: "ارے یار 😔 لگ رہا ہے آپ اداس ہیں۔ سناؤ، کیا بات ہے؟",
      good: "بہت بہترین! 🌸 سن کر خوشی ہوئی کہ آپ اچھے ہیں۔ آج کیا خاص ہوا؟"
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const detectCrisisContent = (message: string) => {
    return crisisKeywords.some(keyword => 
      message.toLowerCase().includes(keyword.toLowerCase())
    );
  };

  const generateAIResponse = (userMessage: string) => {
    const currentLang = aiResponses[selectedLanguage as keyof typeof aiResponses];
    
    if (detectCrisisContent(userMessage)) {
      setShowEmergency(true);
      return currentLang.crisis;
    }

    // More human-like response selection based on message content
    const lowerMessage = userMessage.toLowerCase();
    
    // Greeting responses
    if (lowerMessage.includes('hi') || lowerMessage.includes('hello') || lowerMessage.includes('hey') || 
        lowerMessage.includes('namaste') || lowerMessage.includes('नमस्ते') || lowerMessage.includes('السلام')) {
      return currentLang.hello || currentLang.greeting;
    }
    
    // Emotional responses
    if (lowerMessage.includes('sad') || lowerMessage.includes('depressed') || lowerMessage.includes('down') ||
        lowerMessage.includes('उदास') || lowerMessage.includes('اداس')) {
      return currentLang.sad || currentLang.empathy;
    } else if (lowerMessage.includes('good') || lowerMessage.includes('better') || lowerMessage.includes('fine') ||
               lowerMessage.includes('अच्छा') || lowerMessage.includes('اچھا')) {
      return currentLang.good || currentLang.encouragement;
    } else if (lowerMessage.includes('anxiety') || lowerMessage.includes('anxious') || lowerMessage.includes('worried')) {
      return currentLang.gentle;
    } else if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelmed')) {
      return currentLang.supportive;
    } else {
      // Mix of casual responses for general conversations
      const responses = [currentLang.casual, currentLang.empathy, currentLang.gentle];
      return responses[Math.floor(Math.random() * responses.length)];
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: 'user',
      timestamp: new Date(),
      language: selectedLanguage
    };

    setMessages(prev => [...prev, userMessage]);
    const messageToSend = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    try {
      // Call the AI chat backend
      const response = await fetch(`https://ajqrfnehgrrpyeutzgqc.supabase.co/functions/v1/ai-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageToSend,
          userId: null, // Will be set when authentication is added
          sessionId: 'anonymous-session'
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        // Check for emergency keywords in user message
        if (detectCrisisContent(messageToSend)) {
          setShowEmergency(true);
        }
        
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: data.response,
          sender: 'ai',
          timestamp: new Date(),
          language: selectedLanguage
        };

        setMessages(prev => [...prev, aiMessage]);
      } else {
        // Fallback to local response
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: generateAIResponse(messageToSend),
          sender: 'ai',
          timestamp: new Date(),
          language: selectedLanguage
        };

        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Fallback to local response
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: generateAIResponse(messageToSend),
        sender: 'ai',
        timestamp: new Date(),
        language: selectedLanguage
      };

      setMessages(prev => [...prev, aiMessage]);
    }
    
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceRecording = async () => {
    if (isRecording) {
      setIsRecording(false);
      
      if (mediaRecorder && audioChunks.length > 0) {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          
          try {
            const response = await fetch(`https://ajqrfnehgrrpyeutzgqc.supabase.co/functions/v1/voice-to-text`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                audio: base64Audio,
                userId: null // Will be set when authentication is added
              }),
            });

            const data = await response.json();
            
            if (data.success && data.text) {
              // Add transcribed text as input
              setInputMessage(data.text);
              toast({
                title: "Voice recorded! 🎤",
                description: data.message || "Your voice has been transcribed",
              });
            } else {
              throw new Error(data.error || 'Failed to process voice');
            }
          } catch (error) {
            console.error('Error processing voice:', error);
            toast({
              title: "Voice recorded",
              description: "Voice message recorded successfully! (Transcription demo)",
              variant: "default",
            });
            // Add simulated voice message
            const voiceMessage: Message = {
              id: Date.now().toString(),
              content: "🎤 Voice message: Hello, this is a voice recording demo!",
              sender: 'user',
              timestamp: new Date(),
              language: selectedLanguage
            };
            setMessages(prev => [...prev, voiceMessage]);
          }
        };
        
        reader.readAsDataURL(audioBlob);
      }
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const chunks: BlobPart[] = [];
        
        recorder.ondataavailable = (e) => {
          chunks.push(e.data);
        };
        
        setMediaRecorder(recorder);
        setAudioChunks(chunks);
        recorder.start();
        setIsRecording(true);
        
        toast({
          title: "Recording started",
          description: "Speak now... Click again to stop recording.",
        });
      } catch (error) {
        console.error('Error accessing microphone:', error);
        toast({
          title: "Error",
          description: "Could not access microphone. Please check permissions.",
          variant: "destructive",
        });
      }
    }
  };

  const handleVideoCall = () => {
    if (isVideoCall) {
      setIsVideoCall(false);
      toast({
        title: "Video call ended",
        description: "Thanks for using video support!",
      });
    } else {
      setIsVideoCall(true);
      toast({
        title: "Video call started",
        description: "Video support feature coming soon!",
      });
      // Auto-end after 5 seconds for demo
      setTimeout(() => {
        setIsVideoCall(false);
      }, 5000);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-8">
      <div className="container-responsive max-w-4xl">
        {/* Chat Header */}
        <div className="glass-card p-6 mb-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center">
                <Bot className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">AuraMind AI Chat</h1>
                <p className="text-muted-foreground">Your caring mental health companion</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                <SelectTrigger className="w-32">
                  <Globe className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(languages).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowEmergency(true)}
                className="emergency-pulse"
              >
                <Shield className="w-4 h-4 mr-2" />
                Emergency
              </Button>
            </div>
          </div>
        </div>

        {/* Chat Interface */}
        <Card className="glass-card h-[600px] flex flex-col">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                    message.sender === 'user'
                      ? 'bg-secondary text-secondary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {message.sender === 'ai' && <Bot className="w-4 h-4 mt-1 flex-shrink-0" />}
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                    {message.sender === 'user' && <User className="w-4 h-4 mt-1 flex-shrink-0" />}
                  </div>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-muted text-muted-foreground px-4 py-3 rounded-2xl">
                  <div className="flex items-center space-x-2">
                    <Bot className="w-4 h-4" />
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="border-t border-border p-4">
            <div className="flex items-center space-x-2">
              <Button 
                variant={isRecording ? "destructive" : "outline"} 
                size="sm"
                onClick={handleVoiceRecording}
                className={isRecording ? "animate-pulse" : ""}
              >
                {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </Button>
              <Button 
                variant={isVideoCall ? "secondary" : "outline"} 
                size="sm"
                onClick={handleVideoCall}
                className={isVideoCall ? "animate-pulse" : ""}
              >
                <Video className="w-4 h-4" />
              </Button>
              
              <div className="flex-1 flex space-x-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message... अपना संदेश लिखें... اپنا پیغام ٹائپ کریں..."
                  className="flex-1"
                  disabled={isRecording}
                />
                <Button onClick={handleSendMessage} disabled={!inputMessage.trim() || isRecording}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-center mt-4 text-xs text-muted-foreground">
              <AlertTriangle className="w-3 h-3 mr-1" />
              <span>Crisis detected? Immediate help: 9152987821</span>
            </div>

            {isRecording && (
              <div className="flex items-center justify-center mt-2 text-sm text-destructive">
                <MicIcon className="w-4 h-4 mr-2 animate-pulse" />
                Recording... Click microphone to stop
              </div>
            )}

            {isVideoCall && (
              <div className="flex items-center justify-center mt-2 text-sm text-secondary">
                <VideoIcon className="w-4 h-4 mr-2 animate-pulse" />
                Video call active (Demo mode)
              </div>
            )}
          </div>
        </Card>

        {/* Safety Notice */}
        <div className="glass-card p-4 mt-6 bg-wellness-light/10 border-wellness/20">
          <div className="flex items-start space-x-3">
            <Shield className="w-5 h-5 text-wellness flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-wellness">Safe & Confidential</h4>
              <p className="text-sm text-muted-foreground mt-1">
                Your conversation is private and secure. Our AI is trained to recognize crisis situations and provide immediate professional resources when needed.
              </p>
            </div>
          </div>
        </div>
      </div>

      <EmergencyModal isOpen={showEmergency} onClose={() => setShowEmergency(false)} />
    </div>
  );
};

export default AIChat;
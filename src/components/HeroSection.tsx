import { Button } from '@/components/ui/button';
import { MessageCircle, Mic, Video, ArrowRight, Heart, Brain, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/hero-wellness.jpg';

const HeroSection = () => {
  const features = [
    {
      icon: MessageCircle,
      title: 'Text Chat',
      description: 'Friendly AI conversations in Hindi, English & Urdu'
    },
    {
      icon: Mic,
      title: 'Voice Messages',
      description: 'Express yourself naturally with voice'
    },
    {
      icon: Video,
      title: 'Video Calls',
      description: 'Face-to-face support when you need it'
    }
  ];

  const trustIndicators = [
    { icon: Shield, text: '24/7 Crisis Support' },
    { icon: Heart, text: 'Compassionate AI' },
    { icon: Brain, text: 'Evidence-Based' }
  ];

  return (
    <section className="min-h-screen flex items-center justify-center relative overflow-hidden pt-24">
      {/* Background with Glassmorphism */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-accent/10 to-secondary/20" />
      
      {/* Hero Image Background */}
      <div className="absolute inset-0 opacity-30">
        <img 
          src={heroImage}
          alt="Mental wellness illustration"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-background/60" />
      </div>

      <div className="container-responsive relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Hero Content */}
          <div className="space-y-8 animate-fade-in">
            <div className="space-y-4">
              <div className="flex items-center space-x-2 text-secondary font-medium">
                <Heart className="w-5 h-5" />
                <span>Trusted Mental Health Support</span>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold leading-tight">
                Your AI
                <span className="gradient-text block">Mental Health</span>
                Companion
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-xl">
                Connect with AuraMind AI - your caring, multilingual mental health companion. 
                Get support in Hindi, English, or Urdu with our intelligent, empathetic AI that truly understands.
              </p>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap gap-4">
              {trustIndicators.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="flex items-center space-x-2 text-secondary">
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{item.text}</span>
                  </div>
                );
              })}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/chat">
                <Button size="lg" className="group w-full sm:w-auto">
                  Start Chatting Now
                  <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              
              <Link to="/emergency">
                <Button variant="outline" size="lg" className="w-full sm:w-auto emergency-pulse">
                  <Shield className="mr-2 w-4 h-4" />
                  Need Immediate Help
                </Button>
              </Link>
            </div>

            {/* Contact Info */}
            <div className="text-sm text-muted-foreground">
              <p>Crisis Support: <span className="font-bold text-warning">9152987821</span> (24/7)</p>
              <p>General Support: <span className="font-medium">auramind.help@gmail.com</span></p>
            </div>
          </div>

          {/* Feature Cards */}
          <div className="space-y-6 animate-slide-up">
            <div className="glass-card wellness-glow p-8 text-center">
              <h3 className="text-2xl font-bold mb-4">Choose Your Preferred Way</h3>
              <p className="text-muted-foreground mb-6">Connect with our AI companion through multiple channels</p>
              
              <div className="grid gap-4">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <div key={index} className="glass-card p-4 hover:scale-105 transition-transform">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center">
                          <Icon className="w-6 h-6 text-secondary" />
                        </div>
                        <div className="text-left">
                          <h4 className="font-semibold">{feature.title}</h4>
                          <p className="text-sm text-muted-foreground">{feature.description}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Emergency Notice */}
            <div className="glass-card p-6 border-warning/30 bg-warning-light/10">
              <div className="flex items-start space-x-3">
                <Shield className="w-6 h-6 text-warning flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-semibold text-warning">Safe & Confidential</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Your privacy is protected. Our AI is trained to recognize crisis situations and provide immediate resources.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
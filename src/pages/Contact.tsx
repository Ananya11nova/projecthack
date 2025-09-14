import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Mail, Phone, MapPin, User, Heart, Brain, Users, Send } from 'lucide-react';
import Navigation from '@/components/Navigation';

const Contact = () => {

  const teamMembers = [
    {
      name: 'Tanay Saha',
      role: 'Project Lead & Developer',
      image: '/api/placeholder/300/300',
      bio: 'Leading the project development and technical architecture',
      credentials: 'CSE Core - 1st Year'
    },
    {
      name: 'Ananya Das',
      role: 'UI/UX Design',
      image: '/api/placeholder/300/300', 
      bio: 'User interface design and experience optimization',
      credentials: 'BSc Physics - 1st Year'
    },
    {
      name: 'Priyani Mandal',
      role: 'Content & Research',
      image: '/api/placeholder/300/300',
      bio: 'Mental health content research and educational materials',
      credentials: 'BSc Physics - 1st Year'
    },
    {
      name: 'Rajtanu Sahoo',
      role: 'Frontend Development',
      image: '/api/placeholder/300/300',
      bio: 'User interface development and frontend optimization',
      credentials: 'CSE Core - 1st Year'
    },
    {
      name: 'Sayantan Das',
      role: 'Testing & Quality Assurance',
      image: '/api/placeholder/300/300',
      bio: 'Software testing and quality control processes',
      credentials: 'BSc Physics - 1st Year'
    },
    {
      name: 'Juned',
      role: 'AI Integration',
      image: '/api/placeholder/300/300',
      bio: 'Artificial intelligence and machine learning integration',
      credentials: 'CSE Data Science - 1st Year'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 pb-12">
        <div className="container-responsive">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Get in <span className="gradient-text">Touch</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We're here to support you. Reach out to our caring team for assistance, partnerships, or feedback.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            {/* Contact Form */}
            <div className="animate-slide-up">
              <Card className="glass-card p-8">
                <h2 className="text-2xl font-bold mb-6 flex items-center">
                  <Mail className="w-6 h-6 mr-3 text-secondary" />
                  Send Us a Message
                </h2>
                
                <form action="https://formspree.io/f/xnnblvlg" method="POST" className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Name</label>
                      <Input
                        name="name"
                        placeholder="Your full name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <Input
                        name="email"
                        type="email"
                        placeholder="your.email@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Subject</label>
                    <Input
                      name="subject"
                      placeholder="What's this about?"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Message</label>
                    <Textarea
                      name="message"
                      placeholder="Tell us how we can help you..."
                      rows={5}
                      required
                    />
                  </div>

                  <Button type="submit" className="w-full">
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                </form>
              </Card>
            </div>

            {/* Contact Information */}
            <div className="space-y-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Card className="glass-card p-6">
                <h3 className="text-xl font-bold mb-4">Contact Information</h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Mail className="w-5 h-5 text-secondary mt-1" />
                    <div>
                      <p className="font-semibold">General Support</p>
                      <p className="text-muted-foreground">auramind.help@gmail.com</p>
                      <p className="text-sm text-muted-foreground">Response within 24 hours</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Phone className="w-5 h-5 text-destructive mt-1" />
                    <div>
                      <p className="font-semibold">Crisis Helpline</p>
                      <p className="text-destructive font-bold">9152987821</p>
                      <p className="text-sm text-muted-foreground">Available 24/7 for emergencies</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <MapPin className="w-5 h-5 text-secondary mt-1" />
                    <div>
                      <p className="font-semibold">Serving</p>
                      <p className="text-muted-foreground">India & Global Community</p>
                      <p className="text-sm text-muted-foreground">Hindi, English, Urdu support</p>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="glass-card p-6 bg-wellness-light/10 border-wellness/20">
                <h3 className="text-xl font-bold mb-4 text-wellness">Emergency Resources</h3>
                <div className="space-y-3">
                  <p className="text-sm">If you're in immediate danger or having thoughts of self-harm:</p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• Call 9152987821 (24/7 Crisis Line)</li>
                    <li>• Visit your nearest emergency room</li>
                    <li>• Call emergency services: 102</li>
                    <li>• Contact Vandrevala Foundation: 1860 266 2345</li>
                  </ul>
                </div>
              </Card>
            </div>
          </div>

          {/* Team Section */}
          <div className="animate-fade-in">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
                <Users className="w-8 h-8 mr-3 text-secondary" />
                Meet Team AuraMind
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Our dedicated team of mental health professionals, AI specialists, and community advocates
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {teamMembers.map((member, index) => (
                <Card key={index} className="glass-card p-6 text-center hover:scale-105 transition-transform">
                  <div className="w-32 h-32 mx-auto mb-4 bg-gradient-primary rounded-full flex items-center justify-center">
                    <User className="w-16 h-16 text-primary-foreground" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{member.name}</h3>
                  <p className="text-secondary font-medium mb-3">{member.role}</p>
                  <p className="text-sm text-muted-foreground mb-3">{member.bio}</p>
                  <p className="text-xs text-muted-foreground font-medium">{member.credentials}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Mission Statement */}
          <Card className="glass-card p-8 mt-16 text-center wellness-glow">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-center mb-6">
                <Heart className="w-8 h-8 text-secondary mr-3" />
                <Brain className="w-8 h-8 text-secondary" />
              </div>
              <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                At AuraMind AI, we believe mental health support should be accessible, culturally sensitive, and available 24/7. 
                Our AI companion is designed to provide immediate, compassionate care while connecting users with professional resources when needed. 
                We're committed to breaking down barriers to mental health support across language, geography, and economic status.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Contact;
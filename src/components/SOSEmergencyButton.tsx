import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, Phone, MapPin, Send } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

const SOSEmergencyButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [location, setLocation] = useState<{address: string; coordinates?: [number, number]} | null>(null);
  const { toast } = useToast();

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = [position.coords.longitude, position.coords.latitude] as [number, number];
          setLocation({
            address: `Lat: ${position.coords.latitude.toFixed(4)}, Lng: ${position.coords.longitude.toFixed(4)}`,
            coordinates: coords
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          setLocation({ address: 'Location unavailable' });
        }
      );
    } else {
      setLocation({ address: 'Location not supported' });
    }
  };

  const triggerSOS = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!location) {
        getLocation();
      }

      const { data, error } = await supabase.functions.invoke('sos-emergency', {
        body: {
          userId: user?.id || null,
          location,
          message
        }
      });

      if (error) throw error;

      toast({
        title: "🚨 SOS Alert Activated",
        description: "Emergency services have been notified. Help is on the way.",
      });

      setIsOpen(false);
      setMessage('');
    } catch (error) {
      console.error('SOS error:', error);
      toast({
        title: "Error",
        description: "Failed to send SOS alert. Please call 9152987821 directly.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="destructive" 
          size="lg"
          className="fixed bottom-6 right-6 z-50 bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-elegant animate-pulse hover-scale transition-all duration-300 border border-destructive/20"
          onClick={getLocation}
        >
          <AlertTriangle className="w-5 h-5 mr-2" />
          <span className="font-bold">SOS Emergency</span>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md glass-card border-destructive/20">
        <DialogHeader className="text-center">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <AlertTriangle className="w-8 h-8 text-destructive" />
          </div>
          <DialogTitle className="text-2xl font-bold text-destructive">
            Emergency Alert
          </DialogTitle>
          <DialogDescription className="text-base mt-2">
            This will immediately notify emergency services and your emergency contacts.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <Alert className="border-destructive/20 bg-destructive/5 glass-card">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            <AlertDescription className="text-destructive">
              <strong className="text-lg">For immediate danger, call:</strong>
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between p-2 bg-background/50 rounded-lg">
                  <span>🚨 Crisis Helpline:</span>
                  <a href="tel:9152987821" className="font-bold underline hover:text-destructive/80 transition-colors">
                    9152987821
                  </a>
                </div>
                <div className="flex items-center justify-between p-2 bg-background/50 rounded-lg">
                  <span>👮 Police:</span>
                  <a href="tel:100" className="font-bold underline hover:text-destructive/80 transition-colors">
                    100
                  </a>
                </div>
                <div className="flex items-center justify-between p-2 bg-background/50 rounded-lg">
                  <span>🚑 Ambulance:</span>
                  <a href="tel:108" className="font-bold underline hover:text-destructive/80 transition-colors">
                    108
                  </a>
                </div>
              </div>
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <label htmlFor="message" className="text-sm font-medium text-foreground">
              Additional Information (Optional)
            </label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Briefly describe your situation, symptoms, or what help you need..."
              className="resize-none glass-card border-input/50 focus:border-primary/50"
              rows={3}
            />
          </div>

          <div className="glass-card p-3 rounded-lg border-input/50">
            <div className="flex items-center space-x-3 text-sm">
              <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
              <div className="flex-1">
                <p className="font-medium text-foreground">Your Location:</p>
                <p className="text-muted-foreground">
                  {location ? location.address : 'Getting your location...'}
                </p>
              </div>
              {!location && (
                <Button variant="outline" size="sm" onClick={getLocation} className="hover-scale">
                  Get Location
                </Button>
              )}
            </div>
          </div>

          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1 glass-card hover:bg-accent/50 transition-all duration-300"
            >
              Cancel
            </Button>
            <Button
              onClick={triggerSOS}
              disabled={loading}
              className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-elegant hover-scale transition-all duration-300"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-destructive-foreground/30 border-t-destructive-foreground rounded-full animate-spin mr-2"></div>
                  Sending Alert...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2" />
                  Send SOS Alert
                </>
              )}
            </Button>
          </div>

          <div className="text-center glass-card p-3 rounded-lg border-muted/50">
            <p className="text-xs text-muted-foreground">
              🔒 Your location and message will be securely shared with emergency services
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SOSEmergencyButton;
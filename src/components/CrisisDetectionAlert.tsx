import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Phone, Heart, TrendingDown, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface CrisisWarning {
  id: string;
  type: 'mood_decline' | 'crisis_pattern' | 'emergency_keyword';
  severity: 'low' | 'medium' | 'high';
  message: string;
  recommendations: string[];
  created_at: string;
}

interface CrisisDetectionAlertProps {
  userId?: string;
  showMoodWarnings?: boolean;
}

const CrisisDetectionAlert: React.FC<CrisisDetectionAlertProps> = ({ 
  userId, 
  showMoodWarnings = true 
}) => {
  const [warnings, setWarnings] = useState<CrisisWarning[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userId) {
      checkForWarnings();
    }
  }, [userId]);

  const checkForWarnings = async () => {
    setLoading(true);
    try {
      // Check mood patterns using the mood-tracker function
      const { data: moodData, error: moodError } = await supabase.functions.invoke('mood-tracker', {
        body: { 
          method: 'ANALYZE',
          userId: userId 
        }
      });

      if (moodError) {
        console.error('Error checking mood patterns:', moodError);
        return;
      }

      const detectedWarnings: CrisisWarning[] = [];

      // Check for mood decline patterns
      if (moodData?.warnings) {
        moodData.warnings.forEach((warning: any) => {
          detectedWarnings.push({
            id: `mood_${Date.now()}_${Math.random()}`,
            type: 'mood_decline',
            severity: warning.severity || 'medium',
            message: warning.message,
            recommendations: warning.recommendations || [
              'Consider speaking with a mental health professional',
              'Reach out to a trusted friend or family member',
              'Use the crisis helpline if you need immediate support'
            ],
            created_at: new Date().toISOString()
          });
        });
      }

      // Check recent mood entries for concerning patterns
      if (moodData?.stats && moodData.stats.averageMood < 3) {
        detectedWarnings.push({
          id: `low_mood_${Date.now()}`,
          type: 'mood_decline',
          severity: 'high',
          message: 'Your recent mood scores indicate you may be struggling. This is concerning.',
          recommendations: [
            'Please consider calling our crisis helpline: 9152987821',
            'Reach out to emergency contacts for immediate support',
            'Consider seeking professional mental health care'
          ],
          created_at: new Date().toISOString()
        });
      } else if (moodData?.stats && moodData.stats.moodTrend === 'declining') {
        detectedWarnings.push({
          id: `declining_trend_${Date.now()}`,
          type: 'mood_decline',
          severity: 'medium',
          message: 'Your mood has been declining over recent days. We care about your wellbeing.',
          recommendations: [
            'Try engaging in activities that usually make you feel better',
            'Consider talking to someone you trust',
            'Monitor your mood closely and seek help if it worsens'
          ],
          created_at: new Date().toISOString()
        });
      }

      setWarnings(detectedWarnings);
    } catch (error) {
      console.error('Error in crisis detection:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-orange-500 bg-orange-50';
      case 'low': return 'border-yellow-500 bg-yellow-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high': return <Badge variant="destructive">High Priority</Badge>;
      case 'medium': return <Badge className="bg-orange-100 text-orange-800">Medium Priority</Badge>;
      case 'low': return <Badge variant="secondary">Low Priority</Badge>;
      default: return <Badge variant="outline">Notice</Badge>;
    }
  };

  if (!showMoodWarnings || warnings.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {warnings.map((warning) => (
        <Alert key={warning.id} className={getSeverityColor(warning.severity)}>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <Heart className="w-4 h-4" />
                    <span className="font-medium">Mental Wellness Check</span>
                    {getSeverityBadge(warning.severity)}
                  </div>
                  <p className="text-sm mb-3">{warning.message}</p>
                </div>
              </div>
              
              {warning.recommendations && warning.recommendations.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">Recommendations:</div>
                  <ul className="text-sm space-y-1">
                    {warning.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-primary">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {warning.severity === 'high' && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button size="sm" className="bg-red-600 hover:bg-red-700" asChild>
                    <a href="tel:9152987821">
                      <Phone className="w-3 h-3 mr-1" />
                      Crisis Helpline
                    </a>
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <a href="tel:100">Emergency: 100</a>
                  </Button>
                </div>
              )}
              
              <div className="flex items-center text-xs text-muted-foreground pt-2 border-t">
                <Calendar className="w-3 h-3 mr-1" />
                Detected: {new Date(warning.created_at).toLocaleString()}
              </div>
            </div>
          </AlertDescription>
        </Alert>
      ))}
      
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center text-blue-800">
            <Heart className="w-4 h-4 mr-2" />
            You're Not Alone
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-blue-700 mb-3">
            We care about your mental health. If you're struggling, remember that seeking help is a sign of strength.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100" asChild>
              <a href="/chat">Talk to AI Support</a>
            </Button>
            <Button size="sm" variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100" asChild>
              <a href="/resources">Find Resources</a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CrisisDetectionAlert;
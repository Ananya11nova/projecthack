import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Phone, MessageCircle, Shield, Heart, Clock, AlertTriangle, Globe, MapPin } from 'lucide-react';
import Navigation from '@/components/Navigation';

const Emergency = () => {
  const [selectedLanguage, setSelectedLanguage] = useState('english');

  const emergencyContent = {
    english: {
      title: 'Immediate Mental Health Support',
      subtitle: 'You are not alone. Help is available right now.',
      crisis: 'If you are having thoughts of suicide or self-harm, please reach out immediately.',
      resources: [
        {
          name: 'AuraMind Crisis Line',
          number: '9152987821',
          description: 'Immediate counseling support with trained professionals',
          available: '24/7',
          type: 'primary'
        },
        {
          name: 'National Suicide Prevention',
          number: '9820466726',
          description: 'Crisis intervention and suicide prevention',
          available: '24/7',
          type: 'emergency'
        },
        {
          name: 'Vandrevala Foundation',
          number: '1860 266 2345',
          description: 'Free counseling services and mental health support',
          available: '24/7',
          type: 'support'
        },
        {
          name: 'AASRA Helpline',
          number: '91-9820466726',
          description: 'Emotional support and suicide prevention',
          available: '24/7',
          type: 'support'
        }
      ],
      safetySteps: {
        title: 'Immediate Safety Steps',
        steps: [
          'Stay with someone you trust or call a friend/family member',
          'Remove any means of self-harm from your immediate area',
          'Call emergency services (102) if in immediate danger',
          'Go to the nearest hospital emergency room',
          'Use our crisis chat for immediate AI support'
        ]
      },
      selfCare: {
        title: 'While You Wait for Help',
        tips: [
          'Take slow, deep breaths - inhale for 4, hold for 4, exhale for 4',
          'Ground yourself by naming 5 things you can see, 4 you can touch',
          'Listen to calming music or nature sounds',
          'Reach out to a trusted friend or family member',
          'Remember: These feelings are temporary and will pass'
        ]
      }
    },
    hindi: {
      title: 'तत्काल मानसिक स्वास्थ्य सहायता',
      subtitle: 'आप अकेले नहीं हैं। मदद अभी उपलब्ध है।',
      crisis: 'यदि आप आत्महत्या या आत्म-नुकसान के विचार कर रहे हैं, तो कृपया तुरंत संपर्क करें।',
      resources: [
        {
          name: 'AuraMind संकट हेल्पलाइन',
          number: '9152987821',
          description: 'प्रशिक्षित पेशेवरों के साथ तत्काल परामर्श सहायता',
          available: '24/7',
          type: 'primary'
        },
        {
          name: 'राष्ट्रीय आत्महत्या रोकथाम',
          number: '9820466726',
          description: 'संकट हस्तक्षेप और आत्महत्या रोकथाम',
          available: '24/7',
          type: 'emergency'
        },
        {
          name: 'वंद्रेवाला फाउंडेशन',
          number: '1860 266 2345',
          description: 'निःशुल्क परामर्श सेवा और मानसिक स्वास्थ्य सहायता',
          available: '24/7',
          type: 'support'
        }
      ],
      safetySteps: {
        title: 'तत्काल सुरक्षा कदम',
        steps: [
          'किसी विश्वसनीय व्यक्ति के साथ रहें या मित्र/परिवार को कॉल करें',
          'अपने तत्काल क्षेत्र से आत्म-नुकसान के साधन हटा दें',
          'तत्काल खतरे में हों तो आपातकालीन सेवा (102) कॉल करें',
          'निकटतम अस्पताल के आपातकालीन कक्ष में जाएं',
          'तत्काल AI सहायता के लिए हमारे संकट चैट का उपयोग करें'
        ]
      },
      selfCare: {
        title: 'मदद का इंतजार करते समय',
        tips: [
          'धीमी, गहरी सांस लें - 4 तक सांस लें, 4 तक रोकें, 4 तक छोड़ें',
          '5 चीजें जो दिख रही हैं, 4 जिन्हें छू सकते हैं, उन्हें गिनें',
          'शांत संगीत या प्राकृतिक आवाजें सुनें',
          'किसी विश्वसनीय मित्र या परिवारजन से संपर्क करें',
          'याद रखें: ये भावनाएं अस्थायी हैं और बीत जाएंगी'
        ]
      }
    },
    urdu: {
      title: 'فوری ذہنی صحت کی مدد',
      subtitle: 'آپ اکیلے نہیں ہیں۔ مدد ابھی دستیاب ہے۔',
      crisis: 'اگر آپ خودکشی یا خود کو نقصان پہنچانے کے خیالات کر رہے ہیں، تو براہ کرم فوری طور پر رابطہ کریں۔',
      resources: [
        {
          name: 'AuraMind بحرانی ہیلپ لائن',
          number: '9152987821',
          description: 'تربیت یافتہ پیشہ ورانہ افراد کے ساتھ فوری مشاورتی مدد',
          available: '24/7',
          type: 'primary'
        },
        {
          name: 'قومی خودکشی کی روک تھام',
          number: '9820466726',
          description: 'بحرانی مداخلت اور خودکشی کی روک تھام',
          available: '24/7',
          type: 'emergency'
        },
        {
          name: 'وندریوالا فاؤنڈیشن',
          number: '1860 266 2345',
          description: 'مفت مشاورتی خدمات اور ذہنی صحت کی مدد',
          available: '24/7',
          type: 'support'
        }
      ],
      safetySteps: {
        title: 'فوری حفاظتی اقدامات',
        steps: [
          'کسی قابل اعتماد شخص کے ساتھ رہیں یا دوست/خاندان کو کال کریں',
          'اپنے فوری علاقے سے خود کو نقصان پہنچانے کے ذرائع ہٹا دیں',
          'فوری خطرے میں ہوں تو ایمرجنسی سروس (102) کو کال کریں',
          'قریب ترین ہسپتال کے ایمرجنسی روم میں جائیں',
          'فوری AI مدد کے لیے ہماری بحرانی چیٹ استعمال کریں'
        ]
      },
      selfCare: {
        title: 'مدد کا انتظار کرتے وقت',
        tips: [
          'آہستہ، گہری سانس لیں - 4 تک سانس لیں، 4 تک روکیں، 4 تک چھوڑیں',
          '5 چیزیں جو نظر آ رہی ہیں، 4 جن کو چھو سکتے ہیں، انہیں گنیں',
          'پرسکون موسیقی یا قدرتی آوازیں سنیں',
          'کسی قابل اعتماد دوست یا خاندان سے رابطہ کریں',
          'یاد رکھیں: یہ جذبات عارضی ہیں اور گزر جائیں گے'
        ]
      }
    }
  };

  const current = emergencyContent[selectedLanguage as keyof typeof emergencyContent];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 pb-12">
        <div className="container-responsive max-w-4xl">
          {/* Emergency Header */}
          <div className="text-center mb-8 animate-fade-in">
            <div className="flex items-center justify-center mb-4">
              <Shield className="w-12 h-12 text-destructive emergency-pulse" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{current.title}</h1>
            <p className="text-xl text-muted-foreground mb-6">{current.subtitle}</p>
            
            {/* Language Selector */}
            <div className="flex justify-center space-x-2 mb-6">
              {Object.keys(emergencyContent).map((lang) => (
                <Button
                  key={lang}
                  variant={selectedLanguage === lang ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setSelectedLanguage(lang)}
                  className="capitalize"
                >
                  {lang === 'english' ? 'English' : lang === 'hindi' ? 'हिंदी' : 'اردو'}
                </Button>
              ))}
            </div>
          </div>

          {/* Crisis Alert */}
          <Card className="glass-card p-6 mb-8 bg-destructive/10 border-destructive/20 animate-slide-up">
            <div className="flex items-start space-x-4">
              <AlertTriangle className="w-8 h-8 text-destructive flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-bold text-destructive mb-2">Crisis Intervention</h2>
                <p className="text-destructive/90 mb-4">{current.crisis}</p>
                <Button asChild className="emergency-pulse">
                  <a href="tel:9152987821">
                    <Phone className="w-4 h-4 mr-2" />
                    Call Crisis Line Now
                  </a>
                </Button>
              </div>
            </div>
          </Card>

          {/* Emergency Resources */}
          <div className="mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <Phone className="w-6 h-6 mr-3 text-secondary" />
              Emergency Helplines
            </h2>
            
            <div className="grid gap-4">
              {current.resources.map((resource, index) => (
                <Card key={index} className={`glass-card p-6 ${
                  resource.type === 'primary' ? 'wellness-glow' : 
                  resource.type === 'emergency' ? 'border-destructive/30' : ''
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-1">{resource.name}</h3>
                      <p className="text-muted-foreground mb-2">{resource.description}</p>
                      <div className="flex items-center text-sm text-wellness">
                        <Clock className="w-4 h-4 mr-1" />
                        Available {resource.available}
                      </div>
                    </div>
                    <div className="text-right ml-6">
                      <div className="text-xl font-bold text-secondary mb-2">{resource.number}</div>
                      <div className="flex space-x-2">
                        <Button size="sm" asChild>
                          <a href={`tel:${resource.number}`}>
                            <Phone className="w-4 h-4 mr-1" />
                            Call
                          </a>
                        </Button>
                        <Button size="sm" variant="outline" asChild>
                          <a href={`sms:${resource.number}`}>
                            <MessageCircle className="w-4 h-4 mr-1" />
                            Text
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Safety Steps */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <Card className="glass-card p-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <h3 className="text-xl font-bold mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-2 text-wellness" />
                {current.safetySteps.title}
              </h3>
              <div className="space-y-3">
                {current.safetySteps.steps.map((step, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-wellness rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </div>
                    <p className="text-sm">{step}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="glass-card p-6 animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <h3 className="text-xl font-bold mb-4 flex items-center">
                <Heart className="w-5 h-5 mr-2 text-secondary" />
                {current.selfCare.title}
              </h3>
              <div className="space-y-3">
                {current.selfCare.tips.map((tip, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-secondary rounded-full flex-shrink-0 mt-2" />
                    <p className="text-sm">{tip}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Quick Access Actions */}
          <Card className="glass-card p-6 text-center bg-secondary/10 animate-scale-in">
            <h3 className="text-xl font-bold mb-4">Need Immediate Support?</h3>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="emergency-pulse">
                <a href="/chat">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Crisis Chat with AI
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="tel:102">
                  <Phone className="w-5 h-5 mr-2" />
                  Emergency Services (102)
                </a>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Remember: You matter, your life has value, and help is always available.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Emergency;
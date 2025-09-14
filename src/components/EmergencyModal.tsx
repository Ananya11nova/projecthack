import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Phone, MessageCircle, Globe, AlertTriangle, Heart, Clock } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EmergencyModal = ({ isOpen, onClose }: EmergencyModalProps) => {
  const [selectedLanguage, setSelectedLanguage] = useState('english');

  const emergencyResources = {
    english: {
      title: 'Emergency Mental Health Resources',
      crisis: 'If you are having thoughts of suicide or self-harm, please reach out immediately:',
      hotlines: [
        { name: 'AuraMind Crisis Line', number: '9152987821', available: '24/7', description: 'Immediate counseling support' },
        { name: 'National Suicide Prevention', number: '9820466726', available: '24/7', description: 'Crisis intervention' },
        { name: 'Vandrevala Foundation', number: '1860 266 2345', available: '24/7', description: 'Free counseling services' }
      ],
      immediate: 'Immediate Safety Steps:',
      steps: [
        'Stay with someone you trust',
        'Remove any means of self-harm',
        'Call emergency services: 102',
        'Go to nearest hospital emergency room'
      ]
    },
    hindi: {
      title: 'आपातकालीन मानसिक स्वास्थ्य संसाधन',
      crisis: 'यदि आप आत्महत्या या आत्म-नुकसान के विचार कर रहे हैं, तो कृपया तुरंत संपर्क करें:',
      hotlines: [
        { name: 'AuraMind संकट हेल्पलाइन', number: '9152987821', available: '24/7', description: 'तत्काल परामर्श सहायता' },
        { name: 'राष्ट्रीय आत्महत्या रोकथाम', number: '9820466726', available: '24/7', description: 'संकट हस्तक्षेप' },
        { name: 'वंद्रेवाला फाउंडेशन', number: '1860 266 2345', available: '24/7', description: 'निःशुल्क परामर्श सेवा' }
      ],
      immediate: 'तत्काल सुरक्षा कदम:',
      steps: [
        'किसी विश्वसनीय व्यक्ति के साथ रहें',
        'आत्म-नुकसान के साधन हटा दें',
        'आपातकालीन सेवा कॉल करें: 102',
        'निकटतम अस्पताल के आपातकालीन कक्ष में जाएं'
      ]
    },
    urdu: {
      title: 'ہنگامی ذہنی صحت کے وسائل',
      crisis: 'اگر آپ خودکشی یا خود کو نقصان پہنچانے کے خیالات کر رہے ہیں، تو براہ کرم فوری طور پر رابطہ کریں:',
      hotlines: [
        { name: 'AuraMind بحرانی ہیلپ لائن', number: '9152987821', available: '24/7', description: 'فوری مشاورت کی مدد' },
        { name: 'قومی خودکشی کی روک تھام', number: '9820466726', available: '24/7', description: 'بحرانی مداخلت' },
        { name: 'وندریوالا فاؤنڈیشن', number: '1860 266 2345', available: '24/7', description: 'مفت مشاورتی خدمات' }
      ],
      immediate: 'فوری حفاظتی اقدامات:',  
      steps: [
        'کسی قابل اعتماد شخص کے ساتھ رہیں',
        'خود کو نقصان پہنچانے کے ذرائع ہٹا دیں',
        'ایمرجنسی سروس کو کال کریں: 102',
        'قریب ترین ہسپتال کے ایمرجنسی روم میں جائیں'
      ]
    }
  };

  const currentLang = emergencyResources[selectedLanguage as keyof typeof emergencyResources];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-2xl">
            <AlertTriangle className="w-6 h-6 text-warning" />
            <span>{currentLang.title}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Language Selector */}
          <div className="flex space-x-2">
            {Object.keys(emergencyResources).map((lang) => (
              <Button
                key={lang}
                variant={selectedLanguage === lang ? "secondary" : "outline"}
                size="sm"
                onClick={() => setSelectedLanguage(lang)}
                className="capitalize"
              >
                {lang}
              </Button>
            ))}
          </div>

          {/* Crisis Message */}
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Heart className="w-6 h-6 text-destructive flex-shrink-0 mt-1" />
              <p className="text-destructive font-medium">{currentLang.crisis}</p>
            </div>
          </div>

          {/* Emergency Hotlines */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Phone className="w-5 h-5" />
              <span>Emergency Hotlines</span>
            </h3>
            <div className="grid gap-3">
              {currentLang.hotlines.map((hotline, index) => (
                <div key={index} className="glass-card p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">{hotline.name}</h4>
                      <p className="text-sm text-muted-foreground">{hotline.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-secondary">{hotline.number}</div>
                      <div className="flex items-center text-sm text-wellness">
                        <Clock className="w-3 h-3 mr-1" />
                        {hotline.available}
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2 mt-3">
                    <Button size="sm" asChild>
                      <a href={`tel:${hotline.number}`}>
                        <Phone className="w-4 h-4 mr-1" />
                        Call Now
                      </a>
                    </Button>
                    <Button size="sm" variant="outline" asChild>
                      <a href={`sms:${hotline.number}`}>
                        <MessageCircle className="w-4 h-4 mr-1" />
                        Text
                      </a>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Immediate Safety Steps */}
          <div>
            <h3 className="text-lg font-semibold mb-4">{currentLang.immediate}</h3>
            <div className="space-y-2">
              {currentLang.steps.map((step, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-wellness-light/10 rounded-lg">
                  <div className="w-6 h-6 bg-wellness rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {index + 1}
                  </div>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Resources */}
          <div className="glass-card p-4 bg-secondary/10">
            <div className="flex items-start space-x-3">
              <Globe className="w-5 h-5 text-secondary flex-shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold text-secondary">Online Resources</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Visit www.aasra.info for additional mental health resources and support groups in your area.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmergencyModal;
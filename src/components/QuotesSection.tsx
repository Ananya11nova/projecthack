import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Quote, RefreshCw, Heart, Share, Copy, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface QuoteData {
  text: string;
  author: string;
  category: string;
  language: 'english' | 'hindi' | 'urdu';
}

const QuotesSection = () => {
  const [currentQuote, setCurrentQuote] = useState<QuoteData | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<'english' | 'hindi' | 'urdu'>('english');
  const [selectedCategory, setSelectedCategory] = useState('motivation');
  const [favorites, setFavorites] = useState<QuoteData[]>([]);
  const { toast } = useToast();

  const quotes: Record<string, Record<string, QuoteData[]>> = {
    motivation: {
      english: [
        {
          text: "The greatest revolution of our generation is the discovery that human beings, by changing the inner attitudes of their minds, can change the outer aspects of their lives.",
          author: "William James",
          category: "motivation",
          language: "english"
        },
        {
          text: "Your mental health is a priority. Your happiness is essential. Your self-care is a necessity.",
          author: "Anonymous",
          category: "motivation",
          language: "english"
        },
        {
          text: "Healing isn't about erasing your past, but learning to live peacefully with it.",
          author: "Anonymous",
          category: "motivation",
          language: "english"
        },
        {
          text: "You are stronger than you know, braver than you feel, and more loved than you think.",
          author: "Anonymous",
          category: "motivation",
          language: "english"
        }
      ],
      hindi: [
        {
          text: "मानसिक स्वास्थ्य एक यात्रा है, मंजिल नहीं। हर दिन अपने साथ धैर्य रखें।",
          author: "अज्ञात",
          category: "motivation",
          language: "hindi"
        },
        {
          text: "आपकी खुशी आपकी जिम्मेदारी है। इसे प्राथमिकता दें।",
          author: "अज्ञात",
          category: "motivation",
          language: "hindi"
        },
        {
          text: "जीवन में चुनौतियां आती हैं, लेकिन आप उनसे मजबूत हैं।",
          author: "अज्ञात",
          category: "motivation",
          language: "hindi"
        }
      ],
      urdu: [
        {
          text: "ذہنی صحت ایک سفر ہے، منزل نہیں۔ ہر دن اپنے ساتھ صبر رکھیں۔",
          author: "نامعلوم",
          category: "motivation",
          language: "urdu"
        },
        {
          text: "آپ کی خوشی آپ کی ذمہ داری ہے۔ اسے اولیت دیں۔",
          author: "نامعلوم",
          category: "motivation",
          language: "urdu"
        }
      ]
    },
    healing: {
      english: [
        {
          text: "Healing is not about fixing what's broken. It's about rediscovering what was never lost.",
          author: "Anonymous",
          category: "healing",
          language: "english"
        },
        {
          text: "Your healing journey is unique to you. Honor your pace and trust your process.",
          author: "Anonymous",
          category: "healing",
          language: "english"
        },
        {
          text: "Self-compassion is the first step in healing. Be gentle with yourself.",
          author: "Anonymous",
          category: "healing",
          language: "english"
        }
      ],
      hindi: [
        {
          text: "चंगाई का मतलब टूटे हुए को ठीक करना नहीं, बल्कि खुद को फिर से खोजना है।",
          author: "अज्ञात",
          category: "healing",
          language: "hindi"
        },
        {
          text: "अपने दुख को स्वीकार करना चंगाई की शुरुआत है।",
          author: "अज्ञात",
          category: "healing",
          language: "hindi"
        }
      ],
      urdu: [
        {
          text: "شفا کا مطلب ٹوٹے ہوئے کو ٹھیک کرنا نہیں، بلکہ خود کو دوبارہ دریافت کرنا ہے۔",
          author: "نامعلوم",
          category: "healing",
          language: "urdu"
        }
      ]
    },
    mindfulness: {
      english: [
        {
          text: "The present moment is the only time over which we have dominion.",
          author: "Thich Nhat Hanh",
          category: "mindfulness",
          language: "english"
        },
        {
          text: "Mindfulness is about being fully awake in our lives. It is about perceiving the exquisite vividness of each moment.",
          author: "Jon Kabat-Zinn",
          category: "mindfulness",
          language: "english"
        },
        {
          text: "Peace comes from within. Do not seek it without.",
          author: "Buddha",
          category: "mindfulness",
          language: "english"
        }
      ],
      hindi: [
        {
          text: "वर्तमान क्षण ही एकमात्र समय है जिस पर हमारा नियंत्रण है।",
          author: "थिच न्हात हान्ह",
          category: "mindfulness",
          language: "hindi"
        },
        {
          text: "शांति भीतर से आती है। इसे बाहर मत खोजिए।",
          author: "बुद्ध",
          category: "mindfulness",
          language: "hindi"
        }
      ],
      urdu: [
        {
          text: "موجودہ لمحہ ہی واحد وقت ہے جس پر ہمارا کنٹرول ہے۔",
          author: "تھک نات ہان",
          category: "mindfulness",
          language: "urdu"
        }
      ]
    },
    hope: {
      english: [
        {
          text: "Hope is the thing with feathers that perches in the soul and sings the tune without the words and never stops at all.",
          author: "Emily Dickinson",
          category: "hope",
          language: "english"
        },
        {
          text: "Even the darkest night will end and the sun will rise.",
          author: "Victor Hugo",
          category: "hope",
          language: "english"
        },
        {
          text: "Tomorrow is the first day of the rest of your life.",
          author: "Anonymous",
          category: "hope",
          language: "english"
        }
      ],
      hindi: [
        {
          text: "आशा वह चीज़ है जो हमेशा हमारे दिल में बसी रहती है।",
          author: "अज्ञात",
          category: "hope",
          language: "hindi"
        },
        {
          text: "सबसे अंधेरी रात भी खत्म हो जाती है और सूरज निकलता है।",
          author: "विक्टर ह्यूगो",
          category: "hope",
          language: "hindi"
        }
      ],
      urdu: [
        {
          text: "امید وہ چیز ہے جو ہمیشہ ہمارے دل میں بسی رہتی ہے۔",
          author: "نامعلوم",
          category: "hope",
          language: "urdu"
        }
      ]
    }
  };

  const categories = [
    { id: 'motivation', name: 'Motivation', name_hi: 'प्रेरणा', name_ur: 'حوصلہ افزائی' },
    { id: 'healing', name: 'Healing', name_hi: 'चंगाई', name_ur: 'شفا' },
    { id: 'mindfulness', name: 'Mindfulness', name_hi: 'सजगता', name_ur: 'ہوشیاری' },
    { id: 'hope', name: 'Hope', name_hi: 'आशा', name_ur: 'امید' }
  ];

  const languages = [
    { id: 'english', name: 'English', flag: '🇺🇸' },
    { id: 'hindi', name: 'हिंदी', flag: '🇮🇳' },
    { id: 'urdu', name: 'اردو', flag: '🇵🇰' }
  ];

  // Get daily quote (changes based on date)
  const getDailyQuote = () => {
    const quotesForCategory = quotes[selectedCategory]?.[selectedLanguage] || [];
    if (quotesForCategory.length === 0) return null;
    
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
    const index = dayOfYear % quotesForCategory.length;
    
    return quotesForCategory[index];
  };

  // Get random quote
  const getRandomQuote = () => {
    const quotesForCategory = quotes[selectedCategory]?.[selectedLanguage] || [];
    if (quotesForCategory.length === 0) return null;
    
    const randomIndex = Math.floor(Math.random() * quotesForCategory.length);
    return quotesForCategory[randomIndex];
  };

  // Initialize with daily quote
  useEffect(() => {
    const dailyQuote = getDailyQuote();
    setCurrentQuote(dailyQuote);
  }, [selectedLanguage, selectedCategory]);

  const handleRefreshQuote = () => {
    const randomQuote = getRandomQuote();
    setCurrentQuote(randomQuote);
  };

  const handleCopyQuote = () => {
    if (currentQuote) {
      const text = `"${currentQuote.text}" - ${currentQuote.author}`;
      navigator.clipboard.writeText(text);
      toast({
        title: "Quote copied!",
        description: "The quote has been copied to your clipboard.",
      });
    }
  };

  const handleShareQuote = () => {
    if (currentQuote) {
      const text = `"${currentQuote.text}" - ${currentQuote.author}`;
      if (navigator.share) {
        navigator.share({
          title: 'Mental Health Quote',
          text: text,
        });
      } else {
        handleCopyQuote();
      }
    }
  };

  const handleToggleFavorite = () => {
    if (!currentQuote) return;
    
    const isAlreadyFavorite = favorites.some(fav => 
      fav.text === currentQuote.text && fav.author === currentQuote.author
    );
    
    if (isAlreadyFavorite) {
      setFavorites(prev => prev.filter(fav => 
        !(fav.text === currentQuote.text && fav.author === currentQuote.author)
      ));
      toast({
        title: "Removed from favorites",
        description: "Quote removed from your favorites.",
      });
    } else {
      setFavorites(prev => [...prev, currentQuote]);
      toast({
        title: "Added to favorites",
        description: "Quote saved to your favorites.",
      });
    }
  };

  const getCategoryName = (categoryId: string) => {
    const category = categories.find(cat => cat.id === categoryId);
    if (!category) return categoryId;
    
    switch (selectedLanguage) {
      case 'hindi': return category.name_hi;
      case 'urdu': return category.name_ur;
      default: return category.name;
    }
  };

  const isCurrentQuoteFavorite = currentQuote ? favorites.some(fav => 
    fav.text === currentQuote.text && fav.author === currentQuote.author
  ) : false;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4 flex items-center justify-center">
          <Quote className="w-8 h-8 mr-3 text-secondary" />
          Daily Inspiration
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Uplifting quotes and wisdom to support your mental wellness journey
        </p>
      </div>

      {/* Language Selection */}
      <div className="flex justify-center gap-2">
        {languages.map((lang) => (
          <Button
            key={lang.id}
            variant={selectedLanguage === lang.id ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedLanguage(lang.id as any)}
            className="flex items-center space-x-2"
          >
            <span>{lang.flag}</span>
            <span>{lang.name}</span>
          </Button>
        ))}
      </div>

      {/* Category Selection */}
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category.id)}
          >
            {getCategoryName(category.id)}
          </Button>
        ))}
      </div>

      {/* Main Quote Display */}
      <Card className="glass-card p-8 max-w-4xl mx-auto wellness-glow">
        {currentQuote ? (
          <div className="text-center space-y-6">
            <div className="text-center">
              <Quote className="w-12 h-12 mx-auto mb-4 text-secondary opacity-50" />
            </div>
            
            <blockquote 
              className={`text-xl md:text-2xl font-medium leading-relaxed ${
                selectedLanguage === 'urdu' ? 'text-right' : 'text-center'
              }`}
              dir={selectedLanguage === 'urdu' ? 'rtl' : 'ltr'}
            >
              "{currentQuote.text}"
            </blockquote>
            
            <p className="text-muted-foreground text-lg">
              — {currentQuote.author}
            </p>
            
            <div className="flex items-center justify-center space-x-3 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleFavorite}
                className={isCurrentQuoteFavorite ? 'text-red-500 hover:text-red-600' : ''}
              >
                <Heart className={`w-4 h-4 mr-2 ${isCurrentQuoteFavorite ? 'fill-current' : ''}`} />
                {isCurrentQuoteFavorite ? 'Favorited' : 'Favorite'}
              </Button>
              
              <Button variant="outline" size="sm" onClick={handleCopyQuote}>
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </Button>
              
              <Button variant="outline" size="sm" onClick={handleShareQuote}>
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>
              
              <Button variant="outline" size="sm" onClick={handleRefreshQuote}>
                <RefreshCw className="w-4 h-4 mr-2" />
                New Quote
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center text-muted-foreground">
            <Quote className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No quotes available for this category and language.</p>
          </div>
        )}
      </Card>

      {/* Favorites Section */}
      {favorites.length > 0 && (
        <Card className="glass-card p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center">
            <Star className="w-5 h-5 mr-2 text-secondary" />
            Your Favorite Quotes ({favorites.length})
          </h3>
          
          <div className="grid md:grid-cols-2 gap-4 max-h-64 overflow-y-auto">
            {favorites.map((quote, index) => (
              <div 
                key={index} 
                className="p-4 rounded-lg bg-muted/50 cursor-pointer hover:bg-muted transition-colors"
                onClick={() => setCurrentQuote(quote)}
              >
                <p className="text-sm font-medium line-clamp-2 mb-2">
                  "{quote.text}"
                </p>
                <p className="text-xs text-muted-foreground">— {quote.author}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Quote Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((category) => {
          const count = quotes[category.id]?.[selectedLanguage]?.length || 0;
          return (
            <Card key={category.id} className="glass-card p-4 text-center">
              <h4 className="font-medium text-sm mb-1">{getCategoryName(category.id)}</h4>
              <p className="text-2xl font-bold text-secondary">{count}</p>
              <p className="text-xs text-muted-foreground">quotes</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default QuotesSection;
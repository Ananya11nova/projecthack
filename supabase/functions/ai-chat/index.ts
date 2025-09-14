import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, language = 'English', sessionId } = await req.json();

    // Input validation and sanitization
    if (!message || typeof message !== 'string') {
      return new Response(JSON.stringify({ 
        error: "Message is required and must be a string",
        success: false
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Sanitize message length
    if (message.length > 2000) {
      return new Response(JSON.stringify({ 
        error: "Message is too long. Please keep it under 2000 characters.",
        success: false
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Sanitize message content (basic XSS prevention)
    const sanitizedMessage = message.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY');
    const supabase = createClient(supabaseUrl!, supabaseKey!);

    // Get the authorization header to extract user info
    const authHeader = req.headers.get('authorization');
    let userId = null;
    
    if (authHeader) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const { data: { user } } = await supabase.auth.getUser(token);
        userId = user?.id;
      } catch (error) {
        console.log('No valid user session found, proceeding as anonymous');
      }
    }

    // Get recent conversation history for context
    const { data: recentMessages } = await supabase
      .from('chat_messages')
      .select('message, response')
      .eq(sessionId ? 'session_id' : 'user_id', sessionId || userId)
      .order('created_at', { ascending: false })
      .limit(8);

    let response;
    let isCrisis = false;

    // Check for crisis keywords first
    isCrisis = detectCrisisKeywords(sanitizedMessage);
    
    try {
      // Use OpenAI if API key is available
      if (openAIApiKey) {
        response = await generateOpenAIResponse(sanitizedMessage, language, recentMessages || [], isCrisis);
      } else {
        // Fallback to pattern matching
        response = generateFallbackResponse(sanitizedMessage, language);
      }
    } catch (error) {
      console.error('OpenAI API error:', error);
      // Fallback to pattern matching if OpenAI fails
      response = generateFallbackResponse(sanitizedMessage, language);
    }
    
    // Add crisis response if needed
    if (isCrisis) {
      const emergencyResponse = getEmergencyResponse(language);
      response = emergencyResponse + "\n\n" + response;
    }

    // Store the conversation in the database
    try {
      await supabase.from('chat_messages').insert({
        session_id: sessionId,
        user_id: userId,
        message: sanitizedMessage,
        response: response
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
    }

    return new Response(
      JSON.stringify({ 
        response,
        isCrisis,
        language 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error in ai-chat function:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function generateOpenAIResponse(
  message: string, 
  language: string, 
  recentMessages: Array<{ message: string; response: string }>,
  isCrisis: boolean
): Promise<string> {
  const systemPrompts = {
    'English': "You are a supportive therapy chatbot for students facing stress, heartbreak, or trauma (especially Kashmiri students exposed to conflict). Respond with empathy and encouragement. Avoid medical advice. Keep responses concise and supportive.",
    'Hindi': "आप एक सहायक थेरेपी चैटबॉट हैं जो छात्रों को तनाव, ब्रेकअप या ट्रॉमा (खासकर कश्मीरी छात्रों) से जूझने में मदद करता है। सहानुभूतिपूर्ण और प्रोत्साहन भरे उत्तर दें। मेडिकल सलाह न दें।",
    'Urdu': "آپ ایک مددگار تھراپی چیٹ بوٹ ہیں جو طلبہ کو دباؤ، دل ٹوٹنے یا صدمے (خاص طور پر کشمیری طلبہ) سے گزرنے میں مدد کرتا ہے۔ ہمدردی اور حوصلہ افزائی سے جواب دیں۔ طبی مشورہ نہ دیں۔"
  };

  // Build conversation context
  const contextMessages = recentMessages.slice(0, 6).reverse().map(msg => [
    { role: 'user', content: msg.message },
    { role: 'assistant', content: msg.response }
  ]).flat();

  const messages = [
    { role: 'system', content: systemPrompts[language as keyof typeof systemPrompts] || systemPrompts['English'] },
    ...contextMessages,
    { role: 'user', content: message }
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openAIApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: messages,
      max_tokens: 300,
      temperature: 0.7
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

function detectCrisisKeywords(message: string): boolean {
  const crisisKeywords = [
    'suicide', 'kill myself', 'end my life', 'want to die', 'hurt myself',
    'self harm', 'cut myself', 'overdose', 'jump off', 'hang myself',
    'خودکشی', 'اپنے آپ کو مارنا', 'موت', 'خود کو نقصان',
    'आत्महत्या', 'अपने आप को मारना', 'मृत्यु', 'खुद को नुकसान'
  ];
  
  const lowerMessage = message.toLowerCase();
  return crisisKeywords.some(keyword => lowerMessage.includes(keyword.toLowerCase()));
}

function getEmergencyResponse(language: string): string {
  const responses = {
    'English': '🚨 CRISIS SUPPORT: If you\'re in immediate danger, please contact emergency services (911) or Crisis Text Line (text HOME to 741741). National Suicide Prevention Lifeline: 988.',
    'Hindi': '🚨 संकट सहायता: यदि आप तत्काल खतरे में हैं, तो कृपया आपातकालीन सेवाओं (100) या स्थानीय सहायता हॉटलाइन से संपर्क करें।',
    'Urdu': '🚨 بحرانی مدد: اگر آپ فوری خطرے میں ہیں تو براہ کرم ایمرجنسی سروسز (15) یا مقامی مدد کی ہاٹ لائن سے رابطہ کریں۔'
  };
  
  return responses[language as keyof typeof responses] || responses['English'];
}

function generateFallbackResponse(message: string, language: string): string {
  // Simple pattern matching for different types of responses
  const lowerMessage = message.toLowerCase();
  
  const responses = {
    'English': {
      greeting: ["Hello! I'm here to listen and support you. How are you feeling today?", "Hi there! Thank you for reaching out. What's on your mind?"],
      sadness: ["I hear that you're going through a difficult time. Your feelings are valid, and it's okay to feel sad.", "It sounds like you're experiencing some sadness. Remember that it's normal to have difficult emotions."],
      anxiety: ["Anxiety can feel overwhelming, but you're not alone. Let's try some grounding techniques together.", "I understand that anxiety can be scary. Take a deep breath with me - in for 4, hold for 7, out for 8."],
      stress: ["Stress can be really challenging to manage. Let's think about some small steps you can take to feel more in control.", "I hear that you're feeling stressed. What's one small thing you could do right now to take care of yourself?"],
      default: ["Thank you for sharing that with me. Your feelings matter, and I'm here to support you.", "I appreciate you opening up. What you're experiencing is important, and you deserve support."]
    },
    'Hindi': {
      greeting: ["नमस्ते! मैं यहाँ आपकी बात सुनने और आपका साथ देने के लिए हूँ। आज आप कैसा महसूस कर रहे हैं?", "हैलो! मुझसे बात करने के लिए धन्यवाद। आपके मन में क्या बात है?"],
      sadness: ["मैं समझ सकता हूँ कि आप कठिन समय से गुजर रहे हैं। आपकी भावनाएँ वैध हैं, और उदास होना ठीक है।", "लगता है आप उदासी महसूस कर रहे हैं। याद रखें कि कभी-कभी मुश्किल भावनाएँ होना सामान्य है।"],
      anxiety: ["चिंता बहुत भारी लग सकती है, लेकिन आप अकेले नहीं हैं। आइए कुछ शांत करने की तकनीकें करते हैं।", "मैं समझता हूँ कि चिंता डरावनी हो सकती है। मेरे साथ गहरी साँस लें - 4 तक साँस लें, 7 तक रोकें, 8 तक छोड़ें।"],
      stress: ["तनाव का सामना करना वाकई चुनौतीपूर्ण हो सकता है। आइए कुछ छोटे कदमों के बारे में सोचते हैं।", "मैं समझता हूँ कि आप तनाव महसूस कर रहे हैं। अभी आप अपनी देखभाल के लिए कोई एक छोटी सी चीज़ क्या कर सकते हैं?"],
      default: ["मुझसे यह साझा करने के लिए धन्यवाद। आपकी भावनाएँ महत्वपूर्ण हैं, और मैं आपका साथ देने के लिए यहाँ हूँ।", "आपके खुलने की मैं सराहना करता हूँ। आप जिस चीज़ से गुजर रहे हैं वह महत्वपूर्ण है।"]
    },
    'Urdu': {
      greeting: ["السلام علیکم! میں یہاں آپ کی بات سننے اور آپ کا ساتھ دینے کے لیے ہوں۔ آج آپ کیسا محسوس کر رہے ہیں؟", "ہیلو! مجھ سے بات کرنے کے لیے شکریہ۔ آپ کے دل میں کیا بات ہے؟"],
      sadness: ["میں سمجھ سکتا ہوں کہ آپ مشکل وقت سے گزر رہے ہیں۔ آپ کے جذبات درست ہیں، اور اداس ہونا ٹھیک ہے۔", "لگتا ہے آپ اداسی محسوس کر رہے ہیں۔ یاد رکھیں کہ کبھی کبھی مشکل جذبات ہونا عام بات ہے۔"],
      anxiety: ["بے چینی بہت بھاری لگ سکتی ہے، لیکن آپ اکیلے نہیں ہیں۔ آئیے کچھ سکون کی تکنیکیں کرتے ہیں۔", "میں سمجھتا ہوں کہ بے چینی ڈراؤنی ہو سکتی ہے۔ میرے ساتھ گہری سانس لیں - 4 تک سانس لیں، 7 تک روکیں، 8 تک چھوڑیں۔"],
      stress: ["تناؤ کا سامنا کرنا واقعی مشکل ہو سکتا ہے۔ آئیے کچھ چھوٹے قدموں کے بارے میں سوچتے ہیں۔", "میں سمجھتا ہوں کہ آپ تناؤ محسوس کر رہے ہیں۔ ابھی آپ اپنی دیکھ بھال کے لیے کوئی ایک چھوٹی سی چیز کیا کر سکتے ہیں؟"],
      default: ["مجھ سے یہ شیئر کرنے کے لیے شکریہ۔ آپ کے جذبات اہم ہیں، اور میں آپ کا ساتھ دینے کے لیے یہاں ہوں۔", "آپ کے کھلنے کی میں تعریف کرتا ہوں۔ آپ جس چیز سے گزر رہے ہیں وہ اہم ہے۔"]
    }
  };

  const langResponses = responses[language as keyof typeof responses] || responses['English'];
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('नमस्ते') || lowerMessage.includes('السلام علیکم')) {
    return langResponses.greeting[Math.floor(Math.random() * langResponses.greeting.length)];
  } else if (lowerMessage.includes('sad') || lowerMessage.includes('depressed') || lowerMessage.includes('उदास') || lowerMessage.includes('اداس')) {
    return langResponses.sadness[Math.floor(Math.random() * langResponses.sadness.length)];
  } else if (lowerMessage.includes('anxious') || lowerMessage.includes('anxiety') || lowerMessage.includes('worried') || lowerMessage.includes('चिंता') || lowerMessage.includes('بے چینی')) {
    return langResponses.anxiety[Math.floor(Math.random() * langResponses.anxiety.length)];
  } else if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelmed') || lowerMessage.includes('तनाव') || lowerMessage.includes('تناؤ')) {
    return langResponses.stress[Math.floor(Math.random() * langResponses.stress.length)];
  } else {
    return langResponses.default[Math.floor(Math.random() * langResponses.default.length)];
  }
}
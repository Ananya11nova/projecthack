import { Check } from "lucide-react";

const PricingPage = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-primary mb-2">AuraMind Pro</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Upgrade your mental wellness journey with our premium subscription plans. Choose the plan that works best for you and unlock advanced features for better support.
        </p>
      </div>

      <div className="bg-destructive text-destructive-foreground p-4 text-center font-bold mb-12 rounded-lg shadow-lg">
        <i className="fas fa-phone-alt"></i> Crisis Support: 9152987821 (24/7) | 
        <i className="fas fa-envelope ml-4"></i> General Support: auramind.help@gmail.com
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {/* Free Tier */}
        <div className="bg-card border border-border rounded-xl shadow-lg p-8 text-center flex flex-col">
          <h3 className="text-2xl font-bold mb-4">Free Tier</h3>
          <div className="mb-6">
            <span className="text-5xl font-bold">₹0</span>
          </div>
          <ul className="text-left mb-8 space-y-3 flex-grow">
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Text Chat with AI</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Basic Music Library</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Basic Games</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Mood Tracking</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Multilingual Support</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> 24/7 Crisis Support</li>
          </ul>
          <button className="bg-primary text-primary-foreground py-2 px-6 rounded-full font-bold hover:bg-primary/90 transition-colors">Get Started</button>
        </div>

        {/* Standard Tier */}
        <div className="bg-card border-2 border-primary rounded-xl shadow-2xl p-8 text-center relative flex flex-col">
          <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2">
            <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-bold">Most Popular</span>
          </div>
          <h3 className="text-2xl font-bold mb-4">Standard</h3>
          <div className="mb-6">
            <span className="text-5xl font-bold">₹199<span className="text-lg font-normal">/month</span></span>
            <p className="text-info-foreground text-sm mt-1">₹99/month for students</p>
          </div>
          <ul className="text-left mb-8 space-y-3 flex-grow">
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Everything in Free Tier</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Voice Chat with AI</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Premium Music Library</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Premium Games Collection</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Advanced Mood Analytics</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Personalized Insights</li>
          </ul>
          <button className="bg-primary text-primary-foreground py-2 px-6 rounded-full font-bold hover:bg-primary/90 transition-colors">Subscribe Now</button>
        </div>

        {/* Premium Tier */}
        <div className="bg-card border border-border rounded-xl shadow-lg p-8 text-center flex flex-col">
          <h3 className="text-2xl font-bold mb-4">Premium</h3>
          <div className="mb-6">
            <span className="text-5xl font-bold">₹299<span className="text-lg font-normal">/month</span></span>
            <p className="text-info-foreground text-sm mt-1">₹149/month for students</p>
          </div>
          <ul className="text-left mb-8 space-y-3 flex-grow">
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Everything in Standard</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Video Chat with AI Avatar</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Facial Emotion Recognition</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Peer Group Discussions</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Early Access to New Features</li>
            <li className="flex items-center"><Check className="w-5 h-5 text-green-500 mr-2" /> Priority Support</li>
          </ul>
          <button className="bg-primary text-primary-foreground py-2 px-6 rounded-full font-bold hover:bg-primary/90 transition-colors">Subscribe Now</button>
        </div>
      </div>

      <p className="text-center text-muted-foreground italic mb-12">*Counseling sessions available at additional pay-per-session rates</p>

      <div className="bg-card text-card-foreground p-8 text-center rounded-lg shadow-md">
        <p className="font-semibold mb-2">Safe & Confidential: Your privacy is protected</p>
        <p className="text-muted-foreground text-sm mb-4">Our AI is trained to recognize crisis situations and provide immediate resources</p>
        <p className="text-xs text-muted-foreground">&copy; 2025 AuraMind AI. All rights reserved.</p>
      </div>
    </div>
  );
};

export default PricingPage;

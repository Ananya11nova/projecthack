import Navigation from '../components/Navigation';
import HeroSection from '../components/HeroSection';
import TeamSection from '../components/TeamSection';
import PrivacyPopup from '../components/PrivacyPopup';
import { useState } from 'react';
import EmergencyModal from '../components/EmergencyModal';

const Index = () => {
  const [showEmergency, setShowEmergency] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <HeroSection />
      <TeamSection />
      <PrivacyPopup />
      <EmergencyModal isOpen={showEmergency} onClose={() => setShowEmergency(false)} />
    </div>
  );
};

export default Index;

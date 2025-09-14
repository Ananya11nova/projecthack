import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Phone, 
  MapPin, 
  Clock, 
  Search, 
  Filter, 
  Globe,
  AlertCircle,
  Heart,
  Users,
  Building,
  Stethoscope
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface MentalHealthResource {
  id: string;
  name: string;
  type: string;
  phone?: string;
  address?: string;
  location?: {
    city?: string;
    country?: string;
    coordinates?: [number, number];
  };
  availability?: string;
  languages?: string[];
  website?: string;
  description?: string;
  is_verified: boolean;
  distance?: number;
}

const Resources = () => {
  const [resources, setResources] = useState<MentalHealthResource[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [userLocation, setUserLocation] = useState<{lat: number; lng: number} | null>(null);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const { toast } = useToast();

  const resourceTypes = [
    { value: 'all', label: 'All Resources' },
    { value: 'helpline', label: 'Crisis Helplines', icon: Phone },
    { value: 'hospital', label: 'Hospitals', icon: Building },
    { value: 'clinic', label: 'Clinics', icon: Stethoscope },
    { value: 'therapist', label: 'Therapists', icon: Heart },
    { value: 'support_group', label: 'Support Groups', icon: Users }
  ];

  const languages = [
    { value: 'all', label: 'All Languages' },
    { value: 'English', label: 'English' },
    { value: 'Hindi', label: 'Hindi (हिंदी)' },
    { value: 'Urdu', label: 'Urdu (اردو)' },
    { value: 'Tamil', label: 'Tamil (தமிழ்)' },
    { value: 'Bengali', label: 'Bengali (বাংলা)' }
  ];

  useEffect(() => {
    loadResources();
    getCurrentLocation();
  }, [selectedType, selectedLanguage, emergencyMode]);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Geolocation error:', error);
        }
      );
    }
  };

  const loadResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (selectedType !== 'all') params.append('type', selectedType);
      if (selectedLanguage !== 'all') params.append('language', selectedLanguage);
      if (emergencyMode) params.append('emergency', 'true');
      if (userLocation) {
        params.append('lat', userLocation.lat.toString());
        params.append('lng', userLocation.lng.toString());
      }

      const { data, error } = await supabase.functions.invoke('resource-finder', {
        body: {
          type: selectedType !== 'all' ? selectedType : undefined,
          language: selectedLanguage !== 'all' ? selectedLanguage : undefined,
          emergency: emergencyMode,
          location: userLocation
        }
      });

      if (error) throw error;

      setResources(data.resources || []);
    } catch (error) {
      console.error('Error loading resources:', error);
      toast({
        title: "Error",
        description: "Failed to load mental health resources.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    const typeObj = resourceTypes.find(t => t.value === type);
    return typeObj?.icon || Phone;
  };

  const getTypeColor = (type: string) => {
    const colors = {
      helpline: 'bg-red-100 text-red-800 border-red-200',
      hospital: 'bg-blue-100 text-blue-800 border-blue-200',
      clinic: 'bg-green-100 text-green-800 border-green-200',
      therapist: 'bg-purple-100 text-purple-800 border-purple-200',
      support_group: 'bg-orange-100 text-orange-800 border-orange-200'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const filteredResources = resources.filter(resource => 
    resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    resource.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold gradient-text">Mental Health Resources</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Find verified mental health support services near you. Available 24/7 in multiple languages.
        </p>
      </div>

      {/* Emergency Alert */}
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-4">
            <AlertCircle className="w-6 h-6 text-red-600 mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-800">In Crisis? Get Immediate Help</h3>
              <p className="text-red-700 mt-1">
                If you're in immediate danger or having suicidal thoughts, don't wait.
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <Button size="sm" className="bg-red-600 hover:bg-red-700" asChild>
                  <a href="tel:9152987821">
                    <Phone className="w-4 h-4 mr-2" />
                    Crisis Helpline: 9152987821
                  </a>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <a href="tel:100">Emergency: 100</a>
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => setEmergencyMode(!emergencyMode)}
                  className={emergencyMode ? 'bg-red-100' : ''}
                >
                  {emergencyMode ? 'Exit Emergency Mode' : 'Emergency Mode'}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger>
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {resourceTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger>
                <Globe className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map(lang => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={loadResources} disabled={loading}>
              {loading ? 'Loading...' : 'Search'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="grid gap-6">
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-32 bg-gray-200 rounded-lg"></div>
              </div>
            ))}
          </div>
        ) : filteredResources.length > 0 ? (
          <div className="space-y-4">
            {filteredResources.map((resource) => {
              const TypeIcon = getTypeIcon(resource.type);
              return (
                <Card key={resource.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between space-y-4 md:space-y-0">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start space-x-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                            <TypeIcon className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="text-lg font-semibold">{resource.name}</h3>
                              {resource.is_verified && (
                                <Badge variant="secondary" className="text-xs">
                                  ✓ Verified
                                </Badge>
                              )}
                              <Badge className={getTypeColor(resource.type)}>
                                {resource.type.replace('_', ' ')}
                              </Badge>
                            </div>
                            {resource.description && (
                              <p className="text-muted-foreground text-sm mb-2">
                                {resource.description}
                              </p>
                            )}
                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                              {resource.address && (
                                <div className="flex items-center space-x-1">
                                  <MapPin className="w-4 h-4" />
                                  <span>{resource.address}</span>
                                  {resource.distance && (
                                    <span className="text-primary">({resource.distance.toFixed(1)} km)</span>
                                  )}
                                </div>
                              )}
                              {resource.availability && (
                                <div className="flex items-center space-x-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{resource.availability}</span>
                                </div>
                              )}
                            </div>
                            {resource.languages && resource.languages.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {resource.languages.map((lang) => (
                                  <Badge key={lang} variant="outline" className="text-xs">
                                    {lang}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col space-y-2 md:ml-4">
                        {resource.phone && (
                          <Button asChild>
                            <a href={`tel:${resource.phone}`}>
                              <Phone className="w-4 h-4 mr-2" />
                              Call {resource.phone}
                            </a>
                          </Button>
                        )}
                        {resource.website && (
                          <Button variant="outline" asChild>
                            <a href={resource.website} target="_blank" rel="noopener noreferrer">
                              <Globe className="w-4 h-4 mr-2" />
                              Website
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <Search className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Resources Found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search filters or location settings.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Statistics */}
      {filteredResources.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{filteredResources.length}</div>
                <div className="text-xs text-muted-foreground">Resources Found</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {filteredResources.filter(r => r.availability?.includes('24/7')).length}
                </div>
                <div className="text-xs text-muted-foreground">24/7 Available</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {filteredResources.filter(r => r.type === 'helpline').length}
                </div>
                <div className="text-xs text-muted-foreground">Crisis Helplines</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {filteredResources.filter(r => r.is_verified).length}
                </div>
                <div className="text-xs text-muted-foreground">Verified</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Resources;
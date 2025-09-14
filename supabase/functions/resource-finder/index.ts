import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);
    const url = new URL(req.url);
    
    const type = url.searchParams.get('type'); // helpline, clinic, hospital, therapist, support_group
    const city = url.searchParams.get('city');
    const language = url.searchParams.get('language');
    const emergency = url.searchParams.get('emergency') === 'true';

    console.log("Finding resources - Type:", type, "City:", city, "Language:", language, "Emergency:", emergency);

    let query = supabase
      .from('mental_health_resources')
      .select('*');

    // Filter by type
    if (type && type !== 'all') {
      query = query.eq('type', type);
    }

    // Filter by city if provided
    if (city) {
      query = query.or(`location->>'city'.ilike.%${city}%,location->>'country'.ilike.%${city}%`);
    }

    // Filter by language if provided
    if (language) {
      query = query.contains('languages', [language]);
    }

    // For emergencies, prioritize 24/7 services
    if (emergency) {
      query = query.or('availability.eq.24/7,availability.ilike.%emergency%');
    }

    // Only show verified resources
    query = query.eq('is_verified', true);

    // Order by type priority (helplines first for emergencies)
    if (emergency) {
      query = query.order('type', { ascending: true }); // helpline comes first alphabetically
    } else {
      query = query.order('name', { ascending: true });
    }

    const { data: resources, error } = await query.limit(20);

    if (error) {
      console.error('Error fetching resources:', error);
      throw new Error('Failed to fetch mental health resources');
    }

    // Add distance calculation if user location is provided
    const userLat = parseFloat(url.searchParams.get('lat') || '0');
    const userLng = parseFloat(url.searchParams.get('lng') || '0');

    let processedResources = resources || [];

    if (userLat !== 0 && userLng !== 0) {
      processedResources = processedResources.map(resource => {
        if (resource.location && resource.location.coordinates) {
          const [resourceLng, resourceLat] = resource.location.coordinates;
          const distance = calculateDistance(userLat, userLng, resourceLat, resourceLng);
          return { ...resource, distance };
        }
        return resource;
      }).sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));
    }

    // Add quick access emergency info
    const emergencyInfo = {
      crisis_helpline: '9152987821',
      police: '100', 
      ambulance: '108',
      fire: '101',
      disaster_management: '108'
    };

    // Generate helpful suggestions based on query
    const suggestions = generateSuggestions(type, emergency, city);

    return new Response(JSON.stringify({
      success: true,
      resources: processedResources,
      total: processedResources.length,
      emergency_numbers: emergencyInfo,
      suggestions,
      search_info: {
        type: type || 'all',
        city,
        language,
        emergency
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in resource finder function:', error);
    return new Response(JSON.stringify({
      error: error.message,
      success: false
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function generateSuggestions(type: string | null, emergency: boolean, city: string | null): string[] {
  const suggestions = [];

  if (emergency) {
    suggestions.push("For immediate crisis support, call 9152987821");
    suggestions.push("If you're in immediate danger, call 100 (Police)");
    suggestions.push("For medical emergencies, call 108 (Ambulance)");
  }

  if (type === 'helpline') {
    suggestions.push("Helplines are available 24/7 for confidential support");
    suggestions.push("Most helplines offer multilingual support");
  } else if (type === 'therapist') {
    suggestions.push("Consider scheduling regular therapy sessions");
    suggestions.push("Look for therapists who specialize in your specific needs");
  } else if (type === 'support_group') {
    suggestions.push("Support groups provide peer-to-peer understanding");
    suggestions.push("Many support groups meet regularly both online and offline");
  }

  if (!city) {
    suggestions.push("Add your city to find location-specific resources");
  }

  if (!type) {
    suggestions.push("Filter by resource type for more targeted results");
  }

  return suggestions;
}
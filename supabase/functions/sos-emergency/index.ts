import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const resendApiKey = Deno.env.get('RESEND_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { location, message, userId } = await req.json();

    // Input validation
    if (!userId) {
      return new Response(JSON.stringify({ 
        error: "Authentication required for SOS alerts",
        success: false
      }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Sanitize message if provided
    const sanitizedMessage = message ? message.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') : null;
    
    console.log("SOS Alert triggered for user:", userId, "Location:", location);

    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

    // 1. Create SOS alert record
    const { data: sosAlert, error: sosError } = await supabase
      .from('sos_alerts')
      .insert({
        user_id: userId,
        location,
        message,
        status: 'active'
      })
      .select()
      .single();

    if (sosError) {
      console.error('Error creating SOS alert:', sosError);
      throw new Error('Failed to create SOS alert');
    }

    // 2. Get user profile and emergency contacts
    const { data: profile } = await supabase
      .from('profiles')
      .select(`
        *,
        emergency_contacts (*)
      `)
      .eq('user_id', userId)
      .single();

    // 3. Get nearby mental health resources
    const { data: resources } = await supabase
      .from('mental_health_resources')
      .select('*')
      .eq('type', 'helpline')
      .eq('is_verified', true)
      .limit(3);

    // 4. Send emergency emails to contacts if available
    if (profile?.emergency_contacts && profile.emergency_contacts.length > 0 && resendApiKey) {
      for (const contact of profile.emergency_contacts) {
        try {
          const emailBody = `
            <h2>🚨 EMERGENCY ALERT</h2>
            <p><strong>${profile.first_name || 'A user'} needs immediate help!</strong></p>
            
            <div style="background: #fee2e2; padding: 15px; border-radius: 8px; margin: 15px 0;">
              <p><strong>Location:</strong> ${location?.address || 'Location not available'}</p>
              <p><strong>Message:</strong> ${message || 'No additional message'}</p>
              <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
            </div>

            <p><strong>Immediate Action Required:</strong></p>
            <ul>
              <li>📞 Call them immediately: ${profile.phone || 'Phone not available'}</li>
              <li>🆘 Contact emergency services if needed: 108 (India Emergency)</li>
              <li>💬 Reach out for support: 9152987821 (Crisis Helpline)</li>
            </ul>

            <p style="color: #dc2626; font-weight: bold;">This is an automated emergency alert from AuraMind AI.</p>
          `;

          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: 'AuraMind Emergency <emergency@auramind.ai>',
              to: ['auramind.help@gmail.com'], // Emergency response team
              subject: `🚨 EMERGENCY: ${profile.first_name || 'User'} needs immediate help`,
              html: emailBody,
            }),
          });

          console.log(`Emergency email sent for contact: ${contact.name}`);
        } catch (emailError) {
          console.error(`Failed to send emergency email for ${contact.name}:`, emailError);
        }
      }
    }

    // 5. Return response with resources
    return new Response(JSON.stringify({
      success: true,
      alertId: sosAlert.id,
      message: 'SOS alert activated successfully',
      resources: resources || [],
      emergencyNumber: '9152987821',
      policeNumber: '100',
      ambulanceNumber: '108'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    // Secure error logging
    console.error('Error in SOS emergency function:', {
      message: error.message,
      type: error.constructor.name,
      timestamp: new Date().toISOString()
    });
    
    return new Response(JSON.stringify({ 
      error: "Failed to process emergency alert. Please contact emergency services directly.",
      success: false
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
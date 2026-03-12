import { useNavigate } from "react-router-dom";
import { Phone, Heart, MapPin, MessageCircle, Users, Activity, Pill, Video } from 'lucide-react';
import Layout from '@/components/Layout';
import FeatureCard from '@/components/FeatureCard';
import EmergencyButton from '@/components/EmergencyButton';
import { toast } from '@/hooks/use-toast';
import { useAuth } from "@/AuthContext";
import { db } from "@/firebase";
import { getFunctions, httpsCallable } from "firebase/functions";
import { doc, getDoc } from "firebase/firestore"; 

const Index = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const handleSOSClick = async () => {
    if (!currentUser) {
      toast({
        title: "Please Log In",
        description: "You need to be logged in to use the SOS feature.",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    const makeEmergencyCall = (contact) => {
      if (!contact || !contact.phone) {
        toast({ title: "Contact has no phone number.", variant: "destructive" });
        return;
      }
      // This will now attempt to open the dialer for each contact automatically.
      // The browser will still likely ask for permission for each call.
      const telLink = `tel:${contact.phone}`;
      window.location.href = telLink;
      toast({
        title: `Attempting to call ${contact.name}`,
        variant: "destructive",
      });
    };

    const sendEmergencySMS = (contacts, location, userName) => {
      if (!contacts || contacts.length === 0) {
        return;
      }
      // Create a comma-separated list of phone numbers for the SMS recipient list
      const phoneNumbers = contacts.map(c => c.phone).filter(Boolean).join(',');

      if (!phoneNumbers) {
        toast({ title: "No contacts have phone numbers for SMS." });
        return;
      }

      const googleMapsLink = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
      const message = `Emergency! This is an SOS from ${userName}. My current location is: ${googleMapsLink}`;
      
      // The 'sms:' URI scheme can often take multiple numbers, separated by commas.
      // The separator for the body depends on the OS. '?' is for Android, '&' is for iOS.
      // We will use '?' as it's more common, but this may vary.
      const smsLink = `sms:${phoneNumbers}?body=${encodeURIComponent(message)}`;

      toast({
        title: "Preparing SOS Message",
        description: "Your messaging app will open with a pre-filled message for your contacts.",
      });
      window.location.href = smsLink; // Use location.href for better mobile compatibility
    };

    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      const location = { latitude, longitude };

      const docRef = doc(db, "users", currentUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const profile = docSnap.data();
        const contacts = profile.emergencyContacts || [];
        
        if (contacts.length > 0) {
          // This is where we call the Firebase Cloud Function
          const functions = getFunctions();
          const sendSOSAlert = httpsCallable(functions, 'sendSOSAlert');
          sendSOSAlert({ contacts, location, userName: profile.name || 'A user' })
            .then((result) => {
              console.log("Cloud function executed, result:", result);
              toast({
                title: "SOS Alert Sent",
                description: "Your emergency contacts have been notified via the backend.",
                variant: "destructive",
              });
            })
            .catch((error) => {
              console.error("Error calling cloud function:", error);
              let description = "Could not send alert via backend. Please try again.";
              if (error.code === 'functions/not-found') {
                description = "SOS feature not configured on the server. (Function 'sendSOSAlert' not found).";
              } else if (error.code === 'functions/internal') {
                description = "The server had an internal error. Check the Cloud Function logs in your Firebase project for details.";
              } else if (error.message) {
                description = `Error: ${error.message}`;
              }
              toast({
                title: "SOS Send Error",
                description: description,
                variant: "destructive",
              });
            })
            .finally(() => {
              // STEP 1: Open a single SMS to all contacts.
              sendEmergencySMS(contacts, location, profile.name || 'A user');

              // STEP 2: Sequentially prompt for calls after a short delay
              // This delay gives the user time to handle the SMS before call prompts appear.
              contacts.forEach(contact => {
                // We use window.confirm here to prevent the browser from being overwhelmed
                // and to give the user control over who to call next.
                if (window.confirm(`Do you want to call ${contact.name}?`)) {
                  makeEmergencyCall(contact);
                }
              });
            });
        } else {
          toast({
            title: "No Emergency Contacts",
            description: "Please add emergency contacts in your profile to use the SOS feature.",
          });
          navigate('/profile');
        }
      }

    }, (error) => {
      console.error("Error getting location for SOS:", error);
      toast({
        title: "Location Error",
        description: "Could not get your location. Please ensure location services are enabled.",
        variant: "destructive",
      });
    });
  };

  const getFeatureVariant = (index) => {
    const variants = ['default', 'emergency', 'success', 'warning', 'info', 'purple', 'teal', 'orange'];
    return variants[index % variants.length];
  };

  const features = [
    {
      icon: Phone,
      title: "Emergency Services",
      description: "Get instant guidance for fire, medical, and police emergencies",
      onClick: () => navigate('/emergency'),
    },
    {
      icon: Heart,
      title: "First Aid Assistant",
      description: "Voice and text-based first aid guidance with video tutorials",
      onClick: () => navigate('/first-aid'),
    },
    {
      icon: MapPin,
      title: "Nearby Services",
      description: "Find hospitals, pharmacies, blood banks, and emergency services",
      onClick: () => navigate('/nearby'),
    },
    {
      icon: MessageCircle,
      title: "AI Health Assistant",
      description: "Get health tips, mental wellness support, and medical guidance",
      onClick: () => navigate('/chat'),
    },
    {
      icon: Pill,
      title: "Medicine Suggestions",
      description: "AI-powered recommendations for common health problems",
      onClick: () => navigate('/medicine'),
    },
    {
      icon: Video,
      title: "Video First Aid Guides",
      description: "Step-by-step video instructions for emergency situations",
      onClick: () => navigate('/video-guides'),
    },
    {
      icon: Users,
      title: "Profile & Settings",
      description: "Manage personal info, medical records, and emergency contacts",
      onClick: () => navigate('/profile'),
    },
    {
      icon: Users,
      title: "Emergency QR Code",
      description: "Generate a QR code for your emergency profile",
      onClick: () => navigate('/emergency-qr'),
    },
  ];

  return (
    <Layout>
      <div className="px-4 py-6">
        <div className="relative overflow-hidden">
          {/* Header */}
          <div className="text-center mb-8 animate-fade-in pt-4">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-professional rounded-full shadow-medical mb-4 ring-4 ring-white/20">
              <Heart className="h-12 w-12 text-white" />
            </div>
            <h1 className="text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400 mb-2">
              Lifeline AI
            </h1>
            <p className="text-muted-foreground text-lg max-w-md mx-auto">Your Professional Emergency Health Assistant</p>
          </div>

          {/* Emergency SOS Button */}
          <div className="flex justify-center mb-12 animate-bounce-in" style={{ animationDelay: '0.2s' }}>
            <EmergencyButton onClick={handleSOSClick} />
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            {features.map((feature, index) => (
              <div 
                key={index}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.05 + 0.5}s` }}
              >
                <FeatureCard
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  onClick={feature.onClick}
                  variant={getFeatureVariant(index)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
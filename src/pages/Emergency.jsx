import { useState } from 'react';
import { ArrowLeft, Phone, Flame, Heart, Shield, Car, AlertTriangle, Mic, MicOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import FeatureCard from '@/components/FeatureCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';

const Emergency = () => {
  const [isListening, setIsListening] = useState(false);
  const [selectedEmergency, setSelectedEmergency] = useState(null);

  const emergencyTypes = [
    {
      icon: Flame,
      title: "Fire Emergency",
      description: "Fire incidents, smoke, burning buildings",
      contact: "Fire Department - 101",
      guidance: [
        "Evacuate immediately if safe to do so",
        "Call 101 (Fire Department)",
        "Stay low to avoid smoke inhalation",
        "Feel doors before opening them",
        "Never use elevators during a fire"
      ]
    },
    {
      icon: Heart,
      title: "Medical Emergency",
      description: "Heart attack, stroke, severe injuries",
      contact: "Medical Emergency - 108",
      guidance: [
        "Call 108 (Medical Emergency) immediately",
        "Keep the person calm and still",
        "Check for breathing and pulse",
        "Apply pressure to bleeding wounds",
        "Do not move severely injured persons"
      ]
    },
    {
      icon: Shield,
      title: "Police Emergency",
      description: "Crime, violence, security threats",
      contact: "Police - 100",
      guidance: [
        "Call 100 (Police) immediately",
        "Move to a safe location if possible",
        "Do not confront dangerous individuals",
        "Provide clear location information",
        "Stay on the line with dispatcher"
      ]
    },
    {
      icon: Car,
      title: "Road Accident",
      description: "Vehicle accidents, road incidents",
      contact: "Emergency - 108/100",
      guidance: [
        "Move to safety away from traffic",
        "Call 108 for medical help",
        "Call 100 if police needed",
        "Turn on hazard lights",
        "Check for injuries but don't move victims"
      ]
    },
    {
      icon: AlertTriangle,
      title: "Disaster Management",
      description: "Earthquakes, floods, cyclones, disasters",
      contact: "NDRF - 9711077372",
      guidance: [
        "Call NDRF disaster helpline 9711077372",
        "Move to higher ground for floods",
        "Take shelter under sturdy table for earthquakes",
        "Stay indoors during cyclones",
        "Follow evacuation orders immediately",
        "Have emergency kit ready"
      ]
    },
    {
      icon: Phone,
      title: "Ambulance Service",
      description: "Medical transport, emergency patient care",
      contact: "Ambulance - 102/108",
      guidance: [
        "Call 102 or 108 for ambulance",
        "Provide exact location and landmarks",
        "Describe patient's condition clearly",
        "Keep patient stable until arrival",
        "Prepare necessary documents",
        "Ensure clear path for ambulance"
      ]
    },
    {
      icon: Heart,
      title: "Women Helpline",
      description: "Women safety, harassment, domestic violence",
      contact: "Women Helpline - 181/1091",
      guidance: [
        "Call 181 for women in distress",
        "Available 24/7 in multiple languages",
        "Can provide counseling and legal aid",
        "Maintains confidentiality",
        "Can arrange police assistance",
        "Provides shelter information"
      ]
    },
    {
      icon: Shield,
      title: "Child Helpline",
      description: "Child abuse, trafficking, missing children",
      contact: "Child Helpline - 1098",
      guidance: [
        "Call 1098 for child in need",
        "Report child abuse or neglect",
        "Missing child information",
        "24/7 emergency response",
        "Counseling services available",
        "Connect to nearest CWC"
      ]
    },
    {
      icon: Phone,
      title: "Tourist Emergency",
      description: "Tourist safety, lost passport, scams",
      contact: "Tourist Helpline - 1363",
      guidance: [
        "Call 1363 for tourist assistance",
        "Available in multiple languages",
        "Help with lost documents",
        "Report tourist scams",
        "Emergency accommodation",
        "Embassy contact assistance"
      ]
    },
    {
      icon: Car,
      title: "Railway Emergency",
      description: "Train accidents, railway security",
      contact: "Railway Protection - 182",
      guidance: [
        "Call 182 for railway emergencies",
        "Pull chain in train emergencies",
        "Report suspicious activities",
        "Medical emergencies on trains",
        "Theft and security issues",
        "Track-related incidents"
      ]
    },
    {
      icon: AlertTriangle,
      title: "Gas Emergency",
      description: "Gas leaks, LPG cylinder issues",
      contact: "Gas Emergency - 1906",
      guidance: [
        "Call 1906 for gas leaks",
        "Evacuate area immediately",
        "Do not use electrical switches",
        "Extinguish all flames",
        "Open windows and doors",
        "Do not smoke or use mobile phones near leak"
      ]
    },
    {
      icon: Phone,
      title: "Electricity Emergency",
      description: "Power cuts, electrical hazards, fallen wires",
      contact: "Electricity Board - 1912",
      guidance: [
        "Call 1912 for electrical emergencies",
        "Report fallen power lines",
        "Do not touch fallen wires",
        "Report power outages",
        "Electrical fire emergencies",
        "Stay away from water near electrical hazards"
      ]
    },
    {
      icon: Heart,
      title: "Mental Health Crisis",
      description: "Suicide prevention, mental health emergency",
      contact: "Mental Health - 9152987821",
      guidance: [
        "Call mental health helpline immediately",
        "Listen without judgment",
        "Remove means of self-harm",
        "Stay with person until help arrives",
        "Encourage professional help",
        "Follow up with ongoing support"
      ]
    },
    {
      icon: Shield,
      title: "Cyber Crime",
      description: "Online fraud, cyber threats, digital crimes",
      contact: "Cyber Crime - 1930",
      guidance: [
        "Call 1930 for cyber crime reporting",
        "Do not share OTP or passwords",
        "Report online fraud immediately",
        "Preserve evidence (screenshots)",
        "Block suspicious accounts",
        "Change passwords if compromised"
      ]
    },
    {
      icon: Phone,
      title: "Senior Citizen Helpline",
      description: "Elder abuse, senior citizen emergencies",
      contact: "Elder Helpline - 14567",
      guidance: [
        "Call 14567 for senior citizen help",
        "Report elder abuse or neglect",
        "Medical emergency assistance",
        "Legal aid and counseling",
        "Pension and welfare queries",
        "24/7 emergency response"
      ]
    }
  ];

  const toggleVoiceGuidance = () => {
    setIsListening(!isListening);
    toast({
      title: isListening ? "Voice Guidance Stopped" : "Voice Guidance Started",
      description: isListening ? "Audio guidance has been turned off" : "Audio guidance is now active",
    });
  };

  const handleEmergencySelect = (emergency) => {
    setSelectedEmergency(emergency.title);
    toast({
      title: "Emergency Type Selected",
      description: `Following guidance for: ${emergency.title}`,
    });
  };

  const makeEmergencyCall = (contact) => {
    // Extract numbers and special characters like '*' or '#'
    const numberMatch = contact.match(/[\d*#]+/g);
    if (numberMatch) {
      const number = numberMatch.join('');
      const telLink = `tel:${number}`;
      window.location.href = telLink;
      toast({
        title: "Opening Dialer",
        description: `Preparing to call ${contact}`,
        variant: "destructive",
      });
    } else {
      toast({
        title: "No Number Found",
        description: `Could not find a valid number for ${contact}`,
        variant: "destructive",
      });
    }
  };

  return (
    <Layout>
      <div className="px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="flex items-center text-muted-foreground">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Home
          </Link>
          <Button
            onClick={toggleVoiceGuidance}
            variant={isListening ? "destructive" : "outline"}
            size="sm"
            className="flex items-center"
          >
            {isListening ? <MicOff className="h-4 w-4 mr-2" /> : <Mic className="h-4 w-4 mr-2" />}
            {isListening ? "Stop Voice" : "Voice Guide"}
          </Button>
        </div>

        <div className="text-center mb-8">
          <AlertTriangle className="h-12 w-12 text-emergency mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Emergency Services</h1>
          <p className="text-muted-foreground">Select your emergency type for immediate guidance</p>
        </div>

        {/* Emergency Types */}
        <div className="space-y-4 mb-8">
          {emergencyTypes.map((emergency, index) => (
            <FeatureCard
              key={index}
              icon={emergency.icon}
              title={emergency.title}
              description={emergency.description}
              onClick={() => handleEmergencySelect(emergency)}
              variant={emergency.title === selectedEmergency ? 'emergency' : 'default'}
            />
          ))}
        </div>

        {/* Guidance Panel */}
        {selectedEmergency && (
          <Card className="border-emergency/30 bg-emergency/5">
            <CardHeader>
              <CardTitle className="text-emergency flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Emergency Guidance
              </CardTitle>
              <CardDescription>
                {emergencyTypes.find(e => e.title === selectedEmergency)?.contact}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-4">
                {emergencyTypes.find(e => e.title === selectedEmergency)?.guidance.map((step, index) => (
                  <div key={index} className="flex items-start">
                    <span className="flex-shrink-0 w-6 h-6 bg-emergency text-emergency-foreground text-sm font-bold rounded-full flex items-center justify-center mr-3 mt-0.5">
                      {index + 1}
                    </span>
                    <span className="text-foreground">{step}</span>
                  </div>
                ))}
              </div>
              <Button 
                className="w-full bg-gradient-emergency hover:bg-emergency/90 text-emergency-foreground"
                onClick={() => makeEmergencyCall(emergencyTypes.find(e => e.title === selectedEmergency)?.contact || '')}
              >
                <Phone className="h-4 w-4 mr-2" />
                Make Emergency Call
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Emergency;
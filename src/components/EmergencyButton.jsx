import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const EmergencyButton = ({ onClick, className }) => {
  return (
    <Button
      onClick={onClick}
      size="lg"
      className={`
        bg-gradient-emergency text-emergency-foreground 
        hover:bg-emergency/90 shadow-emergency 
        border-0 rounded-full h-16 px-8
        font-bold text-lg
        animate-pulse hover:animate-none
        transition-bounce
        ${className}
      `}
    >
      <AlertTriangle className="h-6 w-6 mr-2" />
      SOS EMERGENCY
    </Button>
  );
};

export default EmergencyButton;
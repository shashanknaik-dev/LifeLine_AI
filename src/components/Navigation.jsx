import { Link, useLocation } from 'react-router-dom';
import { Heart, Home, Phone, MapPin, Settings, MessageCircle, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import EmergencyButton from './EmergencyButton';

const navigationItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: Settings, label: 'Profile', path: '/profile' },
  { icon: MessageCircle, label: 'Feedback', path: '/feedback' },
];

const Navigation = () => {
  const location = useLocation();

  return (
    <>
      
      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-soft">
      <div className="flex items-center justify-around px-2 py-3">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center min-w-0 flex-1 px-2 py-1 rounded-lg transition-smooth",
                isActive
                  ? "text-primary bg-primary-lighter/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <Icon className="h-5 w-5 mb-1" />
              <span className="text-xs font-medium truncate">{item.label}</span>
            </Link>
          );
        })}
        
        <Link
          to="/chat"
          className="flex flex-col items-center justify-center min-w-0 flex-1 px-2 py-1 rounded-lg transition-smooth text-muted-foreground hover:text-primary hover:bg-primary-lighter/10"
        >
          <Plus className="h-5 w-5 mb-1" />
          <span className="text-xs font-medium">AI Chat</span>
        </Link>
      </div>
      </nav>
    </>
  );
};

export default Navigation;
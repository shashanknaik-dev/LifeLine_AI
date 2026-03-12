import { cn } from '@/lib/utils';

const FeatureCard = ({ 
  icon: Icon, 
  title, 
  description, 
  onClick, 
  variant = 'default',
  className
}) => {
  const baseClasses = "p-6 rounded-xl shadow-soft border transition-spring cursor-pointer hover:scale-[1.02] hover:shadow-glow transform-gpu";
  
  const variantClasses = {
    default: "bg-gradient-card border-border hover:border-primary/30",
    emergency: "bg-gradient-emergency border-emergency/20 text-emergency-foreground hover:border-emergency/50 hover:shadow-emergency",
    success: "bg-gradient-success border-success/20 text-success-foreground hover:border-success/50 hover:shadow-success",
    warning: "bg-gradient-warning border-warning/20 text-warning-foreground hover:border-warning/50 hover:shadow-warning",
    info: "bg-gradient-info border-info/20 text-info-foreground hover:border-info/50 hover:shadow-medical",
    purple: "bg-gradient-purple border-purple/20 text-purple-foreground hover:border-purple/50 hover:shadow-purple",
    teal: "bg-gradient-teal border-teal/20 text-teal-foreground hover:border-teal/50 hover:shadow-teal", 
    orange: "bg-gradient-orange border-orange/20 text-orange-foreground hover:border-orange/50 hover:shadow-warning"
  };

  return (
    <div 
      className={cn(baseClasses, variantClasses[variant], className)}
      onClick={onClick}
    >
      <div className="flex items-start space-x-4">
        <div className={cn(
          "p-3 rounded-lg transition-spring",
          variant === 'default' && "bg-primary text-primary-foreground",
          variant === 'emergency' && "bg-emergency-foreground/10 text-emergency-foreground",
          variant === 'success' && "bg-success-foreground/10 text-success-foreground",
          variant === 'warning' && "bg-warning-foreground/10 text-warning-foreground",
          variant === 'info' && "bg-info-foreground/10 text-info-foreground",
          variant === 'purple' && "bg-purple-foreground/10 text-purple-foreground",
          variant === 'teal' && "bg-teal-foreground/10 text-teal-foreground",
          variant === 'orange' && "bg-orange-foreground/10 text-orange-foreground"
        )}>
          <Icon className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-lg mb-2">{title}</h3>
          <p className={cn(
            "text-sm leading-relaxed",
            variant === 'default' && "text-muted-foreground",
            variant === 'emergency' && "text-emergency-foreground/80",
            variant === 'success' && "text-success-foreground/80",
            variant === 'warning' && "text-warning-foreground/80",
            variant === 'info' && "text-info-foreground/80",
            variant === 'purple' && "text-purple-foreground/80",
            variant === 'teal' && "text-teal-foreground/80",
            variant === 'orange' && "text-orange-foreground/80"
          )}>
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FeatureCard;
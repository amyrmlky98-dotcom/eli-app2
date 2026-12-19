import {Brain, GraduationCap, HandHeart, Heart, Stethoscope, Sun, WandSparkles} from 'lucide-react';

interface PersonaIconProps {
  personaId: string;
  className?: string;
}

export function PersonaIcon({personaId, className = 'w-4 h-4'}: PersonaIconProps) {
  if (personaId.startsWith('custom-')) {
    return <WandSparkles className={className} />;
  }

  switch (personaId) {
    case 'psychologist':
      return <Brain className={className} />;
    case 'doctor':
      return <Stethoscope className={className} />;
    case 'affectionate':
      return <Heart className={className} />;
    case 'comfort':
      return <HandHeart className={className} />;
    case 'teacher':
      return <GraduationCap className={className} />;
    case 'normal':
    default:
      return <Sun className={className} />;
  }
}

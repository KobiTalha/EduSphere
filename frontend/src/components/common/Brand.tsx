import { GraduationCap } from 'lucide-react';

export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark">
        <GraduationCap size={20} />
      </span>
      <span>
        edu<span className="brand-accent">sphere</span>
      </span>
    </span>
  );
}

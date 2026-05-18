import React from 'react';
import { useChurch } from '../context/ChurchContext';
import { Shield, BookOpen, Video, Image, Feather, MapPin, Heart, Home } from 'lucide-react';

interface NavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navigation: React.FC<NavProps> = ({ currentPage, onNavigate }) => {
  const { currentUser, branding, theme } = useChurch();
  const logoLabel = (branding.shortName || branding.siteName || 'CC').slice(0, 3).toUpperCase();

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'bible', label: 'Bible', icon: BookOpen },
    { id: 'live', label: 'Watch Live', icon: Video },
    { id: 'gallery', label: 'Gallery', icon: Image },
    { id: 'pastor', label: "Pastor's Feed", icon: Feather },
    { id: 'contact', label: 'Connect', icon: MapPin },
    { id: 'giving', label: 'Giving', icon: Heart },
  ];

  return (
    <header
      className="sticky top-0 z-40 border-b shadow-sm backdrop-blur-md"
      style={{
        backgroundColor: theme.navBackground,
        borderColor: theme.navAccentSoft,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Name */}
        <div
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center text-white font-black text-lg shadow overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${theme.navAccent}, ${theme.heroTo})` }}
          >
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt={`${branding.siteName} logo`} className="h-full w-full object-cover" />
            ) : (
              logoLabel
            )}
          </div>
          <span
            className="font-black uppercase tracking-wider text-sm md:text-base transition-colors"
            style={{ color: theme.navText }}
          >
            {branding.siteName}
          </span>
        </div>

        {/* Links Navigation items */}
        <nav className="hidden lg:flex items-center gap-1">
          {menuItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase transition-all"
                style={
                  currentPage === item.id
                    ? { backgroundColor: theme.navAccentSoft, color: theme.navAccent }
                    : { color: theme.navMutedText }
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Admin controls shortcut */}
        <div>
          <button
            onClick={() => onNavigate('admin')}
            className="flex items-center gap-1.5 px-3.5 py-2 border rounded-xl text-xs font-bold uppercase transition-all shadow-sm"
            style={
              currentPage === 'admin'
                ? { backgroundColor: theme.navAccent, borderColor: theme.navAccent, color: '#ffffff' }
                : { backgroundColor: theme.navBackground, borderColor: theme.navAccentSoft, color: theme.navText }
            }
          >
            <Shield className={`w-4 h-4 ${currentUser ? 'text-green-500' : 'text-slate-400'}`} />
            {currentUser ? 'Admin Active' : 'Staff Portal'}
          </button>
        </div>
      </div>

      {/* Mobile nav view drawer */}
      <div
        className="lg:hidden flex items-center justify-around border-t py-2 overflow-x-auto gap-2 px-4"
        style={{
          backgroundColor: theme.appBackground,
          borderColor: theme.navAccentSoft,
        }}
      >
        {menuItems.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="flex flex-col items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase transition-all"
              style={{ color: currentPage === item.id ? theme.navAccent : theme.navMutedText }}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
export default Navigation;

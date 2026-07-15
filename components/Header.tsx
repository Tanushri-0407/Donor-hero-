
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Menu, X } from 'lucide-react'; // Added Menu and X icons

const Header: React.FC = () => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const handleLinkClick = () => {
    setIsMobileMenuOpen(false); // Close menu on link click
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            {/* Hamburger menu for mobile */}
            <button 
              className="md:hidden p-2 -ml-2 text-slate-600 hover:text-[#D32F2F] transition-colors mr-3"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link to="/" className="flex items-center space-x-2" onClick={handleLinkClick}>
              <Heart className="w-8 h-8 text-[#D32F2F] fill-current" />
              <span className="text-xl font-bold tracking-tight text-[#1A237E]">Donor Hero</span>
            </Link>
          </div>
          <nav className="hidden md:flex space-x-8">
            <Link 
              to="/find" 
              className={`text-sm font-medium transition-colors hover:text-[#D32F2F] ${isActive('/find') ? 'text-[#D32F2F] border-b-2 border-[#D32F2F] pb-1' : 'text-slate-600'}`}
            >
              Find a Center
            </Link>
            <Link 
              to="/tech" 
              className={`text-sm font-medium transition-colors hover:text-[#D32F2F] ${isActive('/tech') ? 'text-[#D32F2F] border-b-2 border-[#D32F2F] pb-1' : 'text-slate-600'}`}
            >
              Medical Tech
            </Link>
            <Link 
              to="/book" 
              className={`text-sm font-medium transition-colors hover:text-[#D32F2F] ${isActive('/book') ? 'text-[#D32F2F] border-b-2 border-[#D32F2F] pb-1' : 'text-slate-600'}`}
            >
              Book Slot
            </Link>
            <Link 
              to="/donors" 
              className={`text-sm font-medium transition-colors hover:text-[#D32F2F] ${isActive('/donors') ? 'text-[#D32F2F] border-b-2 border-[#D32F2F] pb-1' : 'text-slate-600'}`}
            >
              Donors
            </Link>
          </nav>
        </div>
      </div>

      {/* Mobile Navigation Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/80 z-[60] flex justify-end animate-in fade-in" aria-modal="true" role="dialog">
          <div className="bg-white w-full max-w-xs h-full shadow-lg p-6 flex flex-col animate-in slide-in-from-right-1/4 duration-300">
            <div className="flex justify-between items-center mb-10">
              <Link to="/" className="flex items-center space-x-2" onClick={handleLinkClick}>
                <Heart className="w-8 h-8 text-[#D32F2F] fill-current" />
                <span className="text-xl font-bold tracking-tight text-[#1A237E]">Donor Hero</span>
              </Link>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-slate-600 hover:text-[#D32F2F] hover:bg-slate-50 rounded-md transition-colors"
                aria-label="Close navigation menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="flex flex-col space-y-6 flex-1">
              <Link 
                to="/find" 
                className={`text-lg font-semibold py-2 transition-colors ${isActive('/find') ? 'text-[#D32F2F]' : 'text-slate-700 hover:text-[#D32F2F]'}`}
                onClick={handleLinkClick}
              >
                Find a Center
              </Link>
              <Link 
                to="/tech" 
                className={`text-lg font-semibold py-2 transition-colors ${isActive('/tech') ? 'text-[#D32F2F]' : 'text-slate-700 hover:text-[#D32F2F]'}`}
                onClick={handleLinkClick}
              >
                Medical Tech
              </Link>
              <Link 
                to="/book" 
                className={`text-lg font-semibold py-2 transition-colors ${isActive('/book') ? 'text-[#D32F2F]' : 'text-slate-700 hover:text-[#D32F2F]'}`}
                onClick={handleLinkClick}
              >
                Book Slot
              </Link>
              <Link 
                to="/donors" 
                className={`text-lg font-semibold py-2 transition-colors ${isActive('/donors') ? 'text-[#D32F2F]' : 'text-slate-700 hover:text-[#D32F2F]'}`}
                onClick={handleLinkClick}
              >
                Donors
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
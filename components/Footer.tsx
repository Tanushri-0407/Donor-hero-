
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-50 border-t border-slate-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-slate-500 text-sm">
          &copy; {new Date().getFullYear()} Donor Hero. A college project prototype.
        </p>
        <p className="text-slate-400 text-xs mt-2">
          Not medical advice. Always call the center to confirm availability and eligibility before you travel.
        </p>
      </div>
    </footer>
  );
};

export default Footer;

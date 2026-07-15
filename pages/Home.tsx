
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Zap, Activity } from 'lucide-react'; // Changed ArrowRight to MapPin

const Home: React.FC = () => {
  return (
    <div className="flex flex-col min-h-[calc(100vh-64px)]">
      <section className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center space-x-2 bg-red-50 text-[#D32F2F] px-4 py-1 rounded-full text-sm font-semibold mb-6 animate-pulse">
          <Activity className="w-4 h-4" />
          <span>Next-Gen Crisis Support</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold text-[#1A237E] leading-tight tracking-tight mb-6">
          Modernizing Blood Donation for <span className="text-[#D32F2F]">Crisis Response</span>
        </h1>
        <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
          The infrastructure used to save lives shouldn't be outdated. We bridge the gap between volunteers and hospitals with real-time logistics.
        </p>
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
          <Link 
            to="/find" 
            className="inline-flex items-center px-8 py-4 bg-[#D32F2F] text-white rounded-lg font-bold text-lg hover:bg-red-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Find a Center Near You
            <MapPin className="ml-2 w-5 h-5" /> {/* Changed icon to MapPin */}
          </Link>
          <Link 
            to="/tech" 
            className="inline-flex items-center px-8 py-4 border-2 border-slate-200 text-slate-700 rounded-lg font-bold text-lg hover:bg-slate-50 transition-all"
          >
            Explore the Tech
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 py-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-white shadow-md rounded-2xl flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="w-8 h-8 text-[#1A237E]" />
              </div>
              <h3 className="text-xl font-bold text-[#1A237E] mb-3">Trust First</h3>
              <p className="text-slate-500">HIPAA-compliant data handling for all donor information and medical records.</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-white shadow-md rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Zap className="w-8 h-8 text-[#D32F2F]" />
              </div>
              <h3 className="text-xl font-bold text-[#1A237E] mb-3">Instant Alerts</h3>
              <p className="text-slate-500">Notifications based on local inventory levels to ensure no drop of blood goes to waste.</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-white shadow-md rounded-2xl flex items-center justify-center mx-auto mb-6">
                <MapPin className="w-8 h-8 text-green-600" /> {/* Changed icon to MapPin for consistency */}
              </div>
              <h3 className="text-xl font-bold text-[#1A237E] mb-3">Direct Flow</h3>
              <p className="text-slate-500">Eliminating bureaucratic delays between your donation and the patient in need.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
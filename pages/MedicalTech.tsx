
import React from 'react';
import { Calendar, Bell, Clock, Database, Server, Smartphone, MessageCircle, Info } from 'lucide-react';
import { TECH_FEATURES } from '../services/mockData.ts';

const MedicalTech: React.FC = () => {
  const compatibilityData = [
    { type: 'O-', give: 'All Types (Universal Donor)', receive: 'O-' },
    { type: 'O+', give: 'O+, A+, B+, AB+', receive: 'O-, O+' },
    { type: 'A-', give: 'A-, A+, AB-, AB+', receive: 'O-, A-' },
    { type: 'A+', give: 'A+, AB+', receive: 'O-, O+, A-, A+' },
    { type: 'B-', give: 'B-, B+, AB-, AB+', receive: 'O-, B-' },
    { type: 'B+', give: 'B+, AB+', receive: 'O-, O+, B-, B+' },
    { type: 'AB-', give: 'AB-, AB+', receive: 'O-, A-, B-, AB-' },
    { type: 'AB+', give: 'AB+ (Universal Recipient)', receive: 'All Types' },
  ];

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-slate-50 py-20 border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#1A237E] mb-6">Built for Reliability</h1>
          <p className="text-xl text-slate-600 leading-relaxed">
            Donor Hero is more than just a website. It is a robust logistics engine designed to ensure 
            that blood is exactly where it needs to be, exactly when it is needed.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TECH_FEATURES.map((feature) => (
            <div key={feature.id} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center mb-6">
                {feature.icon === 'Calendar' && <Calendar className="text-[#D32F2F] w-6 h-6" />}
                {feature.icon === 'Bell' && <Bell className="text-[#D32F2F] w-6 h-6" />}
                {feature.icon === 'Clock' && <Clock className="text-[#D32F2F] w-6 h-6" />}
              </div>
              <h3 className="text-2xl font-bold text-[#1A237E] mb-4">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#1A237E] text-white py-20 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-20 opacity-10">
          <Database className="w-64 h-64" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold mb-8">Infrastructure Overview</h2>
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="mt-1 bg-white/10 p-2 rounded-lg"><Server className="w-6 h-6" /></div>
                <div>
                  <h4 className="text-xl font-bold mb-2">Edge-Compute Availability</h4>
                  <p className="text-blue-100/80">Our systems are distributed across multiple regional data centers to guarantee sub-100ms response times.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="mt-1 bg-white/10 p-2 rounded-lg"><Smartphone className="w-6 h-6" /></div>
                <div>
                  <h4 className="text-xl font-bold mb-2">Native Mobile Integration</h4>
                  <p className="text-blue-100/80">Donor Hero syncs with health markers in real-time, safely and privately.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-[#1A237E] mb-8">Blood Compatibility Matrix</h2>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-sm font-bold text-[#1A237E] uppercase tracking-wider">Blood Type</th>
                  <th className="px-6 py-4 text-sm font-bold text-[#1A237E] uppercase tracking-wider">Can Give To</th>
                  <th className="px-6 py-4 text-sm font-bold text-[#1A237E] uppercase tracking-wider">Can Receive From</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {compatibilityData.map((row) => (
                  <tr key={row.type} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-red-100 text-[#D32F2F] font-bold">
                        {row.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{row.give}</td>
                    <td className="px-6 py-4 text-slate-600 font-medium">{row.receive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MedicalTech;

import React from 'react';
import { Calendar, Bell, Clock, MapPin, Database, Info, Smartphone } from 'lucide-react';
import { TECH_FEATURES } from '../services/mockData.ts';

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = { Calendar, Bell, Clock, MapPin };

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
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#1A237E] mb-6">How Donor Hero Works</h1>
          <p className="text-xl text-slate-600 leading-relaxed">
            Donor Hero is a college project prototype that helps people find blood donation centers nearby and
            request a donation slot. Here is what works today and what is planned.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {TECH_FEATURES.map((feature) => {
            const Icon = ICONS[feature.icon];
            const live = feature.status === 'live';
            return (
              <div key={feature.id} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                    {Icon && <Icon className="text-[#D32F2F] w-6 h-6" />}
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${live ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    {live ? 'Available' : 'Planned'}
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-[#1A237E] mb-4">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[#1A237E] text-white py-20 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-20 opacity-10">
          <Database className="w-64 h-64" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold mb-8">Prototype Status</h2>
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="mt-1 bg-white/10 p-2 rounded-lg"><Smartphone className="w-6 h-6" /></div>
                <div>
                  <h4 className="text-xl font-bold mb-2">What it is built with</h4>
                  <p className="text-blue-100/80">React, TypeScript, Vite, Leaflet maps and OpenStreetMap data. Your location is sent to OpenStreetMap services to find your city and nearby centers.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="mt-1 bg-white/10 p-2 rounded-lg"><Database className="w-6 h-6" /></div>
                <div>
                  <h4 className="text-xl font-bold mb-2">Where your data lives</h4>
                  <p className="text-blue-100/80">Slot requests are saved in your own browser only. The center is not notified, so call to confirm. A real version would need a database, accounts and verified center data.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="mt-1 bg-white/10 p-2 rounded-lg"><Info className="w-6 h-6" /></div>
                <div>
                  <h4 className="text-xl font-bold mb-2">Center information</h4>
                  <p className="text-blue-100/80">Centers marked as OpenStreetMap results are community-sourced and may be incomplete or out of date. Always call before you travel.</p>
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
          <p className="text-xs text-slate-400 mt-4">General guide only. Blood banks confirm compatibility before any transfusion.</p>
        </div>
      </section>
    </div>
  );
};

export default MedicalTech;

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Booking, loadBookings, clearBookings, maskPhone, maskEmail } from '../services/storage.ts';

// Clearly fake demo entries so the page isn't empty during a presentation
const SAMPLE_DONORS = [
  { name: 'Sample Donor A', bloodType: 'O+', city: 'Belgaum' },
  { name: 'Sample Donor B', bloodType: 'B-', city: 'Hubli' },
  { name: 'Sample Donor C', bloodType: 'A+', city: 'Bangalore' },
];

const Donors: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const toggleReveal = (id: string) =>
    setRevealed(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  useEffect(() => {
    setBookings(loadBookings());
  }, []);

  const handleClear = () => {
    if (window.confirm('Delete all slot requests saved on this device?')) {
      clearBookings();
      setBookings([]);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-[#1A237E] mb-2">Registered Donors</h1>
      <p className="text-sm text-slate-500 mb-6">
        Prototype: this list shows slot requests saved in <b>this browser only</b>. Contact details are hidden
        until you tap "Show contact". A real version would use a shared database and ask donors for consent before sharing.
      </p>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-[#1A237E]">Saved on this device</h2>
        {bookings.length > 0 && (
          <button onClick={handleClear} className="text-sm text-red-600 underline">Clear all</button>
        )}
      </div>

      {bookings.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {bookings.map(b => (
            <div key={b.id} className="bg-white shadow-lg rounded-lg p-6 space-y-1">
              <div className="flex justify-between items-start">
                <p className="text-lg font-bold text-[#1A237E]">{b.name}</p>
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-red-100 text-[#D32F2F] font-bold text-sm">{b.bloodType}</span>
              </div>
              <p className="text-sm text-slate-600">{b.centerName} ({b.centerCity})</p>
              <p className="text-sm text-slate-600">Preferred date: {b.date}</p>
              <p className="text-xs text-slate-500">
                {revealed.has(b.id) ? `${b.phone} · ${b.email}` : `${maskPhone(b.phone)} · ${maskEmail(b.email)}`}
              </p>
              <div className="flex gap-2 pt-3">
                <button onClick={() => toggleReveal(b.id)} className="text-xs font-bold text-[#1A237E] border border-slate-200 rounded-lg px-3 py-1.5">
                  {revealed.has(b.id) ? 'Hide contact' : 'Show contact'}
                </button>
                <a href={`tel:${b.phone}`} className="text-xs font-bold text-white bg-[#D32F2F] rounded-lg px-3 py-1.5">Call</a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-slate-500 mb-12">
          Nothing saved yet. <Link to="/book" className="underline text-[#1A237E]">Request a slot</Link> to see it here.
        </p>
      )}

      <h2 className="text-xl font-bold text-[#1A237E] mb-1">Sample donors</h2>
      <p className="text-xs text-slate-400 mb-4">Fake demo data, not real people.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SAMPLE_DONORS.map(d => (
          <div key={d.name} className="bg-slate-50 border border-dashed border-slate-300 rounded-lg p-6 flex justify-between items-center">
            <div>
              <p className="font-bold text-slate-700">{d.name}</p>
              <p className="text-sm text-slate-500">{d.city}</p>
            </div>
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-slate-200 text-slate-600 font-bold text-sm">{d.bloodType}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Donors;

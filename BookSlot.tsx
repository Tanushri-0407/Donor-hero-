import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Phone } from 'lucide-react';
import { MOCK_CENTERS } from '../services/mockData.ts';
import { saveBooking, Booking } from '../services/storage.ts';
import { BloodType } from '../types.ts';

const inputClass =
  'shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline';
const labelClass = 'block text-[#1A237E] text-sm font-bold mb-2';

const BookSlot: React.FC = () => {
  const [form, setForm] = useState({
    centerId: '',
    name: '',
    phone: '',
    email: '',
    bloodType: BloodType.APositive as string,
    date: '',
  });
  const [saved, setSaved] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const center = MOCK_CENTERS.find(c => c.id === form.centerId);
    if (!center) {
      setError('Please choose a center.');
      return;
    }
    const booking = saveBooking({
      centerId: center.id,
      centerName: center.name,
      centerPhone: center.phone,
      centerCity: center.city,
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      bloodType: form.bloodType,
      date: form.date,
    });
    if (!booking) {
      setError('Could not save on this device (browser storage is blocked).');
      return;
    }
    setError(null);
    setSaved(booking);
  };

  if (saved) {
    return (
      <div className="container mx-auto p-4 max-w-xl">
        <div className="bg-white shadow-lg rounded-lg p-8 text-center">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={32} />
          </div>
          <h1 className="text-2xl font-bold text-[#1A237E] mb-2">Slot request saved</h1>
          <p className="text-slate-600 mb-6 text-sm leading-relaxed">
            Saved on this device for <b>{saved.date}</b> at <b>{saved.centerName}</b>. The center has not been
            notified, so please call to confirm your slot.
          </p>
          <a
            href={`tel:${saved.centerPhone}`}
            className="inline-flex items-center bg-[#D32F2F] text-white font-bold py-3 px-5 rounded-lg mb-3"
          >
            <Phone size={18} className="mr-2" /> Call {saved.centerPhone}
          </a>
          <div>
            <button onClick={() => setSaved(null)} className="text-sm text-[#1A237E] underline mt-2">
              Request another slot
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-xl">
      <h1 className="text-3xl font-bold text-[#1A237E] mb-2">Request a Donation Slot</h1>
      <p className="text-sm text-slate-500 mb-6">
        Prototype: your request is saved in this browser only. Call the center to confirm.
      </p>
      <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-lg p-6 space-y-4">
        <div>
          <label htmlFor="centerId" className={labelClass}>Center:</label>
          <select id="centerId" name="centerId" value={form.centerId} onChange={handleChange} className={inputClass} required>
            <option value="" disabled>Choose a center...</option>
            {MOCK_CENTERS.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.city})</option>
            ))}
          </select>
          <p className="text-xs text-slate-400 mt-1">
            Don't see yours? <Link to="/find" className="underline text-[#1A237E]">Pick it on the map</Link>.
          </p>
        </div>
        <div>
          <label htmlFor="name" className={labelClass}>Name:</label>
          <input type="text" id="name" name="name" value={form.name} onChange={handleChange} className={inputClass} required />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>Contact Number:</label>
          <input type="tel" id="phone" name="phone" value={form.phone} onChange={handleChange} className={inputClass} pattern="[0-9+\-\s]{7,15}" title="Enter a valid phone number" required />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email:</label>
          <input type="email" id="email" name="email" value={form.email} onChange={handleChange} className={inputClass} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="bloodType" className={labelClass}>Blood Type:</label>
            <select id="bloodType" name="bloodType" value={form.bloodType} onChange={handleChange} className={inputClass} required>
              {Object.values(BloodType).map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="date" className={labelClass}>Preferred Date:</label>
            <input type="date" id="date" name="date" value={form.date} onChange={handleChange} className={inputClass} min={new Date().toISOString().split('T')[0]} required />
          </div>
        </div>
        {error && <p className="text-sm text-red-600 font-bold">{error}</p>}
        <button type="submit" className="bg-[#D32F2F] hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
          Save Slot Request
        </button>
      </form>
    </div>
  );
};

export default BookSlot;

import React, { useEffect, useState } from 'react';
import { User, BloodType } from '../types';

const Donors: React.FC = () => {
  const [donors, setDonors] = useState<User[]>([]);

  useEffect(() => {
    const storedDonors = localStorage.getItem('allBookedUsers');
    if (storedDonors) {
      setDonors(JSON.parse(storedDonors));
    }
  }, []);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-deep-navy mb-6">All Registered Donors</h1>
      {donors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donors.map((donor, index) => (
            <div key={index} className="bg-white shadow-lg rounded-lg p-6 space-y-2">
              <p className="text-lg"><span className="font-semibold">Name:</span> {donor.name}</p>
              <p className="text-lg"><span className="font-semibold">Contact Number:</span> {donor.contactNumber}</p>
              <p className="text-lg"><span className="font-semibold">Email:</span> {donor.email}</p>
              <p className="text-lg"><span className="font-semibold">Blood Type:</span> {donor.bloodType}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-lg text-gray-600">No donor information found. Book a slot to see details here!</p>
      )}
    </div>
  );
};

export default Donors;

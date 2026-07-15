import React, { useState } from 'react';
import { BloodType, User } from '../types';

const BookSlot: React.FC = () => {
  const [user, setUser] = useState<User>({
    name: '',
    contactNumber: '',
    email: '',
    bloodType: BloodType.APositive, // Default blood type
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUser(prevUser => ({
      ...prevUser,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('User Information Submitted:', user);
    const existingUsersString = localStorage.getItem('allBookedUsers');
    const existingUsers: User[] = existingUsersString ? JSON.parse(existingUsersString) : [];
    const updatedUsers = [...existingUsers, user];
    localStorage.setItem('allBookedUsers', JSON.stringify(updatedUsers));
    alert('Slot Booked! Your information has been saved locally along with previous entries.');
    // In a real application, this data would be sent to a backend.
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-deep-navy mb-6">Book Your Donation Slot</h1>
      <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-lg p-6 space-y-4">
        <div>
          <label htmlFor="name" className="block text-deep-navy text-sm font-bold mb-2">Name:</label>
          <input
            type="text"
            id="name"
            name="name"
            value={user.name}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>
        <div>
          <label htmlFor="contactNumber" className="block text-deep-navy text-sm font-bold mb-2">Contact Number:</label>
          <input
            type="tel"
            id="contactNumber"
            name="contactNumber"
            value={user.contactNumber}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-deep-navy text-sm font-bold mb-2">Email:</label>
          <input
            type="email"
            id="email"
            name="email"
            value={user.email}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          />
        </div>
        <div>
          <label htmlFor="bloodType" className="block text-deep-navy text-sm font-bold mb-2">Blood Type:</label>
          <select
            id="bloodType"
            name="bloodType"
            value={user.bloodType}
            onChange={handleChange}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            required
          >
            {Object.values(BloodType).map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="bg-action-red hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
          Book Slot
        </button>
      </form>
    </div>
  );
};

export default BookSlot;

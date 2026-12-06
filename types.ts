
export interface BloodCenter {
  id: string; // Changed to string to align with MOCK_CENTERS and Flask backend's mock_id
  name: string;
  address: string;
  city: string;
  zipCode: string;
  phone: string;
  neededTypes: string[];
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface TechFeature {
  id: string;
  title: string;
  description: string;
  icon: string;
  status: 'live' | 'planned';
}

export enum BloodType {
  APositive = 'A+',
  ANegative = 'A-',
  BPositive = 'B+',
  BNegative = 'B-',
  ABPositive = 'AB+',
  ABNegative = 'AB-',
  OPositive = 'O+',
  ONegative = 'O-',
}

export interface User {
  name: string;
  contactNumber: string;
  email: string;
  bloodType: BloodType;
}

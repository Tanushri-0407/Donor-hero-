
import { BloodCenter, TechFeature } from '../types.ts';

export const MOCK_CENTERS: BloodCenter[] = [
  {
    id: 'bgm-kle',
    name: 'KLE Prabhakar Kore Hospital',
    address: 'Nehru Nagar',
    city: 'Belgaum',
    zipCode: '590010',
    phone: '0831-2473777',
    neededTypes: ['O-', 'A+', 'B+', 'AB-'],
    coordinates: { lat: 15.8690, lng: 74.5020 }
  },
  {
    id: 'bgm-civil',
    name: 'Civil Hospital Blood Bank',
    address: 'District Hospital Campus, Ambedkar Road',
    city: 'Belgaum',
    zipCode: '590001',
    phone: '0831-2435451',
    neededTypes: ['O-', 'B+', 'AB+'],
    coordinates: { lat: 15.8488, lng: 74.5123 }
  },
  {
    id: 'hubli-kims',
    name: 'KIMS Blood Bank',
    address: 'P.B. Road, Vidyanagar',
    city: 'Hubli',
    zipCode: '580021',
    phone: '0836-2374624',
    neededTypes: ['O+', 'B-', 'A-'],
    coordinates: { lat: 15.3647, lng: 75.1240 }
  },
  {
    id: 'blr-victoria',
    name: 'Victoria Hospital Blood Bank',
    address: 'K.R. Market',
    city: 'Bangalore',
    zipCode: '560002',
    phone: '080-26701150',
    neededTypes: ['All Types', 'O+', 'O-'],
    coordinates: { lat: 12.9634, lng: 77.5755 }
  },
  {
    id: 'mng-wenlock',
    name: 'Wenlock District Hospital',
    address: 'Hampankatta',
    city: 'Mangalore',
    zipCode: '575001',
    phone: '0824-2423300',
    neededTypes: ['B+', 'A-', 'O-'],
    coordinates: { lat: 12.8687, lng: 74.8428 }
  },
  {
    id: 'mys-kr',
    name: 'K.R. Hospital Blood Bank',
    address: 'Sayyaji Rao Road',
    city: 'Mysore',
    zipCode: '570001',
    phone: '0821-2420012',
    neededTypes: ['A+', 'O+', 'B-'],
    coordinates: { lat: 12.3168, lng: 76.6495 }
  },
  {
    id: 'dvg-chigateri',
    name: 'Chigateri District Hospital',
    address: 'MCC B Block',
    city: 'Davanagere',
    zipCode: '577004',
    phone: '08192-233400',
    neededTypes: ['B+', 'O-', 'AB+'],
    coordinates: { lat: 14.4644, lng: 75.9218 }
  },
  {
    id: 'blr-redcross',
    name: 'Indian Red Cross Society',
    address: 'Race Course Road',
    city: 'Bangalore',
    zipCode: '560001',
    phone: '080-22264205',
    neededTypes: ['AB-', 'O-', 'A+'],
    coordinates: { lat: 12.9840, lng: 77.5800 }
  },
  {
    id: 'panaji-gmc',
    name: 'GMC Blood Bank',
    address: 'Bambolim',
    city: 'Panaji',
    zipCode: '403202',
    phone: '0832-2458727',
    neededTypes: ['All Types', 'O-'],
    coordinates: { lat: 15.4909, lng: 73.8278 }
  }
];

export const TECH_FEATURES: TechFeature[] = [
  {
    id: 'find',
    title: 'Find Nearby Centers',
    description: 'Uses your location (or any city you search) to show blood donation centers on a map, sorted by distance, with phone numbers and directions where available.',
    icon: 'MapPin',
    status: 'live'
  },
  {
    id: 'scheduling',
    title: 'Slot Requests',
    description: 'Pick a center and a date and save a slot request. In this prototype it is stored in your browser only, so call the center to confirm.',
    icon: 'Calendar',
    status: 'live'
  },
  {
    id: 'timer',
    title: 'Eligibility Timer',
    description: 'Enter your last donation date to see when you can donate again.',
    icon: 'Clock',
    status: 'planned'
  },
  {
    id: 'alerts',
    title: 'Urgent Alerts',
    description: 'Notify nearby donors when a center is running low. Needs a backend, accounts and donor consent, so it is not built yet.',
    icon: 'Bell',
    status: 'planned'
  }
];

// Prototype storage: bookings live in this browser only (localStorage), no server.

export interface Booking {
  id: string;
  createdAt: string;
  centerId: string;
  centerName: string;
  centerPhone: string;
  centerCity: string;
  name: string;
  phone: string;
  email: string;
  bloodType: string;
  date: string; // YYYY-MM-DD
}

const KEY = 'donorHeroBookings';

export function loadBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Booking[]) : [];
  } catch {
    return [];
  }
}

// Returns the saved booking, or null if the browser blocked storage.
export function saveBooking(data: Omit<Booking, 'id' | 'createdAt'>): Booking | null {
  try {
    const booking: Booking = {
      ...data,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(KEY, JSON.stringify([booking, ...loadBookings()]));
    return booking;
  } catch {
    return null;
  }
}

export function clearBookings() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const maskPhone = (p: string) =>
  p.length <= 4 ? p : p.slice(0, 2) + '*'.repeat(Math.max(p.length - 4, 2)) + p.slice(-2);

export const maskEmail = (e: string) => {
  const [user, domain] = e.split('@');
  return domain ? `${user.slice(0, 1)}***@${domain}` : e;
};

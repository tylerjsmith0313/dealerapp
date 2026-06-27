export interface BookingOpportunity {
  id: string;
  creatorId: string;
  dealerName: string;
  email: string;
  phone?: string;
  slot: string;
  serviceName: string;
  amount: number;
  status: 'SCHEDULED' | 'PROPOSAL SENT' | 'CONTRACT SIGNED' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  dateCreated: string;
}

export const INITIAL_BOOKINGS: BookingOpportunity[] = [];


import React from 'react';
import { IntelligenceHub } from './IntelligenceHub';
import { BookingOpportunity } from '../marketplace/bookingState';
import { Creator } from '../marketplace/creatorData';

interface FeedSectionProps {
  onViewChange: (view: any) => void;
  bookings?: BookingOpportunity[];
  onUpdateBookingStatus?: (id: string, nextStatus: any) => void;
  onRemoveBooking?: (id: string) => void;
  onAddBooking?: (booking: BookingOpportunity) => void;
  currentCreator?: Creator;
  creators?: Creator[];
  activeRole?: 'vendor' | 'dealer';
}

export const FeedSection: React.FC<FeedSectionProps> = ({ 
  onViewChange,
  bookings,
  onUpdateBookingStatus,
  onRemoveBooking,
  onAddBooking,
  currentCreator,
  creators,
  activeRole
}) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-700">
      <IntelligenceHub 
        onViewChange={onViewChange} 
        bookings={bookings}
        onUpdateBookingStatus={onUpdateBookingStatus}
        onRemoveBooking={onRemoveBooking}
        onAddBooking={onAddBooking}
        currentCreator={currentCreator}
        creators={creators}
        activeRole={activeRole}
      />
    </div>
  );
};

export interface CalcomEventType {
  id: number;
  title: string;
  slug: string;
  lengthInMinutes: number;
  description?: string;
  beforeEventBuffer?: number;
  afterEventBuffer?: number;
  minimumBookingNotice?: number;
  slotInterval?: number;
  offsetStart?: number;
  scheduleId?: number;
  color?: string;
  price?: number;
  onlyShowFirstAvailableSlot?: boolean;
  disableGuests?: boolean;
  requiresBookerEmailVerification?: boolean;
  hideCalendarNotes?: boolean;
  hideCalendarEventDetails?: boolean;
  hideOrganizerEmail?: boolean;
  lockTimeZoneToggleOnBookingPage?: boolean;
  successRedirectUrl?: string;
  customName?: string;
  bookingWindow?: {
    value: number;
    type: string;
  };
}

export interface Config {
  apiUrl: string;
  hasApiKey: boolean;
  username: string;
}

export interface StatusMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'loading';
}

export interface AppSettings {
  enableIndividualTimeManagement: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  enableIndividualTimeManagement: false
};
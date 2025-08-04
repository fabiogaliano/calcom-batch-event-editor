import { CalcomEventType, Config } from '../types';

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface EventTypesResponse {
  data: CalcomEventType[];
}

export class CalcomApiService {
  private baseUrl = '/api/calcom/v2';

  async getConfig(): Promise<Config> {
    try {
      const response = await fetch('/api/config');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Config error:', error);
      throw new Error('Failed to load configuration');
    }
  }

  async getEventTypes(username?: string): Promise<CalcomEventType[]> {
    try {
      const url = username 
        ? `${this.baseUrl}/event-types?username=${username}`
        : `${this.baseUrl}/event-types`;
      const response = await fetch(url);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`HTTP ${response.status}: ${errorData.error || response.statusText}`);
      }

      const data: EventTypesResponse = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Error loading events:', error);
      throw error;
    }
  }

  async updateEventType(eventId: number, updateData: Partial<CalcomEventType>): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/event-types/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`${errorData.error || response.statusText}`);
      }
    } catch (error) {
      console.error(`Error updating event ${eventId}:`, error);
      throw error;
    }
  }

  async updateMultipleEventTypes(
    eventIds: number[], 
    updateData: Partial<CalcomEventType>
  ): Promise<{ successCount: number; errors: string[] }> {
    let successCount = 0;
    let errors: string[] = [];

    const promises = eventIds.map(async (eventId) => {
      try {
        await this.updateEventType(eventId, updateData);
        successCount++;
      } catch (error) {
        errors.push(`Event ${eventId}: ${(error as Error).message}`);
      }
    });

    await Promise.all(promises);
    
    return { successCount, errors };
  }

  // Helper method to determine if event field has changed
  hasEventFieldChanged(
    current: CalcomEventType, 
    original: CalcomEventType, 
    field: keyof CalcomEventType
  ): boolean {
    if (field === 'bookingWindow') {
      const currentValue = JSON.stringify(current[field] || null);
      const originalValue = JSON.stringify(original[field] || null);
      return currentValue !== originalValue;
    }
    return current[field] !== original[field];
  }

  // Helper method to build update payload with only changed fields
  buildUpdatePayload(
    current: CalcomEventType, 
    original: CalcomEventType
  ): Partial<CalcomEventType> {
    const updateData: Partial<CalcomEventType> = {};
    const fieldsToCheck = [
      'title', 'slug', 'description', 'lengthInMinutes', 'price', 'color',
      'beforeEventBuffer', 'afterEventBuffer', 'minimumBookingNotice', 
      'slotInterval', 'offsetStart', 'onlyShowFirstAvailableSlot',
      'disableGuests', 'hideCalendarNotes', 'hideCalendarEventDetails',
      'hideOrganizerEmail', 'lockTimeZoneToggleOnBookingPage',
      'requiresBookerEmailVerification', 'successRedirectUrl', 'customName'
    ] as const;

    fieldsToCheck.forEach(field => {
      if (this.hasEventFieldChanged(current, original, field)) {
        // Skip customName if it contains invalid variables
        if (field === 'customName' && current[field] && (current[field] as string).includes('{name}')) {
          return;
        }
        (updateData as any)[field] = current[field];
      }
    });

    return updateData;
  }
}

// Singleton instance
export const calcomApiService = new CalcomApiService();
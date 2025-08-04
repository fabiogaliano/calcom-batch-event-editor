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
    // DEMO MODE: Return fake data for screenshots
    if (process.env.NODE_ENV === 'demo' || username === 'demo') {
      return this.getFakeEventTypes();
    }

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

  private getFakeEventTypes(): CalcomEventType[] {
    return [
      {
        id: 1001,
        title: "Team Meeting",
        slug: "team-meeting",
        lengthInMinutes: 30,
        description: "Regular team sync meeting",
        price: 0,
        color: "#3B82F6",
        beforeEventBuffer: 5,
        afterEventBuffer: 5,
        minimumBookingNotice: 1440,
        slotInterval: 30
      },
      {
        id: 1002,
        title: "Product Demo",
        slug: "product-demo",
        lengthInMinutes: 45,
        description: "Product demonstration for potential clients",
        price: 0,
        color: "#10B981",
        beforeEventBuffer: 10,
        afterEventBuffer: 10,
        minimumBookingNotice: 2880,
        slotInterval: 15
      },
      {
        id: 1003,
        title: "Consultation Call",
        slug: "consultation",
        lengthInMinutes: 60,
        description: "One-on-one consultation session",
        price: 15000, // $150.00
        color: "#F59E0B",
        beforeEventBuffer: 15,
        afterEventBuffer: 15,
        minimumBookingNotice: 1440,
        slotInterval: 30
      },
      {
        id: 1004,
        title: "Technical Interview",
        slug: "tech-interview",
        lengthInMinutes: 90,
        description: "Technical screening interview",
        price: 0,
        color: "#EF4444",
        beforeEventBuffer: 0,
        afterEventBuffer: 0,
        minimumBookingNotice: 4320,
        slotInterval: 60
      },
      {
        id: 1005,
        title: "Workshop Session",
        slug: "workshop",
        lengthInMinutes: 120,
        description: "Interactive workshop session",
        price: 5000, // $50.00
        color: "#8B5CF6",
        beforeEventBuffer: 5,
        afterEventBuffer: 10,
        minimumBookingNotice: 2880,
        slotInterval: 30
      },
      {
        id: 1006,
        title: "Quick Chat",
        slug: "quick-chat",
        lengthInMinutes: 15,
        description: "Brief discussion or check-in",
        price: 0,
        color: "#06B6D4",
        beforeEventBuffer: 0,
        afterEventBuffer: 5,
        minimumBookingNotice: 720,
        slotInterval: 15
      }
    ];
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
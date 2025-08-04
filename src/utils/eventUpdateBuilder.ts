import { CalcomEventType } from '../types';

export interface UpdateDataBuilder {
  addTimingField: (field: string, value: string | number) => UpdateDataBuilder;
  addBooleanField: (field: string, checked: boolean) => UpdateDataBuilder;
  addBookingWindow: (value: string | number) => UpdateDataBuilder;
  addCustomField: (field: string, value: any) => UpdateDataBuilder;
  build: () => Partial<CalcomEventType>;
  isEmpty: () => boolean;
}

export class EventUpdateDataBuilder implements UpdateDataBuilder {
  private data: Partial<CalcomEventType> = {};

  addTimingField(field: string, value: string | number): UpdateDataBuilder {
    const numericValue = typeof value === 'string' ? parseInt(value) : value;
    if (!isNaN(numericValue)) {
      (this.data as any)[field] = numericValue;
    }
    return this;
  }

  addBooleanField(field: string, checked: boolean): UpdateDataBuilder {
    if (checked) {
      (this.data as any)[field] = true;
    }
    return this;
  }

  addBookingWindow(value: string | number): UpdateDataBuilder {
    const numericValue = typeof value === 'string' ? parseInt(value) : value;
    if (!isNaN(numericValue)) {
      this.data.bookingWindow = {
        value: numericValue,
        type: 'businessDays'
      };
    }
    return this;
  }

  addCustomField(field: string, value: any): UpdateDataBuilder {
    if (value !== undefined && value !== null && value !== '') {
      (this.data as any)[field] = value;
    }
    return this;
  }

  build(): Partial<CalcomEventType> {
    return { ...this.data };
  }

  isEmpty(): boolean {
    return Object.keys(this.data).length === 0;
  }

  static fromFormElements(): EventUpdateDataBuilder {
    const builder = new EventUpdateDataBuilder();
    
    // Timing fields
    const timingFields = [
      { id: 'beforeBuffer', field: 'beforeEventBuffer' },
      { id: 'afterBuffer', field: 'afterEventBuffer' },
      { id: 'minNotice', field: 'minimumBookingNotice' },
      { id: 'slotInterval', field: 'slotInterval' },
      { id: 'offsetStart', field: 'offsetStart' },
      { id: 'lengthInMinutes', field: 'lengthInMinutes' }
    ];

    timingFields.forEach(({ id, field }) => {
      const element = document.getElementById(id) as HTMLInputElement;
      if (element?.value) {
        builder.addTimingField(field, element.value);
      }
    });

    // Boolean options (only the ones still in batch editing)
    const booleanFields = [
      { id: 'hideCalendarNotes', field: 'hideCalendarNotes' }
    ];

    booleanFields.forEach(({ id, field }) => {
      const checkbox = document.getElementById(id) as HTMLInputElement;
      if (checkbox?.checked) {
        builder.addBooleanField(field, true);
      }
    });

    // Booking window
    const bookingWindowElement = document.getElementById('bookingWindow') as HTMLInputElement;
    if (bookingWindowElement?.value) {
      builder.addBookingWindow(bookingWindowElement.value);
    }

    // Advanced settings
    const successRedirectUrlElement = document.getElementById('successRedirectUrl') as HTMLInputElement;
    if (successRedirectUrlElement?.value) {
      builder.addCustomField('successRedirectUrl', successRedirectUrlElement.value);
    }

    const customNameElement = document.getElementById('customName') as HTMLInputElement;
    if (customNameElement?.value) {
      builder.addCustomField('customName', customNameElement.value);
    }

    return builder;
  }

  static fromObject(data: Record<string, any>): EventUpdateDataBuilder {
    const builder = new EventUpdateDataBuilder();
    
    Object.entries(data).forEach(([key, value]) => {
      builder.addCustomField(key, value);
    });

    return builder;
  }

  // Helper method to validate that the built data is ready for API submission
  validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const data = this.build();

    // Validate numeric ranges
    if (data.beforeEventBuffer !== undefined && (data.beforeEventBuffer < 0 || data.beforeEventBuffer > 120)) {
      errors.push('Before event buffer must be between 0 and 120 minutes');
    }

    if (data.afterEventBuffer !== undefined && (data.afterEventBuffer < 0 || data.afterEventBuffer > 120)) {
      errors.push('After event buffer must be between 0 and 120 minutes');
    }

    if (data.minimumBookingNotice !== undefined && (data.minimumBookingNotice < 0 || data.minimumBookingNotice > 10080)) {
      errors.push('Minimum booking notice must be between 0 and 10080 minutes');
    }

    if (data.slotInterval !== undefined && (data.slotInterval < 5 || data.slotInterval > 120)) {
      errors.push('Slot interval must be between 5 and 120 minutes');
    }

    if (data.offsetStart !== undefined && (data.offsetStart < 0 || data.offsetStart > 120)) {
      errors.push('Offset start must be between 0 and 120 minutes');
    }

    if (data.lengthInMinutes !== undefined && (data.lengthInMinutes < 5 || data.lengthInMinutes > 1440)) {
      errors.push('Event length must be between 5 and 1440 minutes');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
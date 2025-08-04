export interface ValidationRule {
  field: string;
  validator: (value: any) => any;
  errorMessage?: string;
}

export class EventFieldValidator {
  private static readonly NUMERIC_FIELD_CONFIGS = {
    lengthInMinutes: { min: 5, max: 1440, default: 30 },
    beforeEventBuffer: { min: 0, max: 1440, default: 0 },
    afterEventBuffer: { min: 0, max: 1440, default: 0 },
    minimumBookingNotice: { min: 0, max: 43200, default: 0 }, // Up to 30 days
    slotInterval: { min: 5, max: 1440, default: 15 },
    offsetStart: { min: 0, max: 1440, default: 0 },
    price: { min: 0, max: Number.MAX_SAFE_INTEGER, default: 0 }
  } as const;

  static validateAndProcessField(field: string, value: any): any {
    // Handle numeric fields with validation ranges
    if (this.NUMERIC_FIELD_CONFIGS.hasOwnProperty(field)) {
      const config = this.NUMERIC_FIELD_CONFIGS[field as keyof typeof this.NUMERIC_FIELD_CONFIGS];
      
      // Handle empty/null values for individual time management fields
      if (value === '' || value === null || value === undefined) {
        // For individual time management fields, allow null/undefined to mean "use default"
        const timeManagementFields = ['beforeEventBuffer', 'afterEventBuffer', 'minimumBookingNotice', 'slotInterval', 'offsetStart'];
        if (timeManagementFields.includes(field)) {
          return undefined; // Let Cal.com use its defaults
        }
        return config.default;
      }
      
      const numValue = field === 'price' ? parseFloat(value) : parseInt(value);
      if (isNaN(numValue)) {
        return undefined; // Invalid number, let Cal.com handle it
      }
      
      return Math.max(config.min, Math.min(config.max, numValue));
    }

    // Handle schedule ID (numeric but no strict range)
    if (field === 'scheduleId') {
      const numValue = parseInt(value);
      return numValue || 0;
    }

    // Handle slug field with enhanced processing
    if (field === 'slug') {
      return this.validateSlug(value);
    }

    // Handle custom name validation
    if (field === 'customName') {
      return this.validateCustomName(value);
    }

    // Handle URL validation
    if (field === 'successRedirectUrl') {
      return this.validateUrl(value);
    }

    // Handle booking window object
    if (field === 'bookingWindow') {
      return value?.value ? value : null;
    }

    // Handle boolean fields
    if (typeof value === 'boolean') {
      return value;
    }

    // Default: return as-is for other fields
    return value;
  }

  private static validateSlug(value: string): string {
    if (!value || typeof value !== 'string') {
      return 'event-' + Date.now();
    }

    // Enhanced slug processing
    const processedSlug = value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special chars except spaces and hyphens
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
    
    // Ensure slug is not empty
    if (!processedSlug) {
      return 'event-' + Date.now();
    }

    return processedSlug;
  }

  private static validateCustomName(value: string): string {
    // Check for invalid placeholders and warn (but don't block)
    if (value && value.includes('{name}')) {
      console.warn('Custom name contains invalid placeholder {name}');
    }
    return value;
  }

  private static validateUrl(value: string): string {
    if (!value) return value;

    // Basic URL validation - ensure protocol is present
    if (!value.startsWith('http://') && !value.startsWith('https://')) {
      return 'https://' + value;
    }
    
    return value;
  }

  // Validation for numeric fields with user-friendly messages
  static getValidationInfo(field: string): { min?: number; max?: number; default?: number; message?: string } {
    if (this.NUMERIC_FIELD_CONFIGS.hasOwnProperty(field)) {
      const config = this.NUMERIC_FIELD_CONFIGS[field as keyof typeof this.NUMERIC_FIELD_CONFIGS];
      const messages = {
        lengthInMinutes: 'Duration must be between 5 and 1440 minutes (24 hours)',
        beforeEventBuffer: 'Buffer must be between 0 and 1440 minutes (24 hours)',
        afterEventBuffer: 'Buffer must be between 0 and 1440 minutes (24 hours)',
        minimumBookingNotice: 'Notice must be between 0 and 43200 minutes (30 days)',
        slotInterval: 'Interval must be between 5 and 1440 minutes (24 hours)',
        offsetStart: 'Offset must be between 0 and 1440 minutes (24 hours)',
        price: 'Price must be 0 or greater'
      };
      
      return {
        ...config,
        message: messages[field as keyof typeof messages]
      };
    }

    return {};
  }

  // Batch validation for multiple fields
  static validateFields(fieldsAndValues: Record<string, any>): Record<string, any> {
    const validated: Record<string, any> = {};
    
    Object.entries(fieldsAndValues).forEach(([field, value]) => {
      validated[field] = this.validateAndProcessField(field, value);
    });

    return validated;
  }

  // Check if a field value is within acceptable range
  static isValidFieldValue(field: string, value: any): boolean {
    try {
      const processed = this.validateAndProcessField(field, value);
      return processed !== null && processed !== undefined;
    } catch {
      return false;
    }
  }
}
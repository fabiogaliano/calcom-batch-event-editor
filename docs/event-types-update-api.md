# Event Types Update API Reference

Focused documentation for updating existing event types via the Cal.com API v2.

## PATCH /v2/event-types/{eventTypeId}
**Update an event type**

### Parameters

- **cal-api-version** *(required)*: Must be set to 2024-06-14
  - Type: string
- **eventTypeId** *(required)*: The ID of the event type to update
  - Type: number
- **Authorization** *(required)*: value must be `Bearer <token>` where `<token>` is api key prefixed with cal_ or managed user access token
  - Type: string

### Request Body

All fields are **optional** for partial updates. Only include the fields you want to change.

#### Basic Information
- **title** (string): Event type title
- **slug** (string): URL-friendly identifier
- **description** (string): Event description
- **color**: Event color coding

#### Timing & Duration
- **lengthInMinutes** (number): Duration of the event in minutes
- **lengthInMinutesOptions** (array): Multiple duration options for user choice. Must include the provided `lengthInMinutes`
- **slotInterval** (number): Length of each booking slot in minutes. Default equals event length
  - Example: 60min event with 30min slots = 9:00, 9:30, 10:00, 10:30 availability

#### Scheduling & Availability
- **scheduleId** (number): **Key for batch management** - ID of schedule to use instead of user's default
- **offsetStart** (number): Offset timeslots shown to bookers by specified minutes

#### Booking Restrictions
- **minimumBookingNotice** (number): Minimum minutes before event that booking can be made
- **beforeEventBuffer** (number): Minutes to prepend before event for extra time
- **afterEventBuffer** (number): Minutes to append after event for extra time
- **onlyShowFirstAvailableSlot** (boolean): Limit availability to one slot per day at earliest time

#### Booking Limits
- **bookingLimitsCount**: Limit how many times this event can be booked
- **bookingLimitsDuration**: Limit total amount of time that this event can be booked  
- **bookingWindow**: Limit how far in future this event can be booked

#### User Experience
- **bookingFields** (array): Custom fields for booking form. Default has name and email
- **disableGuests** (boolean): If true, person booking can't add guests via emails
- **bookerLayouts**: Booker view options (week, month, column). Specify default and enabled layouts
- **customName** (string): Customizable event name with variables:
  - `{Event type title}`, `{Organiser}`, `{Scheduler}`, `{Location}`
  - `{Organiser first name}`, `{Scheduler first name}`, `{Scheduler last name}`
  - `{Event duration}`, `{LOCATION}`, `{HOST/ATTENDEE}`, `{HOST}`, `{ATTENDEE}`, `{USER}`

#### Confirmation & Verification
- **confirmationPolicy**: How booking needs manual confirmation before integrations
- **requiresBookerEmailVerification** (boolean): Require email verification

#### Privacy & Visibility Settings
- **hideCalendarNotes** (boolean): Hide calendar notes
- **hideCalendarEventDetails** (boolean): Hide event details from calendar
- **hideOrganizerEmail** (boolean): Hide organizer's email from booking screen, notifications, and calendar
- **lockTimeZoneToggleOnBookingPage** (boolean): Lock timezone toggle on booking page

#### Post-Booking
- **successRedirectUrl** (string): Valid URL where booker redirects after successful booking

#### Advanced Features
- **recurrence**: Create a recurring event type
- **seats**: Create an event type with multiple seats
- **locations** (array): Locations where event takes place. Default: cal video link
- **destinationCalendar**: Calendar integration settings
- **useDestinationCalendarEmail** (boolean): Use destination calendar email
- **calVideoSettings**: Cal video settings for the event type

### Response

- **200**: Event type updated successfully

### Example Request

```bash
curl -X PATCH "https://api.cal.com/v2/event-types/123" \
  -H "Authorization: Bearer cal_your_api_key" \
  -H "cal-api-version: 2024-06-14" \
  -H "Content-Type: application/json" \
  -d '{
    "lengthInMinutes": 60,
    "beforeEventBuffer": 15,
    "afterEventBuffer": 15,
    "minimumBookingNotice": 1440,
    "scheduleId": 456,
    "bookingLimitsCount": {
      "count": 10,
      "duration": "week"
    }
  }'
```

### Batch Update Strategy

For updating multiple event types with the same settings:

1. **Get all event types:**
   ```bash
   GET /v2/event-types
   ```

2. **Apply same settings to each:**
   ```javascript
   const commonSettings = {
     beforeEventBuffer: 15,
     afterEventBuffer: 15,
     minimumBookingNotice: 1440, // 24 hours
     scheduleId: 456 // shared schedule
   };
   
   eventTypes.forEach(eventType => {
     fetch(`/v2/event-types/${eventType.id}`, {
       method: 'PATCH',
       headers: {
         'Authorization': 'Bearer cal_your_api_key',
         'cal-api-version': '2024-06-14',
         'Content-Type': 'application/json'
       },
       body: JSON.stringify(commonSettings)
     });
   });
   ```

### Common Batch Update Fields

Most useful fields for batch management:

| Field | Purpose | Example |
|-------|---------|---------|
| `scheduleId` | Assign shared availability | `456` |
| `beforeEventBuffer` | Standard prep time | `15` (minutes) |
| `afterEventBuffer` | Standard cleanup time | `15` (minutes) |
| `minimumBookingNotice` | Advance booking requirement | `1440` (24 hours) |
| `bookingLimitsCount` | Booking frequency limits | `{count: 10, duration: "week"}` |
| `confirmationPolicy` | Manual approval settings | `{policy: "manual"}` |
| `locations` | Standard meeting locations | `[{type: "integrations:zoom"}]` |

This focused API reference provides everything needed to implement batch updates for Cal.com event types.
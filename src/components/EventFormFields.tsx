import { CalcomEventType, AppSettings } from '../types';

interface EventFormFieldsProps {
  event: CalcomEventType;
  onUpdateField: (eventId: number, field: string, value: any) => void;
  settings: AppSettings;
}

export function EventFormFields({ event, onUpdateField, settings }: EventFormFieldsProps) {
  return (
    <div className="mt-6">
      <div>
        {/* Basic Info */}
        <div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Event Title</label>
              <input
                type="text"
                value={event.title}
                onChange={(e) => {
                  console.log(`⌨️ Input onChange fired: eventId=${event.id}, field=title, value="${e.target.value}"`);
                  onUpdateField(event.id, 'title', e.target.value);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="Event Title"
              />
              <p className="text-xs text-gray-400 mt-1">Display name for the event</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Event Slug</label>
              <input
                type="text"
                value={event.slug}
                onChange={(e) => {
                  console.log(`⌨️ Input onChange fired: eventId=${event.id}, field=slug, value="${e.target.value}"`);
                  onUpdateField(event.id, 'slug', e.target.value);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="event-slug"
              />
              <p className="text-xs text-gray-400 mt-1">URL-friendly identifier</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
              <textarea
                value={event.description || ''}
                onChange={(e) => {
                  console.log(`⌨️ Textarea onChange fired: eventId=${event.id}, field=description, value="${e.target.value}"`);
                  onUpdateField(event.id, 'description', e.target.value);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none h-20 resize-none"
                placeholder="Event description"
              />
              <p className="text-xs text-gray-400 mt-1">Brief description of the event</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Duration</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={event.lengthInMinutes}
                  onChange={(e) => {
                    console.log(`⌨️ Number input onChange fired: eventId=${event.id}, field=lengthInMinutes, value="${e.target.value}"`);
                    onUpdateField(event.id, 'lengthInMinutes', e.target.value);
                  }}
                  min="5"
                  max="1440"
                  step="5"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                />
                <span className="text-sm text-gray-500">minutes</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Color</label>
              <input
                type="color"
                value={event.color || '#000000'}
                onChange={(e) => {
                  console.log(`⌨️ Color input onChange fired: eventId=${event.id}, field=color, value="${e.target.value}"`);
                  onUpdateField(event.id, 'color', e.target.value);
                }}
                className="w-16 h-10 px-1 py-1 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
              />
              <p className="text-xs text-gray-400 mt-1">Event color for calendar display</p>
            </div>
          </div>
        </div>
      </div>

      {/* Time Management Section - Only show if enabled in settings */}
      {settings?.enableIndividualTimeManagement && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="text-base font-semibold text-gray-700 mb-4 flex items-center">
            ⏰ Time Management Settings
            <span className="ml-2 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">Individual</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Before Event Buffer */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Before Event Buffer</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={event.beforeEventBuffer || ''}
                  onChange={(e) => {
                    console.log(`⌨️ Number input onChange fired: eventId=${event.id}, field=beforeEventBuffer, value="${e.target.value}"`);
                    onUpdateField(event.id, 'beforeEventBuffer', e.target.value);
                  }}
                  min="0"
                  max="1440"
                  step="5"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="15"
                />
                <span className="text-sm text-gray-500">minutes</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Block time before each appointment</p>
            </div>

            {/* After Event Buffer */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">After Event Buffer</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={event.afterEventBuffer || ''}
                  onChange={(e) => {
                    console.log(`⌨️ Number input onChange fired: eventId=${event.id}, field=afterEventBuffer, value="${e.target.value}"`);
                    onUpdateField(event.id, 'afterEventBuffer', e.target.value);
                  }}
                  min="0"
                  max="1440"
                  step="5"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="15"
                />
                <span className="text-sm text-gray-500">minutes</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Block time after each appointment</p>
            </div>

            {/* Minimum Booking Notice */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Minimum Booking Notice</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={event.minimumBookingNotice || ''}
                  onChange={(e) => {
                    console.log(`⌨️ Number input onChange fired: eventId=${event.id}, field=minimumBookingNotice, value="${e.target.value}"`);
                    onUpdateField(event.id, 'minimumBookingNotice', e.target.value);
                  }}
                  min="0"
                  max="43200"
                  step="60"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="1440"
                />
                <span className="text-sm text-gray-500">minutes</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">How much advance notice required (1440 = 24 hours)</p>
            </div>

            {/* Slot Interval */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Available Time Slots Spacing</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={event.slotInterval || ''}
                  onChange={(e) => {
                    console.log(`⌨️ Number input onChange fired: eventId=${event.id}, field=slotInterval, value="${e.target.value}"`);
                    onUpdateField(event.id, 'slotInterval', e.target.value);
                  }}
                  min="5"
                  max="1440"
                  step="5"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="30"
                />
                <span className="text-sm text-gray-500">minutes</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">How often people can start booking (30 = every 30 min)</p>
            </div>

            {/* Offset Start Time */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Offset Start Time</label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={event.offsetStart || ''}
                  onChange={(e) => {
                    console.log(`⌨️ Number input onChange fired: eventId=${event.id}, field=offsetStart, value="${e.target.value}"`);
                    onUpdateField(event.id, 'offsetStart', e.target.value);
                  }}
                  min="0"
                  max="1440"
                  step="5"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="0"
                />
                <span className="text-sm text-gray-500">minutes</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Shift available time slots by specified minutes</p>
            </div>
          </div>

          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800">
              <strong>💡 Individual Settings:</strong> These settings override the batch defaults for this specific event. 
              Leave fields empty to use default values.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
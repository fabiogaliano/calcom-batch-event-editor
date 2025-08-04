import { useState } from "preact/hooks";
import { CalcomEventType } from '../types';

interface BatchOperationsPanelProps {
  selectedEventsCount: number;
  onUpdateSelectedEvents: () => void;
  eventTypes: CalcomEventType[];
}

export function BatchOperationsPanel({ selectedEventsCount, onUpdateSelectedEvents, eventTypes }: BatchOperationsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Calculate most common values for dynamic placeholders with detailed stats
  const getValueStats = (field: keyof CalcomEventType) => {
    const values = eventTypes
      .map(event => event[field])
      .filter(value => value !== null && value !== undefined && value !== 0 && value !== '');
    
    if (values.length === 0) {
      return { 
        value: '', 
        count: 0, 
        total: eventTypes.length, 
        percentage: 0,
        isCommon: false,
        isEmpty: true
      };
    }
    
    const frequency: { [key: string]: number } = {};
    values.forEach(value => {
      const key = String(value);
      frequency[key] = (frequency[key] || 0) + 1;
    });
    
    const mostCommon = Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)[0];
    
    const count = mostCommon ? mostCommon[1] : 0;
    const percentage = Math.round((count / eventTypes.length) * 100);
    const isCommon = percentage >= 50; // Consider "common" if used by 50%+ of events
    
    return {
      value: mostCommon ? mostCommon[0] : '',
      count,
      total: eventTypes.length,
      percentage,
      isCommon,
      isEmpty: false
    };
  };

  // Get booking window stats separately
  const getBookingWindowStats = () => {
    const values = eventTypes
      .map(event => event.bookingWindow?.value)
      .filter(value => value !== null && value !== undefined && value !== 0);
    
    if (values.length === 0) {
      return { 
        value: '', 
        count: 0, 
        total: eventTypes.length, 
        percentage: 0,
        isCommon: false,
        isEmpty: true
      };
    }

    const frequency: { [key: string]: number } = {};
    values.forEach(value => {
      const key = String(value);
      frequency[key] = (frequency[key] || 0) + 1;
    });

    const mostCommon = Object.entries(frequency)
      .sort(([,a], [,b]) => b - a)[0];
    
    const count = mostCommon ? mostCommon[1] : 0;
    const percentage = Math.round((count / eventTypes.length) * 100);
    const isCommon = percentage >= 50;

    return {
      value: mostCommon ? mostCommon[0] : '',
      count,
      total: eventTypes.length,
      percentage,
      isCommon,
      isEmpty: false
    };
  };

  const stats = {
    beforeBuffer: getValueStats('beforeEventBuffer'),
    afterBuffer: getValueStats('afterEventBuffer'),
    minNotice: getValueStats('minimumBookingNotice'),
    slotInterval: getValueStats('slotInterval'),
    offsetStart: getValueStats('offsetStart'),
    scheduleId: getValueStats('scheduleId'),
    bookingWindow: getBookingWindowStats(),
    successRedirectUrl: getValueStats('successRedirectUrl'),
    customName: getValueStats('customName'),
    lengthInMinutes: getValueStats('lengthInMinutes'),
  };

  return (
    <div className="mb-8">
      {/* Collapsible Header */}
      <div 
        className="bg-blue-50 border border-blue-200 rounded-lg p-4 cursor-pointer hover:bg-blue-100 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold text-blue-900 mb-1">
              Batch Operations - Apply to Multiple Events
            </h2>
            <p className="text-blue-700 text-sm">
              {selectedEventsCount > 0 
                ? `Ready to update ${selectedEventsCount} selected event${selectedEventsCount !== 1 ? 's' : ''}`
                : 'Select events below first, then come back here to make bulk changes'
              }
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {selectedEventsCount > 0 && (
              <span className="bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-medium">
                {selectedEventsCount}
              </span>
            )}
            {isExpanded && (
              <label 
                onClick={(e) => e.stopPropagation()}
                className="flex items-center space-x-2 text-xs font-medium text-gray-600 cursor-pointer hover:text-gray-800 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={showHelp}
                  onChange={(e) => {
                    e.stopPropagation();
                    setShowHelp(!showHelp);
                  }}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>{showHelp ? 'Hide Help' : 'Show Help'}</span>
              </label>
            )}
            <span className="text-blue-600 text-xl">
              {isExpanded ? '▼' : '▶'}
            </span>
          </div>
        </div>
      </div>

      {/* Expandable Content */}
      {isExpanded && (
        <div className="bg-white border border-gray-200 rounded-lg mt-2 p-6">
      
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Timing & Scheduling */}
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
              <h3 className="text-base font-semibold text-gray-700 mb-4">Time Management</h3>
              <div className="space-y-5">
                <div>
                  <DynamicInput
                    id="beforeBuffer"
                    label="Before Event Buffer"
                    stat={stats.beforeBuffer}
                    defaultValue="15"
                    suffix="minutes"
                  />
                  {showHelp && (
                    <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border-l-2 border-blue-400">
                      <strong>What this means:</strong> Block time BEFORE each appointment<br/>
                      <strong>Example:</strong> 15 minutes = if someone books 2:00 PM, you're blocked from 1:45-2:00 PM<br/>
                      <strong>Why use it:</strong> Travel time, preparation, avoiding back-to-back meetings
                    </p>
                  )}
                </div>
                
                <div>
                  <DynamicInput
                    id="afterBuffer"
                    label="After Event Buffer"
                    stat={stats.afterBuffer}
                    defaultValue="15"
                    suffix="minutes"
                  />
                  {showHelp && (
                    <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border-l-2 border-blue-400">
                      <strong>What this means:</strong> Block time AFTER each appointment<br/>
                      <strong>Example:</strong> 15 minutes = if someone books 2:00-3:00 PM, you're blocked until 3:15 PM<br/>
                      <strong>Why use it:</strong> Notes writing, cleanup, travel to next location
                    </p>
                  )}
                </div>
                
                <div>
                  <DynamicInput
                    id="minNotice"
                    label="Minimum Booking Notice"
                    stat={stats.minNotice}
                    defaultValue="1440"
                    suffix="minutes"
                  />
                  {showHelp && (
                    <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border-l-2 border-green-400">
                      <strong>What this means:</strong> How much advance notice you need<br/>
                      <strong>Common values:</strong> 1440 = 24 hours, 720 = 12 hours, 120 = 2 hours<br/>
                      <strong>Example:</strong> 1440 minutes = people can't book same-day, must book tomorrow or later
                    </p>
                  )}
                </div>
                
                <div>
                  <DynamicInput
                    id="slotInterval"
                    label="Available Time Slots Spacing"
                    stat={stats.slotInterval}
                    defaultValue="30"
                    suffix="minutes"
                  />
                  {showHelp && (
                    <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border-l-2 border-purple-400">
                      <strong>What this means:</strong> How often people can start booking<br/>
                      <strong>Example:</strong> 30 minutes = people see times like 2:00, 2:30, 3:00, 3:30...<br/>
                      <strong>15 minutes =</strong> 2:00, 2:15, 2:30, 2:45, 3:00...<br/>
                      <strong>60 minutes =</strong> 2:00, 3:00, 4:00... (hourly only)
                    </p>
                  )}
                </div>
                
                <div>
                  <DynamicInput
                    id="offsetStart"
                    label="Offset Start Time"
                    stat={stats.offsetStart}
                    defaultValue="0"
                    suffix="minutes"
                  />
                  {showHelp && (
                    <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border-l-2 border-indigo-400">
                      <strong>What this means:</strong> Shift available time slots by specified minutes<br/>
                      <strong>Example:</strong> 15 minutes = if slots are normally 2:00, 2:30, 3:00... they become 2:15, 2:45, 3:15...<br/>
                      <strong>Why use it:</strong> Avoid conflicts with other schedules, create buffer time
                    </p>
                  )}
                </div>
                
                <div>
                  <DynamicInput
                    id="lengthInMinutes"
                    label="Event Duration"
                    stat={stats.lengthInMinutes}
                    defaultValue="30"
                    min="5"
                    max="1440"
                    step="5"
                    suffix="minutes"
                    placeholder="30 minutes"
                  />
                  {showHelp && (
                    <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border-l-2 border-cyan-400">
                      <strong>What this means:</strong> How long each appointment lasts<br/>
                      <strong>Common values:</strong> 15, 30, 45, 60, 90, 120 minutes<br/>
                      <strong>Example:</strong> 30 minutes = each booking takes exactly 30 minutes
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Privacy & Booking Rules */}
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
              <h3 className="text-base font-semibold text-gray-700 mb-4">Booking Rules & Privacy</h3>
              <div className="space-y-4">
                
                <div className="bg-white p-3 rounded border">
                  <label className="flex items-start">
                    <input
                      type="checkbox"
                      id="hideCalendarNotes"
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-1"
                    />
                    <div className="ml-3">
                      <span className="text-sm font-medium text-gray-700">Hide your personal calendar notes</span>
                      <p className="text-xs text-gray-600 mt-1">
                        Your private notes won't show to people booking with you.
                      </p>
                    </div>
                  </label>
                </div>
                
                <div className="mt-4">
                  <DynamicInput
                    id="bookingWindow"
                    label="How far ahead can people book?"
                    stat={stats.bookingWindow}
                    defaultValue="30"
                    min="0"
                    max="365"
                    suffix="days"
                  />
                  {showHelp && (
                    <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border-l-2 border-orange-400">
                      <strong>What this means:</strong> Maximum days in advance for booking<br/>
                      <strong>Example:</strong> 30 = people can book up to 30 days from today<br/>
                      <strong>7 =</strong> only this week, <strong>90 =</strong> up to 3 months ahead
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Settings */}
          <div className="mt-6">
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
              <h3 className="text-base font-semibold text-gray-700 mb-4">Advanced Settings</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <DynamicInput
                    id="successRedirectUrl"
                    label="Success Redirect URL"
                    type="text"
                    stat={stats.successRedirectUrl}
                    defaultValue=""
                    placeholder="https://example.com/success"
                  />
                  {showHelp && (
                    <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border-l-2 border-green-400">
                      <strong>What this means:</strong> Where people go after booking successfully<br/>
                      <strong>Example:</strong> "https://yoursite.com/thank-you" or "https://yoursite.com/booking-confirmed"<br/>
                      <strong>Why use it:</strong> Direct people to payment page, instructions, or thank you message
                    </p>
                  )}
                </div>
                
                <div>
                  <DynamicInput
                    id="customName"
                    label="Custom Event Name Template"
                    type="text"
                    stat={stats.customName}
                    defaultValue=""
                    placeholder="Event type title with Scheduler"
                  />
                  {showHelp && (
                    <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border-l-2 border-purple-400">
                      <strong>What this means:</strong> How events appear in your calendar<br/>
                      <strong>Available placeholders:</strong> &#123;Event type title&#125;, &#123;Scheduler&#125;, &#123;Organiser&#125;, &#123;Location&#125;<br/>
                      <strong>Example:</strong> "Meeting with &#123;Scheduler&#125; - &#123;Event type title&#125;"<br/>
                      <strong>Result:</strong> "Meeting with John Smith - 30min Consultation"
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Update Button */}
          <div className="text-center mt-8">
            <button
              onClick={onUpdateSelectedEvents}
              disabled={selectedEventsCount === 0}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              {selectedEventsCount === 0 
                ? 'Select events below first' 
                : `Update ${selectedEventsCount} Event${selectedEventsCount !== 1 ? 's' : ''}`
              }
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable component for dynamic input fields with usage statistics
interface DynamicInputProps {
  id: string;
  label: string;
  type?: 'number' | 'text';
  stat: {
    value: string;
    count: number;
    total: number;
    percentage: number;
    isCommon: boolean;
    isEmpty: boolean;
  };
  defaultValue: string;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  placeholder?: string;
  className?: string;
  suffix?: string;
}

function DynamicInput({ 
  id, 
  label, 
  type = 'number', 
  stat, 
  defaultValue, 
  min, 
  max, 
  step, 
  placeholder, 
  className = "w-full px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none",
  suffix 
}: DynamicInputProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-600 mb-1">
        {label}
      </label>
      <div className="flex items-center space-x-2">
        <input
          type={type}
          id={id}
          placeholder={stat.value || defaultValue}
          min={min}
          max={max}
          step={step}
          className={className}
        />
        {suffix && <span className="text-sm text-gray-500">{suffix}</span>}
      </div>
      <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
        {stat.isEmpty ? (
          <span>No events have this set - showing default</span>
        ) : stat.isCommon ? (
          <span>Showing most common value ({stat.percentage}% of events use {stat.value})</span>
        ) : (
          <span>Showing most frequent value ({stat.count}/{stat.total} events use {stat.value})</span>
        )}
      </div>
    </div>
  );
}
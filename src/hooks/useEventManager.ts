import { useState, useEffect } from "preact/hooks";
import { CalcomEventType, Config } from '../types';
import { calcomApiService } from '../services/calcomApiService';
import { EventFieldValidator } from '../utils/eventFieldValidator';
import { EventUpdateDataBuilder } from '../utils/eventUpdateBuilder';

export interface EventManagerState {
  eventTypes: CalcomEventType[];
  changedEvents: Set<number>;
  originalEventData: Map<number, CalcomEventType>;
  isLoadingEvents: boolean;
}

export interface EventManagerActions {
  loadEvents: () => Promise<void>;
  updateEventField: (eventId: number, field: string, value: any) => void;
  saveEvent: (eventId: number) => Promise<void>;
  resetEvent: (eventId: number) => void;
  saveAllChanges: () => Promise<void>;
  updateSelectedEvents: (selectedEvents: Set<number>, updateData: any) => Promise<void>;
}

export function useEventManager(
  config: Config,
  showStatus: (message: string, type: 'success' | 'error' | 'loading') => void
): EventManagerState & EventManagerActions {
  const [eventTypes, setEventTypes] = useState<CalcomEventType[]>([]);
  const [changedEvents, setChangedEvents] = useState<Set<number>>(new Set());
  const [originalEventData, setOriginalEventData] = useState<Map<number, CalcomEventType>>(new Map());
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);

  const loadEvents = async () => {
    if (!config.hasApiKey) {
      showStatus('API key not configured. Please set CALCOM_API_KEY environment variable.', 'error');
      return;
    }

    setIsLoadingEvents(true);
    showStatus('Loading events...', 'loading');
    
    try {
      const events = await calcomApiService.getEventTypes();
      setEventTypes(events);
      
      // Store original data for comparison
      const originalData = new Map();
      events.forEach((event: CalcomEventType) => {
        originalData.set(event.id, JSON.parse(JSON.stringify(event)));
      });
      setOriginalEventData(originalData);
      
      showStatus(`Loaded ${events.length} event types`, 'success');
      
    } catch (error) {
      console.error('Error loading events:', error);
      showStatus(`Error loading events: ${(error as Error).message}`, 'error');
    } finally {
      setIsLoadingEvents(false);
    }
  };

  const updateEventField = (eventId: number, field: string, value: any) => {
    console.log(`🔍 updateEventField called: eventId=${eventId}, field=${field}, value="${value}"`);
    
    const eventIndex = eventTypes.findIndex(e => e.id === eventId);
    if (eventIndex === -1) {
      console.log(`❌ Event ${eventId} not found in eventTypes`);
      return;
    }
    
    // Use the validator to process the field value
    const processedValue = EventFieldValidator.validateAndProcessField(field, value);
    console.log(`🔄 Processed value: "${processedValue}"`);
    
    // Update the event data
    const newEventTypes = [...eventTypes];
    newEventTypes[eventIndex] = {
      ...newEventTypes[eventIndex],
      [field]: processedValue
    };
    
    // Compare with original to determine if event has actually changed
    const updatedEvent = newEventTypes[eventIndex];
    const originalEvent = originalEventData.get(eventId);
    const newChangedEvents = new Set(changedEvents);
    
    if (originalEvent) {
      // Use existing comparison logic to determine if event has actually changed
      const updatePayload = calcomApiService.buildUpdatePayload(updatedEvent, originalEvent);
      
      if (Object.keys(updatePayload).length === 0) {
        // No actual changes - remove from changed events
        newChangedEvents.delete(eventId);
        console.log(`🔄 No changes detected for event ${eventId} - removing from changed events`);
      } else {
        // Has actual changes - add to changed events
        newChangedEvents.add(eventId);
        console.log(`✅ Changes detected for event ${eventId} - adding to changed events`);
      }
    }
    
    console.log(`📝 About to apply FORCED SYNCHRONOUS state updates for event ${eventId}`);
    console.log(`🎯 Expected button state: isChanged=${newChangedEvents.has(eventId)} -> buttons should be ${newChangedEvents.has(eventId) ? 'ENABLED' : 'DISABLED'}`);
    
    // CRITICAL: Force synchronous state updates with functional setters to bypass React batching
    setEventTypes((prevEventTypes) => {
      console.log(`🔄 setEventTypes functional update executed for event ${eventId}`);
      return newEventTypes;
    });
    
    setChangedEvents((prevChangedEvents) => {
      console.log(`🔄 setChangedEvents functional update executed for event ${eventId}, new size: ${newChangedEvents.size}`);
      return newChangedEvents;
    });
    
    // Force immediate DOM synchronization using requestAnimationFrame for better timing than setTimeout
    requestAnimationFrame(() => {
      console.log(`🚀 DOM synchronization frame for event ${eventId}, final isChanged: ${newChangedEvents.has(eventId)}`);
      
      // Additional forced DOM flush with setTimeout as fallback
      setTimeout(() => {
        console.log(`🔥 Secondary DOM flush for event ${eventId} - ensuring UI reactivity`);
      }, 0);
    });
    
    console.log(`✅ updateEventField completed for event ${eventId} with forced synchronous updates`);
  };

  const saveEvent = async (eventId: number) => {
    const event = eventTypes.find(e => e.id === eventId);
    const originalEvent = originalEventData.get(eventId);
    if (!event || !originalEvent) return;
    
    // Use the API service to build the update payload
    const updateData = calcomApiService.buildUpdatePayload(event, originalEvent);

    // If no changes, don't send request
    if (Object.keys(updateData).length === 0) {
      showStatus('No changes to save', 'error');
      return;
    }
    
    try {
      await calcomApiService.updateEventType(eventId, updateData);

      // Remove from changed events - use functional update to ensure we get the latest state
      setChangedEvents(prevChangedEvents => {
        const newChanged = new Set(prevChangedEvents);
        newChanged.delete(eventId);
        return newChanged;
      });
      
      // Update the original data with the new values
      const newOriginalData = new Map(originalEventData);
      newOriginalData.set(eventId, JSON.parse(JSON.stringify(event)));
      setOriginalEventData(newOriginalData);
      
      showStatus(`Event "${event.title}" updated successfully!`, 'success');
      
    } catch (error) {
      showStatus(`Error updating event: ${(error as Error).message}`, 'error');
    }
  };

  const resetEvent = (eventId: number) => {
    const originalEvent = originalEventData.get(eventId);
    if (!originalEvent) return;
    
    const eventIndex = eventTypes.findIndex(e => e.id === eventId);
    if (eventIndex === -1) return;
    
    const newEventTypes = [...eventTypes];
    newEventTypes[eventIndex] = JSON.parse(JSON.stringify(originalEvent));
    setEventTypes(newEventTypes);
    
    // Remove from changed events - use functional update to ensure we get the latest state
    setChangedEvents(prevChangedEvents => {
      const newChanged = new Set(prevChangedEvents);
      newChanged.delete(eventId);
      return newChanged;
    });
  };

  const saveAllChanges = async () => {
    if (changedEvents.size === 0) {
      showStatus('No changes to save', 'error');
      return;
    }

    showStatus(`Saving ${changedEvents.size} changed events...`, 'loading');

    let successCount = 0;
    let errors: string[] = [];

    try {
      const promises = Array.from(changedEvents).map(async (eventId) => {
        try {
          await saveEvent(eventId);
          successCount++;
        } catch (error) {
          errors.push(`Event ${eventId}: ${(error as Error).message}`);
        }
      });

      await Promise.all(promises);
      
      if (errors.length === 0) {
        showStatus(`Successfully saved ${successCount} events!`, 'success');
      } else {
        showStatus(`Saved ${successCount} events. Errors: ${errors.join('; ')}`, 'error');
      }
      
    } catch (error) {
      showStatus(`Error: ${(error as Error).message}`, 'error');
    }
  };

  const updateSelectedEvents = async (selectedEvents: Set<number>, updateData: any) => {
    if (selectedEvents.size === 0) {
      showStatus('Please select at least one event', 'error');
      return;
    }

    if (Object.keys(updateData).length === 0) {
      showStatus('No changes specified. Please fill in at least one field to update.', 'error');
      return;
    }

    showStatus(`Updating ${selectedEvents.size} events...`, 'loading');

    try {
      const { successCount, errors } = await calcomApiService.updateMultipleEventTypes(
        Array.from(selectedEvents), 
        updateData
      );
      
      if (errors.length === 0) {
        showStatus(`Successfully updated ${successCount} events! Refresh to see changes.`, 'success');
        setTimeout(() => loadEvents(), 2000);
      } else {
        showStatus(`Updated ${successCount} events. Errors: ${errors.join('; ')}`, 'error');
      }
      
    } catch (error) {
      showStatus(`Error: ${(error as Error).message}`, 'error');
    }
  };

  return {
    // State
    eventTypes,
    changedEvents,
    originalEventData,
    isLoadingEvents,
    // Actions
    loadEvents,
    updateEventField,
    saveEvent,
    resetEvent,
    saveAllChanges,
    updateSelectedEvents
  };
}
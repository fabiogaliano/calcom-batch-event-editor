import { useState, useEffect } from "preact/hooks";
import "./index.css";
import { CalcomEventType, Config, AppSettings } from './types';
import { BatchOperationsPanel } from './components/BatchOperationsPanel';
import { EventListControls } from './components/EventListControls';
import { EventFormFields } from './components/EventFormFields';
import { StatusNotification } from './components/StatusNotification';
import { SettingsPanel } from './components/SettingsPanel';
import { useEventManager } from './hooks/useEventManager';
import { useSelectionManager } from './hooks/useSelectionManager';
import { useStatusNotifications } from './hooks/useStatusNotifications';
import { useAppSettings } from './hooks/useAppSettings';
import { calcomApiService } from './services/calcomApiService';
import { EventUpdateDataBuilder } from './utils/eventUpdateBuilder';

export function App() {
  const [config, setConfig] = useState<Config>({ apiUrl: '', hasApiKey: false });
  const [mounted, setMounted] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Use custom hooks for state management
  const { statusMessages, showStatus, removeStatus } = useStatusNotifications();
  const eventManager = useEventManager(config, showStatus);
  const selectionManager = useSelectionManager();
  const { settings, updateSettings, toggleIndividualTimeManagement } = useAppSettings();


  const loadConfig = async () => {
    try {
      const data = await calcomApiService.getConfig();
      setConfig(data);
    } catch (error) {
      console.error('Config error:', error);
    }
  };


  useEffect(() => {
    const initializeApp = async () => {
      await loadConfig();
      setMounted(true);
    };
    initializeApp();
  }, []);

  useEffect(() => {
    if (mounted && config.hasApiKey) {
      eventManager.loadEvents();
    }
  }, [mounted, config.hasApiKey]);







  const handleUpdateSelectedEvents = async () => {
    const updateData = EventUpdateDataBuilder.fromFormElements().build();
    await eventManager.updateSelectedEvents(selectionManager.selectedEvents, updateData);
  };


  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Status Notifications */}
      {statusMessages.map(status => (
        <StatusNotification
          key={status.id}
          status={status}
          onRemove={removeStatus}
        />
      ))}

      <div className="container mx-auto px-6 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Cal.com Event Manager</h1>
              <p className="text-gray-600">Edit individual events or use batch operations for multiple events</p>
            </div>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
              title="Settings"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
        </div>


        {/* Batch Operations Panel */}
        <BatchOperationsPanel
          selectedEventsCount={selectionManager.selectedEvents.size}
          onUpdateSelectedEvents={handleUpdateSelectedEvents}
          eventTypes={eventManager.eventTypes}
        />

        {/* Events Cards */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <EventListControls
            onExpandAll={() => selectionManager.expandAll(eventManager.eventTypes.map(e => e.id))}
            onCollapseAll={selectionManager.collapseAll}
            onSelectAll={() => selectionManager.selectAll(eventManager.eventTypes.map(e => e.id))}
            onSelectNone={selectionManager.selectNone}
            onSaveAllChanges={eventManager.saveAllChanges}
            changedEventsCount={eventManager.changedEvents.size}
          />
          <div className="space-y-4">
            {eventManager.isLoadingEvents ? (
              <div className="text-center text-gray-500 py-8 text-sm">Loading your event types...</div>
            ) : eventManager.eventTypes.length === 0 ? (
              <div className="text-center text-gray-500 py-8 text-sm">
                <div className="mb-2">No event types found</div>
                <div className="text-xs text-gray-400">
                  Check your Cal.com account or API configuration
                </div>
              </div>
            ) : (
              eventManager.eventTypes.map(event => {
                const isChanged = eventManager.changedEvents.has(event.id);
                console.log(`🎨 Rendering EventCard ${event.id}: isChanged=${isChanged}, changedEvents.size=${eventManager.changedEvents.size}, changedEvents:`, Array.from(eventManager.changedEvents));
                
                // Force DOM update log
                if (isChanged) {
                  console.log(`🔴 Event ${event.id} should show ENABLED Save/Reset buttons`);
                } else {
                  console.log(`⚪ Event ${event.id} should show DISABLED Save/Reset buttons`);
                }
                
                return (
                  <EventCard
                    key={event.id}
                    event={event}
                    isSelected={selectionManager.isEventSelected(event.id)}
                    isChanged={isChanged}
                    isExpanded={selectionManager.isEventExpanded(event.id)}
                    settings={settings}
                    onToggleSelect={() => selectionManager.toggleEventSelection(event.id)}
                    onToggleExpand={() => selectionManager.toggleEventExpansion(event.id)}
                    onUpdateField={eventManager.updateEventField}
                    onSave={eventManager.saveEvent}
                    onReset={eventManager.resetEvent}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <SettingsPanel
        settings={settings}
        onUpdateSettings={updateSettings}
        onToggleIndividualTimeManagement={toggleIndividualTimeManagement}
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}


interface EventCardProps {
  event: CalcomEventType;
  isSelected: boolean;
  isChanged: boolean;
  isExpanded: boolean;
  settings: AppSettings;
  onToggleSelect: () => void;
  onToggleExpand: () => void;
  onUpdateField: (eventId: number, field: string, value: any) => void;
  onSave: (eventId: number) => void;
  onReset: (eventId: number) => void;
}

function EventCard({ event, isSelected, isChanged, isExpanded, settings, onToggleSelect, onToggleExpand, onUpdateField, onSave, onReset }: EventCardProps) {
  // Enhanced logging for button state verification
  console.log(`🎯 EventCard render for event ${event.id}: isChanged=${isChanged}, should render buttons as ${isChanged ? 'ENABLED' : 'DISABLED'}`);
  
  // Generate unique keys to force re-rendering when isChanged state changes
  const saveButtonKey = `save-${event.id}-${isChanged}-${Date.now()}`;
  const resetButtonKey = `reset-${event.id}-${isChanged}-${Date.now()}`;
  
  return (
    <div
      className={`
        bg-white border rounded-lg p-4 transition-all duration-200 ease-in-out
        hover:border-gray-300 hover:shadow-md
        ${isSelected ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}
        ${isChanged ? 'border-l-4 border-l-amber-500 bg-amber-50' : ''}
      `}
      data-event-id={event.id}
      data-is-changed={isChanged}
    >
      {/* Collapsible Header */}
      <div className="flex items-center justify-between cursor-pointer" onClick={onToggleExpand}>
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            checked={isSelected}
            onClick={(e) => e.stopPropagation()}
            onChange={onToggleSelect}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <div className="text-gray-400">
            {isExpanded ? '▼' : '▶'}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
            <p className="text-sm text-gray-500">
              ID: <span className="font-mono">{event.id}</span> • {event.lengthInMinutes}min • €{(event?.price ?? 0) / 100} • {' '}
              <a 
                href={`https://cal.com/your-username/${event.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-700 text-xs"
                title="Preview booking page"
              >
                preview
              </a>
              {' • '}
              <a 
                href={`https://app.cal.com/event-types/${event.id}?tabName=setup`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-gray-700 text-xs"
                title="Edit event in Cal.com"
              >
                edit in cal.com
              </a>
            </p>
          </div>
        </div>
        <div className="flex gap-2" data-buttons-container={event.id}>
          <button
            key={saveButtonKey} // Force complete re-render with timestamp
            onClick={(e) => {
              e.stopPropagation();
              console.log(`💾 Save button clicked: eventId=${event.id}, isChanged=${isChanged}, disabled=${!isChanged}`);
              onSave(event.id);
            }}
            disabled={!isChanged}
            className={`
              px-3 py-2 rounded-md text-sm transition-colors
              ${isChanged
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
            data-debug-is-changed={isChanged}
            data-debug-should-be-enabled={isChanged}
            data-button-type="save"
            data-event-id={event.id}
          >
            💾 Save
          </button>
          <button
            key={resetButtonKey} // Force complete re-render with timestamp
            onClick={(e) => {
              e.stopPropagation();
              console.log(`🔄 Reset button clicked: eventId=${event.id}, isChanged=${isChanged}, disabled=${!isChanged}`);
              onReset(event.id);
            }}
            disabled={!isChanged}
            className={`
              px-3 py-2 rounded-md text-sm transition-colors
              ${isChanged
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
            data-debug-is-changed={isChanged}
            data-debug-should-be-enabled={isChanged}
            data-button-type="reset"
            data-event-id={event.id}
          >
            Reset
          </button>
        </div>
      </div>

      {/* Expandable Content */}
      {isExpanded && (
        <EventFormFields
          key={`form-${event.id}-${isChanged}`} // Force form re-render too
          event={event}
          onUpdateField={onUpdateField}
          settings={settings}
        />
      )}
    </div>
  );
}


export default App;

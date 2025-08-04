import { useState } from "preact/hooks";

export interface SelectionManagerState {
  selectedEvents: Set<number>;
  expandedEvents: Set<number>;
}

export interface SelectionManagerActions {
  selectAll: (eventIds: number[]) => void;
  selectNone: () => void;
  toggleEventSelection: (eventId: number) => void;
  expandAll: (eventIds: number[]) => void;
  collapseAll: () => void;
  toggleEventExpansion: (eventId: number) => void;
  isEventSelected: (eventId: number) => boolean;
  isEventExpanded: (eventId: number) => boolean;
}

export function useSelectionManager(): SelectionManagerState & SelectionManagerActions {
  const [selectedEvents, setSelectedEvents] = useState<Set<number>>(new Set());
  const [expandedEvents, setExpandedEvents] = useState<Set<number>>(new Set());

  const selectAll = (eventIds: number[]) => {
    setSelectedEvents(new Set(eventIds));
  };

  const selectNone = () => {
    setSelectedEvents(new Set());
  };

  const toggleEventSelection = (eventId: number) => {
    const newSelected = new Set(selectedEvents);
    if (newSelected.has(eventId)) {
      newSelected.delete(eventId);
    } else {
      newSelected.add(eventId);
    }
    setSelectedEvents(newSelected);
  };

  const expandAll = (eventIds: number[]) => {
    setExpandedEvents(new Set(eventIds));
  };

  const collapseAll = () => {
    setExpandedEvents(new Set());
  };

  const toggleEventExpansion = (eventId: number) => {
    const newExpanded = new Set(expandedEvents);
    if (newExpanded.has(eventId)) {
      newExpanded.delete(eventId);
    } else {
      newExpanded.add(eventId);
    }
    setExpandedEvents(newExpanded);
  };

  const isEventSelected = (eventId: number): boolean => {
    return selectedEvents.has(eventId);
  };

  const isEventExpanded = (eventId: number): boolean => {
    return expandedEvents.has(eventId);
  };

  return {
    // State
    selectedEvents,
    expandedEvents,
    // Actions
    selectAll,
    selectNone,
    toggleEventSelection,
    expandAll,
    collapseAll,
    toggleEventExpansion,
    isEventSelected,
    isEventExpanded
  };
}
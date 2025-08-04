interface EventListControlsProps {
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onSelectAll: () => void;
  onSelectNone: () => void;
  onSaveAllChanges: () => void;
  changedEventsCount: number;
}

export function EventListControls({ 
  onExpandAll, 
  onCollapseAll, 
  onSelectAll, 
  onSelectNone, 
  onSaveAllChanges, 
  changedEventsCount 
}: EventListControlsProps) {
  return (
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-lg font-semibold text-gray-900">Your Events</h2>
      <div className="flex gap-3">
        <button
          onClick={onExpandAll}
          className="bg-gray-100 text-gray-700 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          📖 Expand All
        </button>
        <button
          onClick={onCollapseAll}
          className="bg-gray-100 text-gray-700 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          📕 Collapse All
        </button>
        <button
          onClick={onSelectAll}
          className="bg-gray-100 text-gray-700 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Select All
        </button>
        <button
          onClick={onSelectNone}
          className="bg-gray-100 text-gray-700 px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Select None
        </button>
        <button
          onClick={onSaveAllChanges}
          disabled={changedEventsCount === 0}
          className="bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-700"
        >
          💾 Save All Changes ({changedEventsCount})
        </button>
      </div>
    </div>
  );
}
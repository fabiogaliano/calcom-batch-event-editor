import { useState } from "preact/hooks";
import { AppSettings } from '../types';

interface SettingsPanelProps {
  settings: AppSettings;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onToggleIndividualTimeManagement: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsPanel({ 
  settings, 
  onUpdateSettings, 
  onToggleIndividualTimeManagement,
  isOpen,
  onClose
}: SettingsPanelProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                ⚙️ Settings
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                Configure application behavior and feature availability
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Individual Time Management Setting */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-base font-semibold text-blue-900 mb-2">
                    Individual Time Management Controls
                  </h3>
                  <p className="text-blue-800 text-sm mb-3">
                    When enabled, individual event forms will show time management fields 
                    (buffers, booking notice, slot spacing) for per-event customization.
                  </p>
                  <div className="text-xs text-blue-700 bg-blue-100 p-2 rounded border">
                    <strong>Current status:</strong> {settings.enableIndividualTimeManagement ? 'Enabled' : 'Disabled'}
                    <br />
                    <strong>Effect:</strong> Individual event cards will {settings.enableIndividualTimeManagement ? 'show' : 'hide'} 
                    time management fields when expanded.
                  </div>
                </div>
                <label className="flex items-center ml-4">
                  <input
                    type="checkbox"
                    checked={settings.enableIndividualTimeManagement}
                    onChange={onToggleIndividualTimeManagement}
                    className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm font-medium text-gray-700">
                    {settings.enableIndividualTimeManagement ? 'Enabled' : 'Disabled'}
                  </span>
                </label>
              </div>
            </div>

            {/* Info about settings persistence */}
            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded border">
              <strong>💾 Settings Storage:</strong> Your settings are automatically saved to browser localStorage 
              and will persist between sessions.
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end p-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
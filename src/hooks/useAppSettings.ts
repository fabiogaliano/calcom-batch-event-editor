import { useState, useEffect } from "preact/hooks";
import { AppSettings, DEFAULT_SETTINGS } from '../types';

const SETTINGS_STORAGE_KEY = 'calcom-manager-settings';

export function useAppSettings() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
    } catch (error) {
      console.error('Error loading settings from localStorage:', error);
    }
  }, []);

  // Save settings to localStorage whenever they change
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updatedSettings));
    } catch (error) {
      console.error('Error saving settings to localStorage:', error);
    }
  };

  const toggleIndividualTimeManagement = () => {
    updateSettings({ enableIndividualTimeManagement: !settings.enableIndividualTimeManagement });
  };

  return {
    settings,
    updateSettings,
    toggleIndividualTimeManagement
  };
}
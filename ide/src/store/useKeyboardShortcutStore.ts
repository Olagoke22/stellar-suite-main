import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface ShortcutCommand {
  id: string;
  name: string;
  category: string;
}

export const COMMANDS: ShortcutCommand[] = [
  { id: 'editor.action.save', name: 'Save File', category: 'File' },
  { id: 'editor.action.find', name: 'Find in File', category: 'Editor' },
  { id: 'editor.action.formatDocument', name: 'Format Document', category: 'Editor' },
  { id: 'workbench.action.toggleSidebar', name: 'Toggle Sidebar', category: 'View' },
  { id: 'workbench.action.findInFiles', name: 'Global Search', category: 'View' },
  { id: 'workbench.action.showCommands', name: 'Command Palette', category: 'View' },
  { id: 'workbench.action.openSettings', name: 'Open Settings', category: 'Preferences' }
];

export type Preset = 'VS Code' | 'Vim' | 'Default';

export const PRESETS: Record<Preset, Record<string, string>> = {
  'VS Code': {
    'editor.action.save': 'Ctrl+S',
    'editor.action.find': 'Ctrl+F',
    'editor.action.formatDocument': 'Shift+Alt+F',
    'workbench.action.toggleSidebar': 'Ctrl+B',
    'workbench.action.findInFiles': 'Ctrl+Shift+F',
    'workbench.action.showCommands': 'Ctrl+Shift+P',
    'workbench.action.openSettings': 'Ctrl+,'
  },
  'Default': {
    'editor.action.save': 'Ctrl+S',
    'editor.action.find': 'Ctrl+F',
    'editor.action.formatDocument': 'Ctrl+Alt+L',
    'workbench.action.toggleSidebar': 'Ctrl+]',
    'workbench.action.findInFiles': 'Ctrl+Shift+F',
    'workbench.action.showCommands': 'Ctrl+P',
    'workbench.action.openSettings': 'Ctrl+Alt+S'
  },
  'Vim': {
    'editor.action.save': ':w',
    'editor.action.find': '/',
    'editor.action.formatDocument': '=',
    'workbench.action.toggleSidebar': 'Ctrl+W',
    'workbench.action.findInFiles': 'Ctrl+P',
    'workbench.action.showCommands': 'Shift+:',
    'workbench.action.openSettings': ':set'
  }
};

interface KeyboardShortcutState {
  keybindings: Record<string, string>;
  activePreset: Preset;
  setMapping: (commandId: string, keys: string) => void;
  loadPreset: (preset: Preset) => void;
  resetToDefault: () => void;
}

export const useKeyboardShortcutStore = create<KeyboardShortcutState>()(
  persist(
    (set) => ({
      keybindings: { ...PRESETS['VS Code'] },
      activePreset: 'VS Code',
      setMapping: (commandId, keys) => 
        set((state) => ({
          keybindings: { ...state.keybindings, [commandId]: keys },
          activePreset: 'Default'
        })),
      loadPreset: (preset) => set({ keybindings: { ...PRESETS[preset] }, activePreset: preset }),
      resetToDefault: () => set({ keybindings: { ...PRESETS['Default'] }, activePreset: 'Default' }),
    }),
    {
      name: 'keyboard-shortcuts',
      storage: createJSONStorage(() => (typeof window !== 'undefined' ? window.localStorage : {
        getItem: () => null, setItem: () => {}, removeItem: () => {},
      }))
    }
  )
);

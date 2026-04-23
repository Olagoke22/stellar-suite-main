"use client";

import React, { useState, useEffect } from 'react';
import { Search, Keyboard, RotateCcw, MonitorPlay } from 'lucide-react';
import { useKeyboardShortcutStore, COMMANDS, type Preset } from '@/store/useKeyboardShortcutStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function KeyboardShortcutEditor() {
  const { keybindings, activePreset, setMapping, loadPreset, resetToDefault } = useKeyboardShortcutStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [recordingFor, setRecordingFor] = useState<string | null>(null);
  const [pressedKeys, setPressedKeys] = useState<string[]>([]);

  useEffect(() => {
    if (!recordingFor) {
      setPressedKeys([]);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const keys: string[] = [];
      if (e.ctrlKey) keys.push('Ctrl');
      if (e.shiftKey) keys.push('Shift');
      if (e.altKey) keys.push('Alt');
      if (e.metaKey) keys.push('Meta');

      const keyMap: Record<string, string> = {
        ' ': 'Space', ',': ',', '.': '.', '/': '/', '=': '='
      };

      let key = e.key;
      if (keyMap[key]) {
        key = keyMap[key];
      } else if (key.length === 1) {
        key = key.toUpperCase();
      }

      if (!['Control', 'Shift', 'Alt', 'Meta'].includes(key)) {
        keys.push(key);
      }

      setPressedKeys(keys);

      // Stop recording if a non-modifier key is pressed
      if (!['Control', 'Shift', 'Alt', 'Meta'].includes(key)) {
        setMapping(recordingFor, keys.join('+'));
        setRecordingFor(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [recordingFor, setMapping]);

  const filteredCommands = COMMANDS.filter((cmd) => 
    cmd.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cmd.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card className="w-full h-full max-w-4xl mx-auto border-border bg-card/80 backdrop-blur-md shadow-lg border">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Keyboard className="w-6 h-6 text-primary" />
              Keyboard Shortcuts
            </CardTitle>
            <CardDescription className="mt-1">
              Customize keybindings for IDE commands. Match your VS Code or VIM habits.
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Select value={activePreset} onValueChange={(v: Preset) => loadPreset(v)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select preset..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="VS Code">VS Code</SelectItem>
                <SelectItem value="Vim">Vim</SelectItem>
                <SelectItem value="Default">Default</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={() => resetToDefault()} title="Reset to default">
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by command name or category..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-background/50 border-border/50"
            />
          </div>
        </div>

        <div className="rounded-md border border-border/50 overflow-hidden bg-background/30">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30 text-muted-foreground">
                <th className="h-10 px-4 text-left font-medium">Command</th>
                <th className="h-10 px-4 text-left font-medium">Category</th>
                <th className="h-10 px-4 text-left font-medium">Keybinding</th>
                <th className="h-10 px-4 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCommands.length === 0 ? (
                <tr>
                  <td colSpan={4} className="h-24 text-center text-muted-foreground">
                    No commands found.
                  </td>
                </tr>
              ) : (
                filteredCommands.map((cmd) => (
                  <tr key={cmd.id} className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors">
                    <td className="p-4 align-middle font-medium">{cmd.name}</td>
                    <td className="p-4 align-middle text-muted-foreground">{cmd.category}</td>
                    <td className="p-4 align-middle">
                      {recordingFor === cmd.id ? (
                        <div className="flex items-center gap-2 text-primary font-bold animate-pulse">
                          <span>Recording...</span>
                          <span className="text-xs border border-primary/30 bg-primary/10 px-2 py-1 rounded">
                            {pressedKeys.length > 0 ? pressedKeys.join(' + ') : 'Press keys'}
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {keybindings[cmd.id] ? (
                            keybindings[cmd.id].split('+').map((k, i) => (
                              <kbd key={i} className="px-2 py-1 bg-muted/60 border border-border/60 rounded text-xs font-mono shadow-sm">
                                {k}
                              </kbd>
                            ))
                          ) : (
                            <span className="text-muted-foreground italic text-xs">Unassigned</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-4 align-middle text-right">
                      {recordingFor === cmd.id ? (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setRecordingFor(null)}
                          className="h-8 text-destructive hover:bg-destructive/10"
                        >
                          Cancel
                        </Button>
                      ) : (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => setRecordingFor(cmd.id)}
                          className="h-8 text-primary/80 hover:text-primary hover:bg-primary/10 transition-colors"
                        >
                          <MonitorPlay className="w-4 h-4 mr-1" /> Record Keys
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

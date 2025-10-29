"use client";

import { useState, useEffect } from 'react';
import { storage } from '@/lib/game/storage';
import { Button } from '@/components/ui/button';
import { Settings as SettingsIcon, X } from 'lucide-react';

export default function Settings() {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState(storage.getData().settings);

  const updateSetting = (key: keyof typeof settings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    storage.saveData({ settings: newSettings });
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        variant="outline"
        size="icon"
        className="fixed top-4 right-4 z-50 bg-background/80 backdrop-blur-sm"
      >
        <SettingsIcon className="h-5 w-5" />
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-card border-2 border-border rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Settings</h2>
              <Button onClick={() => setIsOpen(false)} variant="ghost" size="icon">
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Music Volume</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={settings.musicVolume}
                    onChange={(e) => updateSetting('musicVolume', parseFloat(e.target.value))}
                    className="w-32 accent-accent"
                  />
                  <span className="text-sm text-muted-foreground w-12 text-right">
                    {Math.round(settings.musicVolume * 100)}%
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">SFX Volume</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={settings.sfxVolume}
                    onChange={(e) => updateSetting('sfxVolume', parseFloat(e.target.value))}
                    className="w-32 accent-accent"
                  />
                  <span className="text-sm text-muted-foreground w-12 text-right">
                    {Math.round(settings.sfxVolume * 100)}%
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Particles</span>
                  <input
                    type="checkbox"
                    checked={settings.particles}
                    onChange={(e) => updateSetting('particles', e.target.checked)}
                    className="w-5 h-5 accent-accent cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Screen Shake</span>
                  <input
                    type="checkbox"
                    checked={settings.screenShake}
                    onChange={(e) => updateSetting('screenShake', e.target.checked)}
                    className="w-5 h-5 accent-accent cursor-pointer"
                  />
                </div>
              </div>

              <Button
                onClick={() => {
                  storage.clearData();
                  window.location.reload();
                }}
                variant="destructive"
                className="w-full"
              >
                Reset All Data
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

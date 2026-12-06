import {DEFAULT_MUSIC_SETTINGS, MUSIC_SETTINGS_KEY, musicLevel, readMusicSettings, writeMusicSettings} from './music';

function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (i) => [...items.keys()][i] ?? null,
    get length() { return items.size; },
    removeItem: (key) => { items.delete(key); },
    setItem: (key, value) => { items.set(key, value); },
  };
}

describe('music settings', () => {
  it('starts unmuted at a modest volume', () => {
    expect(readMusicSettings(memoryStorage())).toEqual(DEFAULT_MUSIC_SETTINGS);
    expect(DEFAULT_MUSIC_SETTINGS.muted).toBe(false);
    expect(DEFAULT_MUSIC_SETTINGS.volume).toBeLessThan(1);
  });

  it('remembers mute and volume', () => {
    const storage = memoryStorage();
    writeMusicSettings({muted: true, volume: 0.25}, storage);
    expect(readMusicSettings(storage)).toEqual({muted: true, volume: 0.25});
  });

  it('falls back to the defaults for broken or odd values', () => {
    const storage = memoryStorage();
    storage.setItem(MUSIC_SETTINGS_KEY, '{not json');
    expect(readMusicSettings(storage)).toEqual(DEFAULT_MUSIC_SETTINGS);
    storage.setItem(MUSIC_SETTINGS_KEY, JSON.stringify({muted: 'yes', volume: 7}));
    expect(readMusicSettings(storage)).toEqual({muted: DEFAULT_MUSIC_SETTINGS.muted, volume: 1});
  });

  it('works without storage', () => {
    expect(readMusicSettings(undefined)).toEqual(DEFAULT_MUSIC_SETTINGS);
    expect(() => writeMusicSettings(DEFAULT_MUSIC_SETTINGS, undefined)).not.toThrow();
  });
});

describe('musicLevel', () => {
  it('is silent at zero, grows with the volume, and stays under full gain', () => {
    expect(musicLevel(0)).toBe(0);
    expect(musicLevel(0.5)).toBeLessThan(musicLevel(1));
    expect(musicLevel(1)).toBeLessThan(1);
    expect(musicLevel(5)).toBe(musicLevel(1));
  });
});

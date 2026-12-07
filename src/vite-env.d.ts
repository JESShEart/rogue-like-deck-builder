/// <reference types="vite/client" />

/** Dev-only shortcuts, read by user-interface/devSettings.ts. */
interface ImportMetaEnv {
  readonly VITE_DEV_HEROES_HIRED?: string;
  readonly VITE_DEV_START_GOLD?: string;
  readonly VITE_DEV_START_BOUNTIES_CLEARED?: string;
  readonly VITE_DEV_TIME_TRAVEL?: string;
}

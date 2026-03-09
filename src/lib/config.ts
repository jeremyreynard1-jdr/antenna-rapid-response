import { AntennaConfig } from './types';
import { DEFAULT_CONFIG } from './constants';

// Server-side config state - resets on redeploy, updated via /api/config POST
let currentConfig: AntennaConfig = { ...DEFAULT_CONFIG };

export function getConfig(): AntennaConfig {
  return { ...currentConfig };
}

export function updateConfig(partial: Partial<AntennaConfig>): AntennaConfig {
  currentConfig = { ...currentConfig, ...partial };
  return { ...currentConfig };
}

export function resetConfig(): AntennaConfig {
  currentConfig = { ...DEFAULT_CONFIG };
  return { ...currentConfig };
}

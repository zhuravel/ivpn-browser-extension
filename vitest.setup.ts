import { vi } from 'vitest';

// Mock browser API
global.browser = {
  runtime: {
    getManifest: vi.fn(() => ({
      version: '0.1.0',
      name: 'Proxy Switcher for IVPN (unofficial)',
    })),
    sendMessage: vi.fn(),
    onMessage: {
      addListener: vi.fn(),
    },
  },
  storage: {
    local: {
      get: vi.fn(),
      set: vi.fn(),
    },
  },
  tabs: {
    query: vi.fn(),
  },
} as unknown as typeof browser;

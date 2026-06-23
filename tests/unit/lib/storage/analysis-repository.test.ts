import { describe, it, expect, beforeEach, vi } from 'vitest';

const mockStorage: Record<string, unknown> = {};

const mockChromeStorage = {
  local: {
    get: vi.fn((keys, callback) => {
      if (typeof keys === 'string') {
        callback?.({ [keys]: mockStorage[keys] || null });
        return;
      }
      const result: Record<string, unknown> = {};
      if (Array.isArray(keys)) {
        for (const key of keys) {
          result[key] = mockStorage[key] || null;
        }
      }
      callback?.(result);
    }),
    set: vi.fn((items, callback) => {
      Object.assign(mockStorage, items);
      callback?.();
    }),
    remove: vi.fn((keys, callback) => {
      if (Array.isArray(keys)) {
        for (const key of keys) delete mockStorage[key];
      } else {
        delete mockStorage[keys];
      }
      callback?.();
    }),
    clear: vi.fn((callback) => {
      Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
      callback?.();
    }),
  },
};

vi.stubGlobal('chrome', {
  storage: mockChromeStorage,
  runtime: { id: 'test' },
});

describe('AnalysisRepository', () => {
  beforeEach(() => {
    Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
  });

  it('should save and retrieve a project', async () => {
    const { analysisRepository } = await import('../../../../src/lib/storage/analysis-repository');
    const project = {
      id: 'test-1',
      name: 'Test',
      pageUrl: 'https://example.com',
      pageTitle: 'Example',
      origin: 'https://example.com',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      viewport: { width: 1920, height: 1080, devicePixelRatio: 1 },
      classes: [],
      expectedCssByClass: {},
      settingsSnapshot: {},
    };

    await analysisRepository.saveProject(project);
    const retrieved = await analysisRepository.getProject('test-1');
    expect(retrieved).not.toBeNull();
    expect(retrieved?.name).toBe('Test');
  });
});

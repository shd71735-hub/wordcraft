import { getEngineInfo } from 'expo-wordcraft-engine';

jest.mock('expo-modules-core', () => ({
  requireNativeModule: jest.fn(() => ({
    getEngineInfoJson: jest.fn(async () =>
      JSON.stringify({
        name: 'wordcraft-engine',
        version: '0.21.0',
        commandCount: 412,
        supportsRtl: true,
        supportsPrintLayout: true,
        supportsMobileReflow: true,
        viewModes: ['print', 'web', 'draft', 'read', 'outline'],
      })
    ),
  })),
}));

describe('WordCraft Android Phase 1 bootstrap', () => {
  it('parses native engine metadata cleanly', async () => {
    const info = await getEngineInfo();
    expect(info.name).toBe('wordcraft-engine');
    expect(info.commandCount).toBeGreaterThan(50);
    expect(info.supportsRtl).toBe(true);
    expect(info.viewModes).toContain('print');
    expect(info.viewModes).toContain('web');
  });
});

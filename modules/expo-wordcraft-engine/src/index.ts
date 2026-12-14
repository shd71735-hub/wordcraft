import NativeEngine from './ExpoWordcraftEngineModule';

export type ViewMode = 'print' | 'web' | 'draft' | 'read' | 'outline';

export interface EngineInfo {
  name: string;
  version: string;
  commandCount: number;
  supportsRtl: boolean;
  supportsPrintLayout: boolean;
  supportsMobileReflow: boolean;
  viewModes: ViewMode[];
}

export async function getEngineInfo(): Promise<EngineInfo> {
  const raw = await NativeEngine.getEngineInfoJson();
  return JSON.parse(raw) as EngineInfo;
}

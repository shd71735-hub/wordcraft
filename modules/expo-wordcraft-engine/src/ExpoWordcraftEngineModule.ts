import { requireNativeModule } from 'expo-modules-core';

export interface NativeWordcraftEngineModule {
  getEngineInfoJson(): Promise<string>;
}

export default requireNativeModule<NativeWordcraftEngineModule>('ExpoWordcraftEngine');

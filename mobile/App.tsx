import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import './src/i18n';
import { RootNavigator } from './src/navigation/RootNavigator';
import { syncService } from './src/services/syncService';
import { useAppStore } from './src/store/useAppStore';
import { useClinicalStore } from './src/store/useClinicalStore';

export default function App() {
  const setIsOffline = useAppStore((s) => s.setIsOffline);
  const hydrateFromDb = useClinicalStore((s) => s.hydrateFromDb);

  useEffect(() => {
    const unsubscribe = syncService.subscribeToNetworkChanges(
      (offline) => setIsOffline(offline),
      () => {
        void syncService.syncOutboxWithFirestore().then(() => hydrateFromDb());
      },
    );
    return unsubscribe;
  }, [setIsOffline, hydrateFromDb]);

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

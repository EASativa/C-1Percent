import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { destino } from '../lib/routes';
import { useAppStore } from '../store/useAppStore';
import { colors } from '../theme';

// Mantiene el splash visible hasta tener fuentes y sesión resueltas
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const initialized = useAppStore((s) => s.initialized);
  const session = useAppStore((s) => s.session);
  const profile = useAppStore((s) => s.profile);
  const profileLoaded = useAppStore((s) => s.profileLoaded);
  const init = useAppStore((s) => s.init);

  // Hidratación: restaura la sesión guardada y se suscribe a cambios de auth
  useEffect(() => init(), [init]);

  const listo = fontsLoaded && initialized;
  const dest = destino(session, profile, profileLoaded);

  useEffect(() => {
    if (listo) void SplashScreen.hideAsync();
  }, [listo]);

  // Guardia de rutas: tras login, logout u onboarding completado, mueve al usuario a su zona
  useEffect(() => {
    if (!listo || !dest) return;
    const grupo = segments[0] as string | undefined;
    if (grupo !== dest.grupo) router.replace(dest.ruta);
  }, [listo, dest, segments, router]);

  if (!listo) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'fade',
        }}
      />
    </GestureHandlerRootView>
  );
}

import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { destino } from '../lib/routes';
import { useAppStore } from '../store/useAppStore';
import { colors } from '../theme';

// Punto de entrada: redirige a login, onboarding o semana según el estado
export default function Index() {
  const session = useAppStore((s) => s.session);
  const profile = useAppStore((s) => s.profile);
  const profileLoaded = useAppStore((s) => s.profileLoaded);
  const dest = destino(session, profile, profileLoaded);

  if (!dest) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }
  return <Redirect href={dest.ruta} />;
}

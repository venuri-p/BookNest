import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '../../../theme';
import { useConnectivity } from '../useConnectivity';

export default function OfflineBanner() {
  const { isOffline } = useConnectivity();
  const { theme } = useAppTheme();

  if (!isOffline) return null;

  return (
    <View
      style={[styles.container, { backgroundColor: theme.warningBg }]}
      accessibilityLiveRegion="polite"
    >
      <Feather name="wifi-off" size={16} color={theme.warningText} />

      <Text style={[styles.text, { color: theme.warningText }]}>
        You&apos;re offline. Showing saved books and reading progress.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },

  text: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
});

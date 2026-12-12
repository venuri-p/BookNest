import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { Feather } from '@expo/vector-icons';

import { useConnectivity } from '../useConnectivity';

export default function OfflineBanner() {
  const { isOffline } = useConnectivity();

  if (!isOffline) return null;

  return (
    <View
      style={styles.container}
      accessibilityLiveRegion="polite"
    >
      <Feather
        name="wifi-off"
        size={18}
        color="#92400e"
      />

      <Text style={styles.text}>
        You're offline. Showing saved data.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
    backgroundColor: '#fef3c7',
  },

  text: {
    color: '#92400e',
    fontSize: 13,
    flex: 1,
  },
});
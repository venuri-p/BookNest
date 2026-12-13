import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../theme';

/**
 * Subtle topographic contour-line backdrop inspired by the reference design.
 */
export function TopographicBackground() {
  const { theme } = useAppTheme();

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.ringLargeTop, { borderColor: theme.contourLine }]} />
      <View style={[styles.ringMidTop, { borderColor: theme.contourLine }]} />
      <View style={[styles.ringInnerTop, { borderColor: theme.contourLine }]} />
      <View style={[styles.ringLargeBottom, { borderColor: theme.contourLine }]} />
      <View style={[styles.ringMidBottom, { borderColor: theme.contourLine }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  ringLargeTop: {
    position: 'absolute',
    top: -120,
    right: -140,
    width: 420,
    height: 420,
    borderRadius: 210,
    borderWidth: 1.2,
    transform: [{ scaleX: 1.25 }, { rotate: '14deg' }],
  },
  ringMidTop: {
    position: 'absolute',
    top: -80,
    right: -100,
    width: 330,
    height: 330,
    borderRadius: 165,
    borderWidth: 1.2,
    transform: [{ scaleX: 1.2 }, { rotate: '14deg' }],
  },
  ringInnerTop: {
    position: 'absolute',
    top: -35,
    right: -55,
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1.2,
    transform: [{ scaleX: 1.15 }, { rotate: '14deg' }],
  },
  ringLargeBottom: {
    position: 'absolute',
    bottom: -140,
    left: -130,
    width: 400,
    height: 400,
    borderRadius: 200,
    borderWidth: 1.2,
    transform: [{ scaleY: 1.2 }, { rotate: '-18deg' }],
  },
  ringMidBottom: {
    position: 'absolute',
    bottom: -90,
    left: -85,
    width: 290,
    height: 290,
    borderRadius: 145,
    borderWidth: 1.2,
    transform: [{ scaleY: 1.15 }, { rotate: '-18deg' }],
  },
});

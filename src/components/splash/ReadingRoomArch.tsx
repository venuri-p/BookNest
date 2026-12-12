import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, type SplashColorTheme } from '../../theme';

type ReadingRoomArchProps = {
  width: number;
  theme: SplashColorTheme;
  isLightMode: boolean;
};

/**
 * Arched "THE READING ROOM" centerpiece card with open-book and sparkle accents.
 */
export function ReadingRoomArch({ width, theme, isLightMode }: ReadingRoomArchProps) {
  const height = Math.round(width * 1.18);
  const outerRadius = Math.round(width / 2);
  const innerInset = Math.max(10, Math.round(width * 0.055));
  const innerWidth = width - innerInset * 2;
  const innerRadius = Math.round(innerWidth / 2);
  const glowSize = Math.round(width * 0.54);
  const bookIconSize = Math.round(width * 0.34);

  return (
    <View
      style={[
        styles.outerArch,
        {
          width,
          height,
          borderTopLeftRadius: outerRadius,
          borderTopRightRadius: outerRadius,
          backgroundColor: theme.archBackground,
          borderColor: theme.archBorder,
        },
        isLightMode && styles.lightShadow,
      ]}
    >
      <View
        style={[
          styles.innerArch,
          {
            top: innerInset,
            bottom: innerInset,
            left: innerInset,
            right: innerInset,
            borderTopLeftRadius: innerRadius,
            borderTopRightRadius: innerRadius,
            borderColor: theme.archInnerBorder,
          },
        ]}
      >
        <Text style={[styles.headerText, { color: theme.archAccent }]}>THE READING ROOM</Text>

        <View style={styles.illustrationArea}>
          <View
            style={[
              styles.glowBackdrop,
              {
                width: glowSize,
                height: glowSize,
                borderRadius: glowSize / 2,
                backgroundColor: theme.archGlow,
              },
            ]}
          />

          <View style={styles.sparklesRow}>
            <Text style={[styles.smallSparkle, { color: theme.archAccent }]}>+</Text>
            <Text style={[styles.mainSparkle, { color: theme.archAccent }]}>✦</Text>
            <Text style={[styles.smallSparkle, { color: theme.archAccent }]}>+</Text>
          </View>

          <Feather name="book-open" size={bookIconSize} color={theme.archAccent} />
        </View>

        <View style={[styles.bottomDash, { backgroundColor: theme.archDivider }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerArch: {
    borderWidth: 1.5,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    position: 'relative',
  },
  lightShadow: {
    shadowColor: '#18221C',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 8,
  },
  innerArch: {
    position: 'absolute',
    borderWidth: 1,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
  headerText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2.8,
    textAlign: 'center',
  },
  illustrationArea: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowBackdrop: {
    position: 'absolute',
  },
  sparklesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginBottom: spacing.xs,
  },
  smallSparkle: {
    fontSize: 15,
    fontWeight: '500',
    opacity: 0.9,
  },
  mainSparkle: {
    fontSize: 20,
    lineHeight: 22,
  },
  bottomDash: {
    width: 28,
    height: 2,
    borderRadius: 1,
  },
});

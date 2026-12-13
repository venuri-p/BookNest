import Feather from '@expo/vector-icons/Feather';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getBookRating, StarRating } from '../../../components/ui/StarRating';
import { spacing, typography, useAppTheme } from '../../../theme';
import type { Book } from '../books.types';

type BookCardProps = {
  book: Book;
  isFavourite: boolean;
  isDownloaded?: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
};

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

export function getCoverUrl(coverId?: number, size: 'M' | 'L' = 'M'): string | null {
  if (!coverId || coverId <= 0) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}

export function BookCard({
  book,
  isFavourite,
  isDownloaded = false,
  onPress,
  onToggleFavourite,
}: BookCardProps) {
  const { theme } = useAppTheme();
  const coverUri = getCoverUrl(book.coverId, 'M');
  const authors = book.authors.length > 0 ? book.authors.join(', ') : 'Unknown author';

  return (
    <Pressable
      testID={`book-card-${book.id}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
        pressed && styles.pressed,
      ]}
    >
      {coverUri ? (
        <Image source={{ uri: coverUri }} style={styles.cover} resizeMode="cover" />
      ) : (
        <View style={[styles.coverPlaceholder, { backgroundColor: theme.headerBg }]}>
          <Feather name="book-open" size={22} color={theme.headerText} />
        </View>
      )}

      <View style={styles.content}>
        <Text numberOfLines={2} style={[styles.title, { color: theme.text }]}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={[styles.author, { color: theme.textSecondary }]}>
          {authors}
        </Text>
        <View style={styles.metaRow}>
          <StarRating rating={getBookRating(book)} compact />
          {isDownloaded ? (
            <View style={[styles.offlinePill, { backgroundColor: theme.surfaceWarm }]}>
              <Feather name="check-circle" size={11} color={theme.primary} />
              <Text style={[styles.offlineText, { color: theme.primary }]}>Offline</Text>
            </View>
          ) : null}
        </View>
      </View>

      <Pressable
        testID={`book-card-fav-${book.id}`}
        accessibilityRole="button"
        accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
        onPress={onToggleFavourite}
        hitSlop={8}
        style={[
          styles.favButton,
          {
            backgroundColor: isFavourite ? theme.accent : theme.surfaceMuted,
            borderColor: isFavourite ? theme.accent : theme.border,
          },
        ]}
      >
        <Feather name="bookmark" size={17} color={isFavourite ? theme.accentText : theme.text} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
  cover: {
    width: 58,
    height: 84,
    borderRadius: 10,
    backgroundColor: '#E5E0D5',
  },
  coverPlaceholder: {
    width: 58,
    height: 84,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  title: {
    fontFamily: SERIF_FONT,
    fontSize: typography.subtitle - 1,
    fontWeight: '700',
    lineHeight: 22,
  },
  author: {
    marginTop: spacing.xs,
    fontSize: typography.caption - 1,
    fontWeight: '500',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    gap: spacing.xs,
  },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  offlineText: {
    fontSize: 10,
    fontWeight: '700',
  },
  favButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import Feather from '@expo/vector-icons/Feather';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { authColors, spacing, typography } from '../../../theme';
import type { Book } from '../books.types';

type BookCardProps = {
  book: Book;
  isFavourite: boolean;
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

export function BookCard({ book, isFavourite, onPress, onToggleFavourite }: BookCardProps) {
  const theme = authColors.light;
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
          backgroundColor: theme.cardBg,
          borderColor: theme.cardBorder,
        },
        pressed && styles.pressed,
      ]}
    >
      {coverUri ? (
        <Image source={{ uri: coverUri }} style={styles.cover} resizeMode="cover" />
      ) : (
        <View style={[styles.coverPlaceholder, { backgroundColor: theme.bannerBg }]}>
          <Feather name="book-open" size={22} color={theme.bannerAccent} />
        </View>
      )}

      <View style={styles.content}>
        <Text numberOfLines={2} style={[styles.title, { color: theme.heading }]}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={[styles.author, { color: theme.subtitle }]}>
          {authors}
        </Text>
        {book.firstPublishYear ? (
          <Text style={[styles.year, { color: theme.footnote }]}>
            First published {book.firstPublishYear}
          </Text>
        ) : null}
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
            backgroundColor: isFavourite ? theme.primaryButtonBg : theme.iconButtonBg,
            borderColor: isFavourite ? theme.primaryButtonBg : theme.iconButtonBorder,
          },
        ]}
      >
        <Feather
          name="bookmark"
          size={17}
          color={isFavourite ? theme.primaryButtonText : theme.heading}
        />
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
  year: {
    marginTop: spacing.xs,
    fontSize: typography.small,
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

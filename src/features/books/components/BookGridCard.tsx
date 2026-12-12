import Feather from '@expo/vector-icons/Feather';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getBookRating, StarRating } from '../../../components/ui/StarRating';
import { spacing, typography, useAppTheme } from '../../../theme';
import type { Book } from '../books.types';
import { getCoverUrl } from './BookCard';

type BookGridCardProps = {
  book: Book;
  genreLabel: string;
  backdropColor?: string;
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

export function BookGridCard({
  book,
  genreLabel,
  backdropColor,
  isFavourite,
  isDownloaded = false,
  onPress,
  onToggleFavourite,
}: BookGridCardProps) {
  const { theme } = useAppTheme();
  const coverUri = getCoverUrl(book.coverId, 'M');
  const author = book.authors[0] ?? 'Unknown author';

  return (
    <Pressable
      testID={`book-grid-card-${book.id}`}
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
      <View style={[styles.coverStage, { backgroundColor: backdropColor ?? theme.surfaceMuted }]}>
        {coverUri ? (
          <Image source={{ uri: coverUri }} style={styles.coverImage} resizeMode="cover" />
        ) : (
          <View style={[styles.coverPlaceholder, { backgroundColor: theme.headerBg }]}>
            <Feather name="book-open" size={26} color={theme.headerText} />
          </View>
        )}

        {isDownloaded ? (
          <View style={[styles.offlineBadge, { backgroundColor: theme.surface }]}>
            <Feather name="check-circle" size={12} color={theme.primary} />
          </View>
        ) : null}

        <Pressable
          testID={`book-grid-fav-${book.id}`}
          accessibilityRole="button"
          accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
          onPress={onToggleFavourite}
          hitSlop={8}
          style={[
            styles.bookmarkBadge,
            {
              backgroundColor: isFavourite ? theme.accent : theme.surface,
              borderColor: isFavourite ? theme.accent : theme.border,
            },
          ]}
        >
          <Feather name="bookmark" size={15} color={isFavourite ? theme.accentText : theme.text} />
        </Pressable>
      </View>

      <View style={styles.body}>
        <Text numberOfLines={1} style={[styles.genreLabel, { color: theme.accent }]}>
          {genreLabel.toUpperCase()}
        </Text>
        <Text numberOfLines={2} style={[styles.title, { color: theme.text }]}>
          {book.title}
        </Text>
        <Text numberOfLines={1} style={[styles.author, { color: theme.textSecondary }]}>
          {author}
        </Text>
        <StarRating rating={getBookRating(book)} compact />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  pressed: {
    opacity: 0.86,
  },
  coverStage: {
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    position: 'relative',
  },
  coverImage: {
    width: 96,
    height: 140,
    borderRadius: 6,
  },
  coverPlaceholder: {
    width: 96,
    height: 140,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookmarkBadge: {
    position: 'absolute',
    top: spacing.sm + 2,
    right: spacing.sm + 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineBadge: {
    position: 'absolute',
    top: spacing.sm + 2,
    left: spacing.sm + 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: spacing.md,
  },
  genreLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: SERIF_FONT,
    fontSize: typography.subtitle - 1,
    lineHeight: 22,
    fontWeight: '700',
  },
  author: {
    marginTop: spacing.xs,
    fontSize: typography.small + 1,
  },
});

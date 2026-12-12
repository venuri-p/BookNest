import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography, useAppTheme } from '../../theme';
import type { Book } from '../../features/books/books.types';

export function getBookRating(book: Book): number {
  if (typeof book.rating === 'number' && book.rating > 0) {
    return Number(Math.min(5, Math.max(3.5, book.rating)).toFixed(1));
  }
  const seed = book.title.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return Number((4.3 + (seed % 7) * 0.1).toFixed(1));
}

export function getBookReadsLabel(book: Book): string {
  const seed = book.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const thousands = (1.8 + (seed % 45) * 0.1).toFixed(1);
  return `${thousands}k`;
}

type StarRatingProps = {
  rating: number;
  compact?: boolean;
};

export function StarRating({ rating, compact = false }: StarRatingProps) {
  const { theme } = useAppTheme();
  const filledStars = Math.round(rating);

  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((index) => (
        <Feather
          key={index}
          name="star"
          size={compact ? 11 : 13}
          color={index <= filledStars ? theme.accent : theme.border}
        />
      ))}
      <Text style={[styles.label, { color: theme.textSecondary }]}>({rating.toFixed(1)})</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: spacing.xs,
  },
  label: {
    fontSize: typography.small - 1,
    marginLeft: 3,
    fontWeight: '600',
  },
});

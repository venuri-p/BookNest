import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGetBooksQuery } from '../../../api/booksApi';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton } from '../../../components/ui/AppButton';
import { getBookRating, StarRating } from '../../../components/ui/StarRating';
import { TopographicBackground } from '../../../components/ui/TopographicBackground';
import { spacing, typography, useAppTheme } from '../../../theme';
import { toggleFavourite } from '../../favourites/favouriteSlice';
import OfflineBanner from '../../offline/components/OfflineBanner';
import { useConnectivity } from '../../offline/useConnectivity';
import type { Book } from '../books.types';
import { cacheQueryBooks, setBooks, startOrAdvanceReading } from '../booksSlice';
import { getCoverUrl } from '../components/BookCard';
import { BookGridCard } from '../components/BookGridCard';

type GenreFilter = {
  id: string;
  label: string;
  query: string;
  icon: 'compass' | 'star' | 'heart' | 'search' | 'book' | 'zap' | 'feather';
};

const GENRE_FILTERS: GenreFilter[] = [
  { id: 'all', label: 'All books', query: 'subject:fiction', icon: 'compass' },
  { id: 'fantasy', label: 'Fantasy', query: 'subject:fantasy', icon: 'star' },
  { id: 'romance', label: 'Romance', query: 'subject:romance', icon: 'heart' },
  { id: 'mystery', label: 'Mystery', query: 'subject:mystery', icon: 'search' },
  { id: 'fiction', label: 'Fiction', query: 'subject:fiction', icon: 'book' },
  { id: 'scifi', label: 'Sci-Fi', query: 'subject:science_fiction', icon: 'zap' },
  { id: 'memoir', label: 'Memoir', query: 'subject:biography', icon: 'feather' },
];

type HomeScreenProps = {
  onSelectBook: (bookId: string) => void;
};

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

export function HomeScreen({ onSelectBook }: HomeScreenProps) {
  const dispatch = useAppDispatch();
  const { theme, isDark } = useAppTheme();

  const user = useAppSelector((state) => state.auth.user);
  const cachedBooks = useAppSelector((state) => state.books.items);
  const cachedQueries = useAppSelector((state) => state.books.queries);
  const readingProgress = useAppSelector((state) => state.books.readingProgress);
  const downloadedIds = useAppSelector((state) => state.books.downloadedIds);
  const favouriteItems = useAppSelector((state) => state.favourites.items);
  const { isOffline } = useConnectivity();

  const [selectedGenre, setSelectedGenre] = useState<GenreFilter>(GENRE_FILTERS[0]);

  const activeQuery = selectedGenre.id === 'all' ? undefined : selectedGenre.query;
  const cacheKey = `genre:${selectedGenre.id}`;

  const { data, isLoading, isFetching, isError, refetch } = useGetBooksQuery(activeQuery, {
    skip: isOffline,
  });

  useEffect(() => {
    if (!data || data.length === 0) return;

    if (selectedGenre.id === 'all') {
      dispatch(setBooks(data));
    }
    dispatch(cacheQueryBooks({ queryKey: cacheKey, books: data }));
  }, [cacheKey, data, dispatch, selectedGenre.id]);

  const books = useMemo<Book[]>(() => {
    if (!isOffline && data) {
      return data;
    }

    const exactCached = cachedQueries?.[cacheKey];
    if (exactCached && exactCached.length > 0) {
      return exactCached;
    }

    return cachedBooks;
  }, [cacheKey, cachedBooks, cachedQueries, data, isOffline]);

  const favouriteIds = useMemo(
    () => new Set(favouriteItems.map((item) => item.id)),
    [favouriteItems],
  );
  const downloadedSet = useMemo(() => new Set(downloadedIds ?? []), [downloadedIds]);

  const activeReadingEntry = useMemo(() => {
    const entries = Object.values(readingProgress ?? {}).filter((e) => e.status === 'reading');
    entries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return entries[0];
  }, [readingProgress]);

  const continueBook = activeReadingEntry?.book ?? books[0];
  const continueCurrentPage = activeReadingEntry?.currentPage ?? 0;
  const continueTotalPages = activeReadingEntry?.totalPages ?? continueBook?.pageCount ?? 320;
  const continueRatio = Math.min(1, continueCurrentPage / Math.max(1, continueTotalPages));
  const continueCoverUri = continueBook ? getCoverUrl(continueBook.coverId, 'M') : null;

  const recommendedBooks = books.slice(0, 8);
  const shelfBooks = books.slice(1);
  const readerName = user?.firstName || 'Reader';

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar style="light" />
      <TopographicBackground />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              if (!isOffline) void refetch();
            }}
            tintColor={theme.accent}
          />
        }
      >
        {/* Deep Forest-Green Header */}
        <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
          <View style={styles.brandRow}>
            <View style={styles.brandLeft}>
              <View style={[styles.brandBadge, { backgroundColor: theme.accent }]}>
                <Feather name="book-open" size={16} color={theme.accentText} />
              </View>
              <View>
                <Text style={[styles.brandTitle, { color: theme.headerText }]}>Chapterly</Text>
                <Text style={[styles.brandSubtitle, { color: theme.headerSubtext }]}>
                  Discover. Save. Read.
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.syncPill,
                {
                  backgroundColor: isOffline
                    ? 'rgba(237, 132, 29, 0.24)'
                    : 'rgba(255, 255, 255, 0.14)',
                },
              ]}
            >
              <Feather
                name={isOffline ? 'wifi-off' : 'check-circle'}
                size={12}
                color={theme.headerText}
              />
              <Text style={[styles.syncText, { color: theme.headerText }]}>
                {isOffline ? 'Offline' : 'Synced'}
              </Text>
            </View>
          </View>

          <Text style={[styles.greeting, { color: theme.headerText }]}>Hello, {readerName}!</Text>
          <Text style={[styles.greetingSubtitle, { color: theme.headerSubtext }]}>
            Which book suits your current mood?
          </Text>
        </View>

        <OfflineBanner />

        {/* Overlapping Continue Reading Card */}
        {continueBook ? (
          <View
            testID="continue-reading-card"
            style={[
              styles.continueCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={[styles.reminderStrip, { backgroundColor: theme.surfaceWarm }]}>
              <Text style={[styles.reminderText, { color: theme.textSecondary }]}>
                {activeReadingEntry
                  ? `Remember, ${readerName}. You have an unfinished book waiting.`
                  : 'Featured from Open Library — ready when you are.'}
              </Text>
            </View>

            <View style={styles.continueBody}>
              {continueCoverUri ? (
                <Image
                  source={{ uri: continueCoverUri }}
                  style={styles.continueCover}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.continueCoverFallback, { backgroundColor: theme.headerBg }]}>
                  <Feather name="book-open" size={24} color={theme.headerText} />
                </View>
              )}

              <View style={styles.continueInfo}>
                <Text numberOfLines={2} style={[styles.continueTitle, { color: theme.text }]}>
                  {continueBook.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.continueMeta, { color: theme.textSecondary }]}
                >
                  {activeReadingEntry
                    ? `Page ${continueCurrentPage} of ${continueTotalPages}`
                    : (continueBook.authors[0] ?? 'Open Library')}
                </Text>

                <View style={[styles.progressTrack, { backgroundColor: theme.surfaceMuted }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: theme.accent,
                        width: `${Math.max(8, Math.round(continueRatio * 100))}%`,
                      },
                    ]}
                  />
                </View>

                <AppButton
                  testID="continue-reading-button"
                  title={activeReadingEntry ? 'Continue Reading' : 'Start Reading'}
                  onPress={() => {
                    dispatch(startOrAdvanceReading({ book: continueBook }));
                    onSelectBook(continueBook.id);
                  }}
                  style={[styles.continueButton, { backgroundColor: theme.accent }]}
                  textStyle={[styles.continueButtonText, { color: theme.accentText }]}
                />
              </View>
            </View>
          </View>
        ) : null}

        {/* Genre Selection Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genreRow}
        >
          {GENRE_FILTERS.map((genre) => {
            const isSelected = genre.id === selectedGenre.id;
            return (
              <Pressable
                key={genre.id}
                testID={`genre-pill-${genre.id}`}
                accessibilityRole="button"
                onPress={() => setSelectedGenre(genre)}
                style={[
                  styles.genreChip,
                  {
                    backgroundColor: isSelected ? theme.accent : theme.surface,
                    borderColor: isSelected ? theme.accent : theme.border,
                  },
                ]}
              >
                <Feather
                  name={genre.icon}
                  size={14}
                  color={isSelected ? theme.accentText : theme.accent}
                />
                <Text
                  style={[
                    styles.genreChipText,
                    { color: isSelected ? theme.accentText : theme.text },
                  ]}
                >
                  {genre.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Loading / Error States */}
        {isLoading && books.length === 0 ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="large" color={theme.accent} />
            <Text style={[styles.stateText, { color: theme.textSecondary }]}>
              Loading shelves from Open Library...
            </Text>
          </View>
        ) : null}

        {isError && books.length === 0 ? (
          <View
            style={[
              styles.stateCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.stateTitle, { color: theme.text }]}>Could not load books</Text>
            <Text style={[styles.stateText, { color: theme.textSecondary }]}>
              Check your connection and try refreshing.
            </Text>
            <AppButton
              title="Try again"
              onPress={() => void refetch()}
              style={[styles.retryBtn, { backgroundColor: theme.accent }]}
              textStyle={{ color: theme.accentText }}
            />
          </View>
        ) : null}

        {/* Recommended Horizontal Cards */}
        {recommendedBooks.length > 0 ? (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Recommended for you</Text>
              <Pressable
                testID="shelves-refresh-button"
                accessibilityRole="button"
                accessibilityLabel="Refresh recommendations"
                onPress={() => {
                  if (!isOffline) void refetch();
                }}
                style={[
                  styles.refreshBtn,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <Feather name="refresh-cw" size={15} color={theme.primary} />
              </Pressable>
            </View>

            <FlatList
              horizontal
              data={recommendedBooks}
              keyExtractor={(item) => `rec-${item.id}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item }) => {
                const coverUri = getCoverUrl(item.coverId, 'M');
                const isFav = favouriteIds.has(item.id);
                const isDownloaded = downloadedSet.has(item.id);

                return (
                  <Pressable
                    testID={`recommended-card-${item.id}`}
                    accessibilityRole="button"
                    onPress={() => onSelectBook(item.id)}
                    style={({ pressed }) => [
                      styles.recCard,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.recCoverWrap}>
                      {coverUri ? (
                        <Image
                          source={{ uri: coverUri }}
                          style={styles.recCover}
                          resizeMode="cover"
                        />
                      ) : (
                        <View
                          style={[styles.recCoverFallback, { backgroundColor: theme.headerBg }]}
                        >
                          <Feather name="book-open" size={28} color={theme.headerText} />
                        </View>
                      )}

                      {isDownloaded ? (
                        <View style={[styles.recOfflineBadge, { backgroundColor: theme.surface }]}>
                          <Feather name="check-circle" size={11} color={theme.primary} />
                        </View>
                      ) : null}

                      <Pressable
                        accessibilityRole="button"
                        onPress={() => dispatch(toggleFavourite(item))}
                        hitSlop={6}
                        style={[
                          styles.recFavBadge,
                          {
                            backgroundColor: isFav ? theme.accent : theme.surface,
                            borderColor: isFav ? theme.accent : theme.border,
                          },
                        ]}
                      >
                        <Feather
                          name="bookmark"
                          size={13}
                          color={isFav ? theme.accentText : theme.text}
                        />
                      </Pressable>
                    </View>

                    <Text numberOfLines={2} style={[styles.recTitle, { color: theme.text }]}>
                      {item.title}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[styles.recAuthor, { color: theme.textSecondary }]}
                    >
                      {item.authors[0] ?? 'Unknown author'}
                    </Text>
                    <StarRating rating={getBookRating(item)} compact />
                  </Pressable>
                );
              }}
            />
          </View>
        ) : null}

        {/* Browse Shelves 2-Column Grid */}
        {shelfBooks.length > 0 ? (
          <View style={styles.gridSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>More from the shelves</Text>
            <Text style={[styles.gridSubtitle, { color: theme.textSecondary }]}>
              Handpicked stories from Open Library.
            </Text>

            <View style={styles.gridWrap}>
              {shelfBooks.map((item) => (
                <View key={item.id} style={styles.gridItem}>
                  <BookGridCard
                    book={item}
                    genreLabel={selectedGenre.id === 'all' ? 'Fiction' : selectedGenre.label}
                    backdropColor={isDark ? theme.surfaceMuted : '#EFE9DD'}
                    isFavourite={favouriteIds.has(item.id)}
                    isDownloaded={downloadedSet.has(item.id)}
                    onPress={() => onSelectBook(item.id)}
                    onToggleFavourite={() => dispatch(toggleFavourite(item))}
                  />
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 56,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md + 2,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  brandBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
  },
  brandSubtitle: {
    fontSize: 11,
  },
  syncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  syncText: {
    fontSize: 11,
    fontWeight: '600',
  },
  greeting: {
    fontFamily: SERIF_FONT,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
  },
  greetingSubtitle: {
    marginTop: 4,
    fontSize: typography.caption,
  },
  continueCard: {
    marginHorizontal: spacing.lg,
    marginTop: -36,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#171F1B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  reminderStrip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  reminderText: {
    fontSize: typography.small,
    fontWeight: '500',
    textAlign: 'center',
  },
  continueBody: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.md,
    alignItems: 'center',
  },
  continueCover: {
    width: 74,
    height: 108,
    borderRadius: 10,
  },
  continueCoverFallback: {
    width: 74,
    height: 108,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueInfo: {
    flex: 1,
  },
  continueTitle: {
    fontFamily: SERIF_FONT,
    fontSize: typography.subtitle - 1,
    fontWeight: '700',
    lineHeight: 22,
  },
  continueMeta: {
    marginTop: 2,
    fontSize: typography.small,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: spacing.sm,
    marginBottom: spacing.sm + 2,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  continueButton: {
    minHeight: 38,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
  },
  continueButtonText: {
    fontSize: typography.caption - 1,
    fontWeight: '700',
  },
  genreRow: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  genreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 1,
    borderRadius: 12,
    borderWidth: 1,
  },
  genreChipText: {
    fontSize: typography.caption - 1,
    fontWeight: '600',
  },
  stateBox: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  stateCard: {
    marginHorizontal: spacing.lg,
    borderRadius: 18,
    borderWidth: 1,
    padding: spacing.lg,
    alignItems: 'center',
  },
  stateTitle: {
    fontFamily: SERIF_FONT,
    fontSize: typography.title,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  stateText: {
    fontSize: typography.caption,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: spacing.md,
    minHeight: 42,
  },
  sectionBlock: {
    marginTop: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 22,
    fontWeight: '700',
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  recCard: {
    width: 148,
    borderRadius: 16,
    borderWidth: 1,
    padding: spacing.sm + 2,
  },
  pressed: {
    opacity: 0.85,
  },
  recCoverWrap: {
    position: 'relative',
    marginBottom: spacing.sm,
  },
  recCover: {
    width: '100%',
    height: 176,
    borderRadius: 10,
  },
  recCoverFallback: {
    width: '100%',
    height: 176,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recOfflineBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recFavBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recTitle: {
    fontFamily: SERIF_FONT,
    fontSize: typography.caption,
    fontWeight: '700',
    lineHeight: 19,
  },
  recAuthor: {
    marginTop: 2,
    fontSize: typography.small,
  },
  gridSection: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  gridSubtitle: {
    marginTop: 2,
    marginBottom: spacing.md,
    fontSize: typography.caption,
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
  },
});

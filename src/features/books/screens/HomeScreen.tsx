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
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGetBooksQuery } from '../../../api/booksApi';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton } from '../../../components/ui/AppButton';
import { authColors, spacing, typography } from '../../../theme';
import { toggleFavourite } from '../../favourites/favouriteSlice';
import OfflineBanner from '../../offline/components/OfflineBanner';
import { useConnectivity } from '../../offline/useConnectivity';
import type { Book } from '../books.types';
import { cacheQueryBooks, setBooks } from '../booksSlice';
import { getCoverUrl } from '../components/BookCard';
import { BookGridCard } from '../components/BookGridCard';

type GenreFilter = {
  id: string;
  label: string;
  query: string;
};

const GENRE_FILTERS: GenreFilter[] = [
  { id: 'all', label: 'All books', query: 'subject:fiction' },
  { id: 'fiction', label: 'Fiction', query: 'subject:fiction' },
  { id: 'fantasy', label: 'Fantasy', query: 'subject:fantasy' },
  { id: 'mystery', label: 'Mystery', query: 'subject:mystery' },
  { id: 'memoir', label: 'Memoir', query: 'subject:biography' },
  { id: 'romance', label: 'Romance', query: 'subject:romance' },
  { id: 'scifi', label: 'Sci-Fi', query: 'subject:science_fiction' },
];

const CARD_BACKDROPS = ['#EAECE8', '#EDE3DF', '#EDEAE1', '#E6EAEB'];

type HomeScreenProps = {
  onSelectBook: (bookId: string) => void;
};

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

function getGreetingPrefix(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function HomeScreen({ onSelectBook }: HomeScreenProps) {
  const dispatch = useAppDispatch();
  const theme = authColors.light;

  const user = useAppSelector((state) => state.auth.user);
  const cachedBooks = useAppSelector((state) => state.books.items);
  const cachedQueries = useAppSelector((state) => state.books.queries);
  const favouriteItems = useAppSelector((state) => state.favourites.items);
  const { isOffline } = useConnectivity();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<GenreFilter>(GENRE_FILTERS[0]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const activeQuery =
    debouncedQuery || (selectedGenre.id === 'all' ? undefined : selectedGenre.query);
  const cacheKey = debouncedQuery
    ? `search:${debouncedQuery.toLowerCase()}`
    : `genre:${selectedGenre.id}`;

  const { data, isLoading, isFetching, isError, refetch } = useGetBooksQuery(activeQuery, {
    skip: isOffline,
  });

  useEffect(() => {
    if (!data || data.length === 0) return;

    if (!debouncedQuery && selectedGenre.id === 'all') {
      dispatch(setBooks(data));
    }
    dispatch(cacheQueryBooks({ queryKey: cacheKey, books: data }));
  }, [cacheKey, data, debouncedQuery, dispatch, selectedGenre.id]);

  const books = useMemo<Book[]>(() => {
    if (!isOffline && data) {
      return data;
    }

    const exactCached = cachedQueries?.[cacheKey];
    if (exactCached && exactCached.length > 0) {
      return exactCached;
    }

    if (!debouncedQuery) {
      return cachedBooks;
    }

    const q = debouncedQuery.toLowerCase();
    return cachedBooks.filter(
      (book) =>
        book.title.toLowerCase().includes(q) ||
        book.authors.some((author) => author.toLowerCase().includes(q)),
    );
  }, [cacheKey, cachedBooks, cachedQueries, data, debouncedQuery, isOffline]);

  const favouriteIds = useMemo(
    () => new Set(favouriteItems.map((item) => item.id)),
    [favouriteItems],
  );

  const featuredBook = books[0];
  const remainingBooks = books.slice(1);
  const featuredCoverUri = featuredBook ? getCoverUrl(featuredBook.coverId, 'L') : null;

  const readerName = user?.firstName?.toLowerCase() || 'reader';
  const avatarInitial = (user?.firstName?.[0] || user?.username?.[0] || 'R').toUpperCase();

  function renderHeader() {
    return (
      <View style={styles.headerSection}>
        <View style={styles.eyebrowRow}>
          <View style={[styles.eyebrowDash, { backgroundColor: theme.eyebrow }]} />
          <Text style={[styles.eyebrowText, { color: theme.eyebrow }]}>YOUR NEXT CHAPTER</Text>
        </View>

        <Text style={[styles.greeting, { color: theme.heading }]}>
          {`${getGreetingPrefix()},\n`}
          <Text style={styles.greetingItalic}>{readerName}.</Text>
        </Text>

        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          A quiet corner to find your next great read.
        </Text>

        {/* Search Input */}
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.inputBorder,
            },
          ]}
        >
          <Feather name="search" size={18} color={theme.placeholder} />
          <TextInput
            testID="discovery-search-input"
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder="Find your next favourite..."
            placeholderTextColor={theme.placeholder}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.searchInput, { color: theme.inputText }]}
          />
          {searchInput.length > 0 ? (
            <Pressable
              testID="discovery-search-clear"
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setSearchInput('')}
              hitSlop={8}
            >
              <Feather name="x" size={16} color={theme.mutedText} />
            </Pressable>
          ) : null}
        </View>

        {/* Loading State */}
        {isLoading && books.length === 0 ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="large" color={theme.primaryButtonBg} />
            <Text style={[styles.stateText, { color: theme.subtitle }]}>
              Browsing the Open Library shelves...
            </Text>
          </View>
        ) : null}

        {/* Error State (when no cached fallback) */}
        {isError && books.length === 0 ? (
          <View
            style={[
              styles.stateCard,
              { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
            ]}
          >
            <Text style={[styles.stateTitle, { color: theme.heading }]}>Could not load books</Text>
            <Text style={[styles.stateText, { color: theme.subtitle }]}>
              Check your connection and try refreshing.
            </Text>
            <AppButton
              testID="discovery-retry-button"
              title="Try again"
              onPress={() => void refetch()}
              style={[styles.retryButton, { backgroundColor: theme.primaryButtonBg }]}
              textStyle={{ color: theme.primaryButtonText }}
            />
          </View>
        ) : null}

        {/* Empty Search State */}
        {!isLoading && !isError && books.length === 0 ? (
          <View
            style={[
              styles.stateCard,
              { backgroundColor: theme.cardBg, borderColor: theme.cardBorder },
            ]}
          >
            <Text style={[styles.stateTitle, { color: theme.heading }]}>No books found</Text>
            <Text style={[styles.stateText, { color: theme.subtitle }]}>
              Try searching for another title, author, or subject.
            </Text>
          </View>
        ) : null}

        {/* Featured Read Card */}
        {featuredBook ? (
          <View
            testID="featured-book-card"
            style={[
              styles.featuredCard,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.cardBorder,
              },
            ]}
          >
            <View style={[styles.featuredCoverStage, { backgroundColor: theme.bannerBg }]}>
              {featuredCoverUri ? (
                <Image
                  source={{ uri: featuredCoverUri }}
                  style={styles.featuredCoverImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.featuredCoverFallback}>
                  <Feather name="book-open" size={44} color={theme.bannerAccent} />
                </View>
              )}
            </View>

            <View style={styles.featuredBody}>
              <View style={styles.featuredEyebrowRow}>
                <Feather name="book-open" size={14} color={theme.eyebrow} />
                <Text style={[styles.featuredEyebrow, { color: theme.eyebrow }]}>
                  FEATURED READ
                </Text>
              </View>

              <Text style={[styles.featuredTitle, { color: theme.heading }]}>
                {featuredBook.title}
              </Text>

              <Text style={[styles.featuredAuthor, { color: theme.heading }]}>
                {featuredBook.authors.length > 0
                  ? featuredBook.authors.join(', ')
                  : 'Unknown author'}
              </Text>

              <Text style={[styles.featuredBlurb, { color: theme.subtitle }]}>
                {featuredBook.firstPublishYear
                  ? `First published in ${featuredBook.firstPublishYear}. Explore full details and subjects from Open Library.`
                  : 'Explore full details and subjects from Open Library.'}
              </Text>

              <View style={styles.featuredActions}>
                <AppButton
                  testID="featured-explore-button"
                  title="Explore book"
                  onPress={() => onSelectBook(featuredBook.id)}
                  style={[styles.exploreButton, { backgroundColor: theme.primaryButtonBg }]}
                  textStyle={[styles.exploreButtonText, { color: theme.primaryButtonText }]}
                  rightIcon={
                    <Feather name="arrow-right" size={17} color={theme.primaryButtonText} />
                  }
                />

                <Pressable
                  testID="featured-bookmark-button"
                  accessibilityRole="button"
                  accessibilityLabel={
                    favouriteIds.has(featuredBook.id)
                      ? 'Remove featured book from favourites'
                      : 'Save featured book to favourites'
                  }
                  onPress={() => dispatch(toggleFavourite(featuredBook))}
                  style={[
                    styles.bookmarkButton,
                    {
                      backgroundColor: favouriteIds.has(featuredBook.id)
                        ? theme.primaryButtonBg
                        : theme.iconButtonBg,
                      borderColor: favouriteIds.has(featuredBook.id)
                        ? theme.primaryButtonBg
                        : theme.iconButtonBorder,
                    },
                  ]}
                >
                  <Feather
                    name="bookmark"
                    size={19}
                    color={
                      favouriteIds.has(featuredBook.id) ? theme.primaryButtonText : theme.heading
                    }
                  />
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {/* Browse by genre */}
        <Text style={[styles.shelfSectionTitle, { color: theme.heading }]}>Browse by genre</Text>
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
                  styles.genrePill,
                  {
                    backgroundColor: isSelected ? theme.primaryButtonBg : theme.cardBg,
                    borderColor: isSelected ? theme.primaryButtonBg : theme.cardBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.genrePillText,
                    { color: isSelected ? theme.primaryButtonText : theme.heading },
                  ]}
                >
                  {genre.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Recommended for you */}
        {remainingBooks.length > 0 ? (
          <View style={styles.recommendedHeader}>
            <View style={styles.recommendedTextGroup}>
              <Text style={[styles.shelfSectionTitle, { color: theme.heading }]}>
                Recommended for you
              </Text>
              <Text style={[styles.recommendedSubtitle, { color: theme.subtitle }]}>
                Handpicked stories worth making time for.
              </Text>
            </View>

            <Pressable
              testID="shelves-refresh-button"
              accessibilityRole="button"
              accessibilityLabel="Refresh recommendations"
              onPress={() => {
                if (!isOffline) void refetch();
              }}
              style={[
                styles.refreshButton,
                {
                  backgroundColor: theme.cardBg,
                  borderColor: theme.cardBorder,
                },
              ]}
            >
              <Feather name="refresh-cw" size={17} color={theme.heading} />
            </Pressable>
          </View>
        ) : null}
      </View>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar style="dark" />

      {/* Top Chapterly Header */}
      <View style={[styles.topBar, { borderBottomColor: theme.headerBorder }]}>
        <View style={styles.topBarLeft}>
          <View style={[styles.brandBadge, { backgroundColor: theme.brandBadgeBg }]}>
            <Feather name="book-open" size={18} color={theme.brandBadgeIcon} />
          </View>
          <View>
            <Text style={[styles.brandTitle, { color: theme.brandTitle }]}>Chapterly</Text>
            <Text style={[styles.brandSubtitle, { color: theme.brandSubtitle }]}>
              Discover. Save. Read.
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.avatarCircle,
            {
              backgroundColor: isOffline ? '#FEF3C7' : '#E7ECE6',
              borderColor: theme.cardBorder,
            },
          ]}
        >
          <Text style={[styles.avatarText, { color: theme.heading }]}>{avatarInitial}</Text>
        </View>
      </View>

      <OfflineBanner />

      <FlatList
        data={remainingBooks}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              if (!isOffline) void refetch();
            }}
            tintColor={theme.primaryButtonBg}
          />
        }
        renderItem={({ item, index }) => (
          <BookGridCard
            book={item}
            genreLabel={selectedGenre.id === 'all' ? 'Fiction' : selectedGenre.label}
            backdropColor={CARD_BACKDROPS[index % CARD_BACKDROPS.length]}
            isFavourite={favouriteIds.has(item.id)}
            onPress={() => onSelectBook(item.id)}
            onToggleFavourite={() => dispatch(toggleFavourite(item))}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: 1,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  brandTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 19,
    fontWeight: '700',
    lineHeight: 22,
  },
  brandSubtitle: {
    fontSize: 11,
    lineHeight: 14,
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: SERIF_FONT,
    fontSize: 16,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerSection: {
    paddingTop: spacing.lg,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  eyebrowDash: {
    width: 18,
    height: 1.5,
    marginRight: spacing.sm,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  greeting: {
    fontFamily: SERIF_FONT,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  greetingItalic: {
    fontStyle: 'italic',
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: typography.caption,
    lineHeight: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm + 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: spacing.sm,
  },
  stateBox: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  stateCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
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
    lineHeight: 20,
  },
  retryButton: {
    marginTop: spacing.md,
    minHeight: 44,
  },
  featuredCard: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.lg,
    shadowColor: '#18221C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  featuredCoverStage: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  featuredCoverImage: {
    width: 118,
    height: 172,
    borderRadius: 8,
  },
  featuredCoverFallback: {
    width: 118,
    height: 172,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(213, 176, 139, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredBody: {
    padding: spacing.lg,
  },
  featuredEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    marginBottom: spacing.xs + 2,
  },
  featuredEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  featuredTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
  },
  featuredAuthor: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    fontWeight: '700',
  },
  featuredBlurb: {
    marginTop: spacing.sm,
    fontSize: typography.caption,
    lineHeight: 20,
  },
  featuredActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    gap: spacing.sm + 4,
  },
  exploreButton: {
    flex: 1,
    minHeight: 50,
    borderRadius: 14,
  },
  exploreButtonText: {
    fontSize: typography.body - 1,
    fontWeight: '600',
  },
  bookmarkButton: {
    width: 50,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridRow: {
    gap: spacing.md,
  },
  shelfSectionTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '700',
  },
  genreRow: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  genrePill: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.sm + 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  genrePillText: {
    fontSize: typography.caption,
    fontWeight: '600',
  },
  recommendedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  recommendedTextGroup: {
    flex: 1,
  },
  recommendedSubtitle: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
  },
  refreshButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

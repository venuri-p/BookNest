import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGetBooksQuery } from '../../../api/booksApi';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { TopographicBackground } from '../../../components/ui/TopographicBackground';
import { spacing, typography, useAppTheme } from '../../../theme';
import { toggleFavourite } from '../../favourites/favouriteSlice';
import OfflineBanner from '../../offline/components/OfflineBanner';
import { useConnectivity } from '../../offline/useConnectivity';
import type { Book } from '../books.types';
import {
  addRecentSearch,
  cacheQueryBooks,
  clearRecentSearches,
  removeRecentSearch,
} from '../booksSlice';
import { BookCard, getCoverUrl } from '../components/BookCard';

type SearchScreenProps = {
  onSelectBook: (bookId: string) => void;
};

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

export function SearchScreen({ onSelectBook }: SearchScreenProps) {
  const dispatch = useAppDispatch();
  const { theme } = useAppTheme();
  const { isOffline } = useConnectivity();

  const cachedBooks = useAppSelector((state) => state.books.items);
  const cachedQueries = useAppSelector((state) => state.books.queries);
  const recentSearches = useAppSelector((state) => state.books.recentSearches ?? []);
  const downloadedIds = useAppSelector((state) => state.books.downloadedIds ?? []);
  const favouriteItems = useAppSelector((state) => state.favourites.items);

  const [queryInput, setQueryInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(queryInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [queryInput]);

  const cacheKey = debouncedQuery ? `search:${debouncedQuery.toLowerCase()}` : 'genre:all';

  const { data, isLoading } = useGetBooksQuery(debouncedQuery || undefined, {
    skip: isOffline || !debouncedQuery,
  });

  useEffect(() => {
    if (debouncedQuery && data && data.length > 0) {
      dispatch(cacheQueryBooks({ queryKey: cacheKey, books: data }));
    }
  }, [cacheKey, data, debouncedQuery, dispatch]);

  const searchResults = useMemo<Book[]>(() => {
    if (!debouncedQuery) return [];
    if (!isOffline && data) return data;

    const exactCached = cachedQueries?.[cacheKey];
    if (exactCached && exactCached.length > 0) return exactCached;

    const q = debouncedQuery.toLowerCase();
    return cachedBooks.filter(
      (b) =>
        b.title.toLowerCase().includes(q) || b.authors.some((a) => a.toLowerCase().includes(q)),
    );
  }, [cacheKey, cachedBooks, cachedQueries, data, debouncedQuery, isOffline]);

  const topBooks = useMemo(() => cachedBooks.slice(0, 6), [cachedBooks]);

  const topAuthors = useMemo(() => {
    const seen = new Set<string>();
    const authors: { name: string; olid?: string }[] = [];
    for (const book of cachedBooks) {
      const name = book.authors[0];
      if (!name || seen.has(name)) continue;
      seen.add(name);
      authors.push({ name, olid: book.authorKeys?.[0] });
      if (authors.length >= 6) break;
    }
    return authors;
  }, [cachedBooks]);

  const favouriteIds = useMemo(
    () => new Set(favouriteItems.map((item) => item.id)),
    [favouriteItems],
  );
  const downloadedSet = useMemo(() => new Set(downloadedIds), [downloadedIds]);

  function handleSubmitSearch(term = queryInput) {
    const trimmed = term.trim();
    if (!trimmed) return;
    setQueryInput(trimmed);
    setDebouncedQuery(trimmed);
    dispatch(addRecentSearch(trimmed));
  }

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar style="light" />
      <TopographicBackground />

      {/* Green Search Header */}
      <View style={[styles.searchHeader, { backgroundColor: theme.headerBg }]}>
        <View style={[styles.searchBox, { backgroundColor: theme.surface }]}>
          <Feather name="search" size={18} color={theme.textSecondary} />
          <TextInput
            testID="search-screen-input"
            value={queryInput}
            onChangeText={setQueryInput}
            onSubmitEditing={() => handleSubmitSearch()}
            placeholder="Search titles, topics, or authors"
            placeholderTextColor={theme.textSecondary}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {queryInput.length > 0 ? (
            <Pressable
              testID="search-clear-input"
              accessibilityRole="button"
              onPress={() => {
                setQueryInput('');
                setDebouncedQuery('');
              }}
              hitSlop={8}
            >
              <Feather name="x" size={16} color={theme.textSecondary} />
            </Pressable>
          ) : null}
        </View>

        {recentSearches.length > 0 ? (
          <View style={styles.recentSection}>
            <View style={styles.recentHeaderRow}>
              <Text style={[styles.recentTitle, { color: theme.headerText }]}>Recent</Text>
              <Pressable
                testID="search-clear-all"
                accessibilityRole="button"
                onPress={() => dispatch(clearRecentSearches())}
              >
                <Text style={[styles.clearAllText, { color: theme.headerSubtext }]}>Clear All</Text>
              </Pressable>
            </View>

            <View style={styles.chipsWrap}>
              {recentSearches.map((term) => (
                <View
                  key={term}
                  style={[
                    styles.recentChip,
                    { borderColor: 'rgba(255,255,255,0.28)', backgroundColor: 'rgba(0,0,0,0.16)' },
                  ]}
                >
                  <Pressable onPress={() => handleSubmitSearch(term)}>
                    <Text style={[styles.recentChipText, { color: theme.headerText }]}>{term}</Text>
                  </Pressable>
                  <Pressable
                    testID={`remove-recent-${term}`}
                    accessibilityRole="button"
                    onPress={() => dispatch(removeRecentSearch(term))}
                    hitSlop={6}
                  >
                    <Feather name="x" size={13} color={theme.headerText} />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>

      <OfflineBanner />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {debouncedQuery.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Results for &ldquo;{debouncedQuery}&rdquo;
            </Text>

            {isLoading && searchResults.length === 0 ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color={theme.accent} />
                <Text style={[styles.stateText, { color: theme.textSecondary }]}>
                  Searching Open Library...
                </Text>
              </View>
            ) : searchResults.length === 0 ? (
              <View
                style={[
                  styles.emptyCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <Text style={[styles.stateText, { color: theme.textSecondary }]}>
                  No books matched your search.
                </Text>
              </View>
            ) : (
              searchResults.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  isFavourite={favouriteIds.has(book.id)}
                  isDownloaded={downloadedSet.has(book.id)}
                  onPress={() => onSelectBook(book.id)}
                  onToggleFavourite={() => dispatch(toggleFavourite(book))}
                />
              ))
            )}
          </View>
        ) : (
          <>
            {/* Top Book Search 2-column compact grid */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Top Book Search</Text>
              {topBooks.length === 0 ? (
                <Text style={[styles.stateText, { color: theme.textSecondary }]}>
                  Start typing above to search millions of books on Open Library.
                </Text>
              ) : (
                <View style={styles.topBooksGrid}>
                  {topBooks.map((book) => {
                    const coverUri = getCoverUrl(book.coverId, 'M');
                    return (
                      <Pressable
                        key={book.id}
                        testID={`top-book-${book.id}`}
                        accessibilityRole="button"
                        onPress={() => onSelectBook(book.id)}
                        style={[
                          styles.topBookItem,
                          { backgroundColor: theme.surface, borderColor: theme.border },
                        ]}
                      >
                        {coverUri ? (
                          <Image
                            source={{ uri: coverUri }}
                            style={styles.topBookCover}
                            resizeMode="cover"
                          />
                        ) : (
                          <View
                            style={[
                              styles.topBookCoverFallback,
                              { backgroundColor: theme.headerBg },
                            ]}
                          >
                            <Feather name="book-open" size={16} color={theme.headerText} />
                          </View>
                        )}
                        <View style={styles.topBookText}>
                          <Text
                            numberOfLines={2}
                            style={[styles.topBookTitle, { color: theme.text }]}
                          >
                            {book.title}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={[styles.topBookAuthor, { color: theme.textSecondary }]}
                          >
                            {book.authors[0] ?? 'Open Library'}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Top Authors Search */}
            {topAuthors.length > 0 ? (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Top Authors Search</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.authorsRow}
                >
                  {topAuthors.map((author) => {
                    const avatarUrl = author.olid
                      ? `https://covers.openlibrary.org/a/olid/${author.olid}-M.jpg`
                      : null;
                    return (
                      <Pressable
                        key={author.name}
                        accessibilityRole="button"
                        onPress={() => handleSubmitSearch(author.name)}
                        style={styles.authorItem}
                      >
                        {avatarUrl ? (
                          <Image
                            source={{ uri: avatarUrl }}
                            style={[styles.authorAvatar, { borderColor: theme.border }]}
                          />
                        ) : (
                          <View
                            style={[
                              styles.authorAvatarFallback,
                              { backgroundColor: theme.headerBg },
                            ]}
                          >
                            <Text style={[styles.authorInitial, { color: theme.headerText }]}>
                              {author.name[0]?.toUpperCase() ?? 'A'}
                            </Text>
                          </View>
                        )}
                        <Text numberOfLines={1} style={[styles.authorName, { color: theme.text }]}>
                          {author.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  searchHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    minHeight: 46,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: spacing.sm,
  },
  recentSection: {
    marginTop: spacing.md,
  },
  recentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  recentTitle: {
    fontSize: typography.caption,
    fontWeight: '700',
  },
  clearAllText: {
    fontSize: typography.small,
    fontWeight: '600',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  recentChipText: {
    fontSize: typography.small,
    fontWeight: '600',
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  loadingBox: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: spacing.lg,
    alignItems: 'center',
  },
  stateText: {
    fontSize: typography.caption,
  },
  topBooksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm + 2,
  },
  topBookItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  topBookCover: {
    width: 44,
    height: 64,
    borderRadius: 6,
  },
  topBookCoverFallback: {
    width: 44,
    height: 64,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBookText: {
    flex: 1,
  },
  topBookTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 17,
  },
  topBookAuthor: {
    marginTop: 2,
    fontSize: 11,
  },
  authorsRow: {
    gap: spacing.md,
  },
  authorItem: {
    width: 72,
    alignItems: 'center',
  },
  authorAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    marginBottom: 6,
  },
  authorAvatarFallback: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  authorInitial: {
    fontFamily: SERIF_FONT,
    fontSize: 20,
    fontWeight: '700',
  },
  authorName: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});

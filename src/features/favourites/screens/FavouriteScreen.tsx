import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton } from '../../../components/ui/AppButton';
import { TopographicBackground } from '../../../components/ui/TopographicBackground';
import { spacing, typography, useAppTheme } from '../../../theme';
import type { Book } from '../../books/books.types';
import { toggleOfflineDownload } from '../../books/booksSlice';
import { getCoverUrl } from '../../books/components/BookCard';
import OfflineBanner from '../../offline/components/OfflineBanner';
import { toggleFavourite } from '../favouriteSlice';

type FavouriteScreenProps = {
  onSelectBook: (bookId: string) => void;
  onExploreBooks: () => void;
};

type LibraryTab = 'favourites' | 'reading' | 'completed' | 'offline';

const LIBRARY_TABS: { id: LibraryTab; label: string }[] = [
  { id: 'favourites', label: 'Favourites' },
  { id: 'reading', label: 'Reading' },
  { id: 'completed', label: 'Completed' },
  { id: 'offline', label: 'Offline' },
];

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

export function FavouriteScreen({ onSelectBook, onExploreBooks }: FavouriteScreenProps) {
  const dispatch = useAppDispatch();
  const { theme } = useAppTheme();

  const [activeTab, setActiveTab] = useState<LibraryTab>('favourites');

  const favourites = useAppSelector((state) => state.favourites.items);
  const cachedBooks = useAppSelector((state) => state.books.items);
  const readingProgress = useAppSelector((state) => state.books.readingProgress ?? {});
  const downloadedIds = useAppSelector((state) => state.books.downloadedIds ?? []);

  const downloadedSet = useMemo(() => new Set(downloadedIds), [downloadedIds]);
  const favouriteSet = useMemo(() => new Set(favourites.map((item) => item.id)), [favourites]);

  const visibleBooks = useMemo<Book[]>(() => {
    if (activeTab === 'favourites') {
      return favourites;
    }
    if (activeTab === 'reading') {
      return Object.values(readingProgress)
        .filter((entry) => entry.status === 'reading')
        .map((entry) => entry.book);
    }
    if (activeTab === 'completed') {
      return Object.values(readingProgress)
        .filter((entry) => entry.status === 'completed')
        .map((entry) => entry.book);
    }
    const pool = [...favourites, ...cachedBooks];
    const seen = new Set<string>();
    return pool.filter((b) => {
      if (!downloadedSet.has(b.id) || seen.has(b.id)) return false;
      seen.add(b.id);
      return true;
    });
  }, [activeTab, cachedBooks, downloadedSet, favourites, readingProgress]);

  const count = favourites.length;
  const countLabel =
    count === 0
      ? 'No saved books yet. Save a title to find it here.'
      : `${count} saved ${count === 1 ? 'book' : 'books'} to come back to.`;

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar style="light" />
      <TopographicBackground />

      {/* Green Header */}
      <View style={[styles.header, { backgroundColor: theme.headerBg }]}>
        <Text style={[styles.eyebrow, { color: theme.accent }]}>YOUR READING LIST</Text>
        <Text style={[styles.heading, { color: theme.headerText }]}>My Library</Text>
        <Text style={[styles.subtitle, { color: theme.headerSubtext }]}>{countLabel}</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {LIBRARY_TABS.map((tab) => {
            const selected = tab.id === activeTab;
            return (
              <Pressable
                key={tab.id}
                testID={`library-tab-${tab.id}`}
                accessibilityRole="button"
                onPress={() => setActiveTab(tab.id)}
                style={[
                  styles.tabPill,
                  {
                    backgroundColor: selected ? theme.accent : 'rgba(255,255,255,0.12)',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: selected ? theme.accentText : theme.headerText },
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <OfflineBanner />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {visibleBooks.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={[styles.emptyIconBox, { backgroundColor: theme.surfaceWarm }]}>
              <Feather
                name={activeTab === 'offline' ? 'wifi-off' : 'bookmark'}
                size={26}
                color={theme.accent}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              {activeTab === 'offline' ? 'No offline books yet' : 'Your shelf is empty'}
            </Text>
            <Text style={[styles.emptyBody, { color: theme.textSecondary }]}>
              {activeTab === 'offline'
                ? 'Download any book from Book Details to keep it available offline.'
                : 'Explore Open Library books and tap the bookmark icon to save your favourites.'}
            </Text>
            <AppButton
              testID="favourites-explore-button"
              title="Discover books"
              onPress={onExploreBooks}
              style={[styles.exploreButton, { backgroundColor: theme.accent }]}
              textStyle={{ color: theme.accentText }}
              rightIcon={<Feather name="arrow-right" size={17} color={theme.accentText} />}
            />
          </View>
        ) : (
          visibleBooks.map((book) => {
            const coverUri = getCoverUrl(book.coverId, 'M');
            const entry = readingProgress[book.id];
            const isDownloaded = downloadedSet.has(book.id);
            const isFav = favouriteSet.has(book.id);
            const progressPct = entry
              ? Math.round((entry.currentPage / Math.max(1, entry.totalPages)) * 100)
              : 0;

            return (
              <Pressable
                key={book.id}
                testID={`book-grid-card-${book.id}`}
                accessibilityRole="button"
                onPress={() => onSelectBook(book.id)}
                style={[
                  styles.bookRowCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                {coverUri ? (
                  <Image source={{ uri: coverUri }} style={styles.cover} resizeMode="cover" />
                ) : (
                  <View style={[styles.coverFallback, { backgroundColor: theme.headerBg }]}>
                    <Feather name="book-open" size={22} color={theme.headerText} />
                  </View>
                )}

                <View style={styles.bookInfo}>
                  <Text numberOfLines={2} style={[styles.bookTitle, { color: theme.text }]}>
                    {book.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.bookAuthor, { color: theme.textSecondary }]}
                  >
                    {book.authors[0] ?? 'Open Library'}
                  </Text>

                  {entry ? (
                    <View style={styles.progressWrap}>
                      <View style={[styles.progressTrack, { backgroundColor: theme.surfaceMuted }]}>
                        <View
                          style={[
                            styles.progressFill,
                            { backgroundColor: theme.accent, width: `${progressPct}%` },
                          ]}
                        />
                      </View>
                      <Text style={[styles.progressLabel, { color: theme.textSecondary }]}>
                        {entry.status === 'completed' ? 'Completed' : `${progressPct}% read`}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.badgesRow}>
                    <Pressable
                      onPress={() => dispatch(toggleOfflineDownload(book.id))}
                      style={[
                        styles.offlineBadge,
                        {
                          backgroundColor: isDownloaded ? theme.surfaceWarm : theme.surfaceMuted,
                        },
                      ]}
                    >
                      <Feather
                        name={isDownloaded ? 'check-circle' : 'download'}
                        size={12}
                        color={isDownloaded ? theme.primary : theme.textSecondary}
                      />
                      <Text
                        style={[
                          styles.offlineBadgeText,
                          { color: isDownloaded ? theme.primary : theme.textSecondary },
                        ]}
                      >
                        {isDownloaded ? 'Offline ready' : 'Download'}
                      </Text>
                    </Pressable>
                  </View>
                </View>

                <Pressable
                  testID={`book-grid-fav-${book.id}`}
                  accessibilityRole="button"
                  onPress={() => dispatch(toggleFavourite(book))}
                  hitSlop={8}
                  style={[
                    styles.favIconBtn,
                    {
                      backgroundColor: isFav ? theme.accent : theme.surfaceMuted,
                    },
                  ]}
                >
                  <Feather
                    name="bookmark"
                    size={16}
                    color={isFav ? theme.accentText : theme.text}
                  />
                </Pressable>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  heading: {
    fontFamily: SERIF_FONT,
    fontSize: 30,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 2,
    fontSize: typography.caption,
  },
  tabsRow: {
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  tabPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 4,
    borderRadius: 999,
  },
  tabText: {
    fontSize: typography.small + 1,
    fontWeight: '700',
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontFamily: SERIF_FONT,
    fontSize: typography.title,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  emptyBody: {
    fontSize: typography.caption,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  exploreButton: {
    minHeight: 46,
    borderRadius: 12,
  },
  bookRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  cover: {
    width: 64,
    height: 94,
    borderRadius: 10,
  },
  coverFallback: {
    width: 64,
    height: 94,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookInfo: {
    flex: 1,
  },
  bookTitle: {
    fontFamily: SERIF_FONT,
    fontSize: typography.subtitle - 1,
    fontWeight: '700',
    lineHeight: 22,
  },
  bookAuthor: {
    marginTop: 2,
    fontSize: typography.small + 1,
  },
  progressWrap: {
    marginTop: spacing.xs + 2,
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressLabel: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: '600',
  },
  badgesRow: {
    flexDirection: 'row',
    marginTop: spacing.xs + 2,
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  offlineBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  favIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

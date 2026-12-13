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
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGetBookDetailsQuery } from '../../../api/booksApi';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton } from '../../../components/ui/AppButton';
import { getBookRating, getBookReadsLabel } from '../../../components/ui/StarRating';
import { TopographicBackground } from '../../../components/ui/TopographicBackground';
import { spacing, typography, useAppTheme } from '../../../theme';
import { toggleFavourite } from '../../favourites/favouriteSlice';
import OfflineBanner from '../../offline/components/OfflineBanner';
import { useConnectivity } from '../../offline/useConnectivity';
import type { Book } from '../books.types';
import { saveBookDetails, startOrAdvanceReading, toggleOfflineDownload } from '../booksSlice';
import { getCoverUrl } from '../components/BookCard';

type BookDetailsScreenProps = {
  bookId: string;
  onBack: () => void;
};

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

export function BookDetailsScreen({ bookId, onBack }: BookDetailsScreenProps) {
  const dispatch = useAppDispatch();
  const { theme } = useAppTheme();
  const { isOffline } = useConnectivity();

  const [synopsisExpanded, setSynopsisExpanded] = useState(false);

  const cachedBook = useAppSelector(
    (state) =>
      state.books.items.find((item) => item.id === bookId) ??
      state.favourites.items.find((item) => item.id === bookId),
  );
  const cachedDetails = useAppSelector((state) => state.books.details[bookId]);
  const readingEntry = useAppSelector((state) => state.books.readingProgress?.[bookId]);
  const isDownloaded = useAppSelector((state) =>
    (state.books.downloadedIds ?? []).includes(bookId),
  );
  const isFavourite = useAppSelector((state) =>
    state.favourites.items.some((item) => item.id === bookId),
  );

  const { data, isLoading, isError, refetch } = useGetBookDetailsQuery(bookId, {
    skip: isOffline,
  });

  useEffect(() => {
    if (data) {
      dispatch(saveBookDetails(data));
    }
  }, [data, dispatch]);

  const details = (!isOffline && data) || cachedDetails;
  const coverId = details?.coverId ?? cachedBook?.coverId;
  const coverUri = getCoverUrl(coverId, 'L');
  const title = details?.title ?? cachedBook?.title ?? 'Book Details';
  const authorsText =
    cachedBook && cachedBook.authors.length > 0
      ? `Author: ${cachedBook.authors.join(', ')}`
      : 'Open Library Edition';

  const bookObj = useMemo<Book | null>(() => {
    if (cachedBook) return cachedBook;
    if (!details) return null;
    return {
      id: details.id,
      title: details.title,
      authors: [],
      coverId: details.coverId,
    };
  }, [cachedBook, details]);

  const rating = bookObj ? getBookRating(bookObj) : 4.6;
  const readsLabel = bookObj ? getBookReadsLabel(bookObj) : '3.4k';
  const pageCount = readingEntry?.totalPages ?? cachedBook?.pageCount ?? 340;
  const subjects = (details?.subjects ?? []).slice(0, 6);

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar style="light" />
      <TopographicBackground />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Deep Forest-Green Hero Header */}
        <View style={[styles.heroHeader, { backgroundColor: theme.headerBg }]}>
          <View style={styles.navBar}>
            <Pressable
              testID="book-details-back-button"
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={onBack}
              hitSlop={10}
              style={styles.iconBtn}
            >
              <Feather name="arrow-left" size={21} color={theme.headerText} />
            </Pressable>

            <Text numberOfLines={1} style={[styles.navTitle, { color: theme.headerText }]}>
              {title}
            </Text>

            <Pressable
              testID="details-favourite-button"
              accessibilityRole="button"
              accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
              onPress={() => {
                if (bookObj) {
                  dispatch(toggleFavourite(bookObj));
                }
              }}
              hitSlop={10}
              style={styles.iconBtn}
            >
              <Feather
                name="bookmark"
                size={20}
                color={isFavourite ? theme.accent : theme.headerText}
              />
            </Pressable>
          </View>

          <View style={styles.coverContainer}>
            {coverUri ? (
              <Image source={{ uri: coverUri }} style={styles.heroCover} resizeMode="cover" />
            ) : (
              <View style={[styles.heroCoverFallback, { backgroundColor: theme.surfaceMuted }]}>
                <Feather name="book-open" size={44} color={theme.primary} />
              </View>
            )}
          </View>

          <Text style={[styles.heroAuthor, { color: theme.headerText }]}>{authorsText}</Text>
          {cachedBook?.firstPublishYear ? (
            <Text style={[styles.heroDate, { color: theme.headerSubtext }]}>
              First published {cachedBook.firstPublishYear}
            </Text>
          ) : null}
        </View>

        <OfflineBanner />

        <View style={styles.bodyContainer}>
          {/* 3-Column Stats Bar */}
          <View
            style={[
              styles.statsCard,
              {
                backgroundColor: theme.surfaceWarm,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={styles.statItem}>
              <View style={styles.statValueRow}>
                <Feather name="star" size={16} color={theme.accent} />
                <Text style={[styles.statValue, { color: theme.text }]}>{rating}/5</Text>
              </View>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Rating</Text>
            </View>

            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />

            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.text }]}>{readsLabel}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Reads</Text>
            </View>

            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />

            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.text }]}>{pageCount}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Pages</Text>
            </View>
          </View>

          {/* Reading Progress Indicator (if started) */}
          {readingEntry ? (
            <View
              style={[
                styles.progressBanner,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.progressTextRow}>
                <Text style={[styles.progressLabel, { color: theme.text }]}>
                  {readingEntry.status === 'completed' ? 'Completed' : 'Currently Reading'}
                </Text>
                <Text style={[styles.progressPages, { color: theme.accent }]}>
                  Page {readingEntry.currentPage} of {readingEntry.totalPages}
                </Text>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: theme.surfaceMuted }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: theme.accent,
                      width: `${Math.round(
                        (readingEntry.currentPage / Math.max(1, readingEntry.totalPages)) * 100,
                      )}%`,
                    },
                  ]}
                />
              </View>
            </View>
          ) : null}

          {/* Synopsis Section */}
          <View
            style={[
              styles.synopsisCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Synopsis</Text>

            {isLoading && !details ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="small" color={theme.accent} />
                <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
                  Loading synopsis from Open Library...
                </Text>
              </View>
            ) : isError && !details ? (
              <View style={styles.loadingBox}>
                <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
                  Could not load description from Open Library.
                </Text>
                <AppButton
                  title="Retry"
                  onPress={() => void refetch()}
                  style={[styles.retryBtn, { backgroundColor: theme.accent }]}
                  textStyle={{ color: theme.accentText }}
                />
              </View>
            ) : (
              <>
                <Text
                  numberOfLines={synopsisExpanded ? undefined : 4}
                  style={[styles.description, { color: theme.textSecondary }]}
                >
                  {details?.description ?? 'No description available.'}
                </Text>

                <Pressable
                  testID="synopsis-show-more-button"
                  accessibilityRole="button"
                  onPress={() => setSynopsisExpanded((prev) => !prev)}
                  style={styles.showMoreBtn}
                >
                  <Text style={[styles.showMoreText, { color: theme.text }]}>
                    {synopsisExpanded ? 'Show Less' : 'Show More'}
                  </Text>
                  <Feather
                    name={synopsisExpanded ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={theme.text}
                  />
                </Pressable>
              </>
            )}

            {subjects.length > 0 ? (
              <View style={styles.genresWrap}>
                {subjects.map((subject) => (
                  <View
                    key={subject}
                    style={[
                      styles.genreChip,
                      { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.genreText, { color: theme.text }]}>{subject}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View
        style={[styles.bottomBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}
      >
        <AppButton
          testID="details-continue-reading-button"
          title={readingEntry ? 'Continue Reading' : 'Start Reading'}
          onPress={() => {
            if (bookObj) {
              dispatch(startOrAdvanceReading({ book: bookObj }));
            }
          }}
          disabled={!bookObj}
          style={[styles.ctaButton, { backgroundColor: theme.accent }]}
          textStyle={[styles.ctaText, { color: theme.accentText }]}
        />

        <Pressable
          testID="details-offline-button"
          accessibilityRole="button"
          accessibilityLabel={
            isDownloaded ? 'Remove from offline library' : 'Save for offline reading'
          }
          onPress={() => dispatch(toggleOfflineDownload(bookId))}
          style={[
            styles.offlineActionBtn,
            {
              backgroundColor: isDownloaded ? theme.primary : theme.surfaceMuted,
              borderColor: isDownloaded ? theme.primary : theme.border,
            },
          ]}
        >
          <Feather
            name={isDownloaded ? 'check' : 'download'}
            size={19}
            color={isDownloaded ? theme.primaryText : theme.text}
          />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  heroHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    alignItems: 'center',
  },
  navBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  iconBtn: {
    padding: spacing.xs,
  },
  navTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
    marginHorizontal: spacing.sm,
  },
  coverContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: spacing.md,
  },
  heroCover: {
    width: 144,
    height: 212,
    borderRadius: 14,
  },
  heroCoverFallback: {
    width: 144,
    height: 212,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroAuthor: {
    fontSize: typography.caption + 1,
    fontWeight: '600',
    textAlign: 'center',
  },
  heroDate: {
    marginTop: 4,
    fontSize: typography.small,
  },
  bodyContainer: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statValue: {
    fontSize: typography.body,
    fontWeight: '700',
  },
  statLabel: {
    marginTop: 2,
    fontSize: typography.small,
  },
  statDivider: {
    width: 1,
    height: 30,
  },
  progressBanner: {
    borderRadius: 14,
    borderWidth: 1,
    padding: spacing.md,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs + 2,
  },
  progressLabel: {
    fontSize: typography.small + 1,
    fontWeight: '700',
  },
  progressPages: {
    fontSize: typography.small + 1,
    fontWeight: '700',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  synopsisCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: spacing.lg,
  },
  sectionTitle: {
    fontFamily: SERIF_FONT,
    fontSize: typography.title,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  loadingBox: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: typography.caption,
    textAlign: 'center',
  },
  retryBtn: {
    minHeight: 40,
  },
  description: {
    fontSize: typography.caption + 1,
    lineHeight: 22,
  },
  showMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: spacing.sm + 2,
  },
  showMoreText: {
    fontSize: typography.caption,
    fontWeight: '700',
  },
  genresWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  genreChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  genreText: {
    fontSize: typography.small,
    fontWeight: '600',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    gap: spacing.sm + 4,
  },
  ctaButton: {
    flex: 1,
    minHeight: 50,
    borderRadius: 14,
  },
  ctaText: {
    fontSize: typography.body,
    fontWeight: '700',
  },
  offlineActionBtn: {
    width: 50,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

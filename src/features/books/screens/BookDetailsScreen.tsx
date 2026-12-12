import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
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
import { authColors, spacing, typography } from '../../../theme';
import { toggleFavourite } from '../../favourites/favouriteSlice';
import OfflineBanner from '../../offline/components/OfflineBanner';
import { useConnectivity } from '../../offline/useConnectivity';
import type { Book } from '../books.types';
import { saveBookDetails } from '../booksSlice';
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
  const theme = authColors.light;
  const { isOffline } = useConnectivity();

  const user = useAppSelector((state) => state.auth.user);
  const cachedBook = useAppSelector(
    (state) =>
      state.books.items.find((item) => item.id === bookId) ??
      state.favourites.items.find((item) => item.id === bookId),
  );
  const cachedDetails = useAppSelector((state) => state.books.details[bookId]);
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
      ? `By ${cachedBook.authors.join(', ')}`
      : 'Open Library Edition';

  const bookForFavourite = useMemo<Book | null>(() => {
    if (cachedBook) return cachedBook;
    if (!details) return null;
    return {
      id: details.id,
      title: details.title,
      authors: [],
      coverId: details.coverId,
    };
  }, [cachedBook, details]);

  const subjects = (details?.subjects ?? []).slice(0, 8);
  const avatarInitial = (user?.firstName?.[0] || user?.username?.[0] || 'R').toUpperCase();

  return (
    <SafeAreaView edges={['top']} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar style="dark" />

      {/* Top Header */}
      <View style={[styles.topBar, { borderBottomColor: theme.headerBorder }]}>
        <View style={styles.topBarLeft}>
          <Pressable
            testID="book-details-back-button"
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            hitSlop={10}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={20} color={theme.iconColor} />
          </Pressable>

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
            { backgroundColor: '#E7ECE6', borderColor: theme.cardBorder },
          ]}
        >
          <Text style={[styles.avatarText, { color: theme.heading }]}>{avatarInitial}</Text>
        </View>
      </View>

      <OfflineBanner />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.cardBorder,
            },
          ]}
        >
          {/* Cover Banner */}
          <View style={[styles.coverStage, { backgroundColor: '#EAECE7' }]}>
            {coverUri ? (
              <Image source={{ uri: coverUri }} style={styles.coverImage} resizeMode="cover" />
            ) : (
              <View style={[styles.coverFallback, { backgroundColor: theme.bannerBg }]}>
                <Feather name="book-open" size={42} color={theme.bannerAccent} />
              </View>
            )}
          </View>

          <View style={styles.cardBody}>
            <View style={styles.eyebrowRow}>
              <View style={[styles.eyebrowDash, { backgroundColor: theme.eyebrow }]} />
              <Text style={[styles.eyebrowText, { color: theme.eyebrow }]}>
                FROM THE CHAPTERLY SHELVES
              </Text>
            </View>

            <Text style={[styles.title, { color: theme.heading }]}>{title}</Text>
            <Text style={[styles.author, { color: theme.subtitle }]}>{authorsText}</Text>

            {cachedBook?.firstPublishYear ? (
              <View style={styles.metaRow}>
                <Feather name="calendar" size={15} color={theme.mutedText} />
                <Text style={[styles.metaText, { color: theme.subtitle }]}>
                  {cachedBook.firstPublishYear}
                </Text>
              </View>
            ) : null}

            <AppButton
              testID="details-favourite-button"
              title={isFavourite ? 'Saved in favourites' : 'Save to favourites'}
              onPress={() => {
                if (bookForFavourite) {
                  dispatch(toggleFavourite(bookForFavourite));
                }
              }}
              disabled={!bookForFavourite}
              style={[
                styles.favButton,
                {
                  backgroundColor: isFavourite ? theme.bannerAccent : theme.primaryButtonBg,
                },
              ]}
              textStyle={[
                styles.favButtonText,
                { color: isFavourite ? theme.heading : theme.primaryButtonText },
              ]}
              rightIcon={
                <Feather
                  name="bookmark"
                  size={17}
                  color={isFavourite ? theme.heading : theme.primaryButtonText}
                />
              }
            />

            <View style={[styles.divider, { backgroundColor: theme.divider }]} />

            {isLoading && !details ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="small" color={theme.primaryButtonBg} />
                <Text style={[styles.loadingText, { color: theme.subtitle }]}>
                  Loading book details...
                </Text>
              </View>
            ) : isError && !details ? (
              <View style={styles.loadingBox}>
                <Text style={[styles.loadingText, { color: theme.subtitle }]}>
                  Could not load description from Open Library.
                </Text>
                <AppButton
                  title="Retry"
                  onPress={() => void refetch()}
                  style={[styles.retryBtn, { backgroundColor: theme.primaryButtonBg }]}
                  textStyle={{ color: theme.primaryButtonText }}
                />
              </View>
            ) : (
              <>
                <Text style={[styles.sectionTitle, { color: theme.heading }]}>About the book</Text>
                <Text style={[styles.description, { color: theme.heading }]}>
                  {details?.description ?? 'No description available.'}
                </Text>

                {subjects.length > 0 ? (
                  <>
                    <View style={[styles.divider, { backgroundColor: theme.divider }]} />
                    <Text style={[styles.sectionTitle, { color: theme.heading }]}>Genres</Text>
                    <View style={styles.genresWrap}>
                      {subjects.map((subject) => (
                        <View
                          key={subject}
                          style={[styles.genreChip, { backgroundColor: '#EAECE5' }]}
                        >
                          <Text style={[styles.genreText, { color: theme.heading }]}>
                            {subject}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </>
                ) : null}
              </>
            )}
          </View>
        </View>
      </ScrollView>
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: 1,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: spacing.sm,
    padding: spacing.xs,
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
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
  },
  coverStage: {
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  coverImage: {
    width: 126,
    height: 184,
    borderRadius: 8,
  },
  coverFallback: {
    width: 126,
    height: 184,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    padding: spacing.lg,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs + 2,
  },
  eyebrowDash: {
    width: 18,
    height: 1.5,
    marginRight: spacing.sm,
  },
  eyebrowText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    fontFamily: SERIF_FONT,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
  },
  author: {
    marginTop: spacing.xs,
    fontSize: typography.caption + 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm + 2,
    gap: spacing.xs + 2,
  },
  metaText: {
    fontSize: typography.caption,
  },
  favButton: {
    marginTop: spacing.lg,
    minHeight: 50,
    borderRadius: 14,
  },
  favButtonText: {
    fontSize: typography.body - 1,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: spacing.lg,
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
    marginTop: spacing.xs,
    minHeight: 42,
  },
  sectionTitle: {
    fontFamily: SERIF_FONT,
    fontSize: typography.title + 2,
    fontWeight: '700',
    marginBottom: spacing.sm + 2,
  },
  description: {
    fontSize: typography.caption + 1,
    lineHeight: 23,
  },
  genresWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  genreChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: 999,
  },
  genreText: {
    fontSize: typography.small + 1,
    fontWeight: '600',
  },
});

import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppButton } from '../../../components/ui/AppButton';
import { authColors, spacing, typography } from '../../../theme';
import { BookGridCard } from '../../books/components/BookGridCard';
import OfflineBanner from '../../offline/components/OfflineBanner';
import { toggleFavourite } from '../favouriteSlice';

type FavouriteScreenProps = {
  onSelectBook: (bookId: string) => void;
  onExploreBooks: () => void;
};

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'serif',
});

const CARD_BACKDROPS = ['#EAECE8', '#E5EAE5', '#EDE3DF', '#EDEAE1'];

export function FavouriteScreen({ onSelectBook, onExploreBooks }: FavouriteScreenProps) {
  const dispatch = useAppDispatch();
  const theme = authColors.light;

  const user = useAppSelector((state) => state.auth.user);
  const favourites = useAppSelector((state) => state.favourites.items);

  const avatarInitial = (user?.firstName?.[0] || user?.username?.[0] || 'R').toUpperCase();
  const count = favourites.length;
  const countLabel =
    count === 0
      ? 'No saved books yet. Save a title to find it here.'
      : `${count} saved ${count === 1 ? 'book' : 'books'} to come back to.`;

  function renderHeader() {
    return (
      <View style={styles.headerSection}>
        <View style={styles.eyebrowRow}>
          <View style={[styles.eyebrowDash, { backgroundColor: theme.eyebrow }]} />
          <Text style={[styles.eyebrowText, { color: theme.eyebrow }]}>YOUR READING LIST</Text>
        </View>

        <Text style={[styles.heading, { color: theme.heading }]}>My Library</Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>{countLabel}</Text>
      </View>
    );
  }

  function renderEmpty() {
    return (
      <View
        style={[
          styles.emptyCard,
          {
            backgroundColor: theme.cardBg,
            borderColor: theme.cardBorder,
          },
        ]}
      >
        <View style={[styles.emptyIconBox, { backgroundColor: '#EAECE8' }]}>
          <Feather name="bookmark" size={26} color={theme.heading} />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.heading }]}>Your shelf is empty</Text>
        <Text style={[styles.emptyBody, { color: theme.subtitle }]}>
          Explore Open Library books and tap the bookmark icon to save your favourites.
        </Text>
        <AppButton
          testID="favourites-explore-button"
          title="Discover books"
          onPress={onExploreBooks}
          style={[styles.exploreButton, { backgroundColor: theme.primaryButtonBg }]}
          textStyle={{ color: theme.primaryButtonText }}
          rightIcon={<Feather name="arrow-right" size={17} color={theme.primaryButtonText} />}
        />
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
            { backgroundColor: '#E7ECE6', borderColor: theme.cardBorder },
          ]}
        >
          <Text style={[styles.avatarText, { color: theme.heading }]}>{avatarInitial}</Text>
        </View>
      </View>

      <OfflineBanner />

      <FlatList
        data={favourites}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={count > 0 ? styles.gridRow : undefined}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <BookGridCard
            book={item}
            genreLabel={item.firstPublishYear ? `${item.firstPublishYear}` : 'Saved'}
            backdropColor={CARD_BACKDROPS[index % CARD_BACKDROPS.length]}
            isFavourite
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
    flexGrow: 1,
  },
  headerSection: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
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
  heading: {
    fontFamily: SERIF_FONT,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: spacing.xs,
    fontSize: typography.caption,
    lineHeight: 20,
  },
  gridRow: {
    gap: spacing.md,
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.sm,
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
    minHeight: 48,
    borderRadius: 14,
  },
});

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  BookDetails: { bookId: string };
};

export type MainTabParamList = {
  HomeTab: undefined;
  Favourites: undefined;
  Profile: undefined;
};

import AsyncStorage from
  '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  BOOKS: '@booknest/books',
  FAVOURITES: '@booknest/favourites',
};

export async function saveData<T>(
  key: string,
  data: T,
): Promise<void> {
  await AsyncStorage.setItem(
    key,
    JSON.stringify(data),
  );
}

export async function loadData<T>(
  key: string,
): Promise<T | null> {
  const value = await AsyncStorage.getItem(key);

  return value === null
    ? null
    : (JSON.parse(value) as T);
}
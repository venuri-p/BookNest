import { useNetInfo } from
  '@react-native-community/netinfo';

export function useConnectivity() {
  const netInfo = useNetInfo();

  const isOffline =
    netInfo.isConnected === false ||
    netInfo.isInternetReachable === false;

  const isOnline =
    netInfo.isConnected === true &&
    netInfo.isInternetReachable !== false;

  return {
    isOnline,
    isOffline,
  };
}
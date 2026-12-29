import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Erases all that this device keeps about one account, even what was not sent yet. It counts on
 * the keys of personal data ending with "/<id of the person>".
 */
export async function eraseDeviceData(userId: string) {
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(
    keys.filter((key) => key.startsWith('@daily-prayers/') && key.endsWith(`/${userId}`)),
  );
}

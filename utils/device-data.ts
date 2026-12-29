import AsyncStorage from '@react-native-async-storage/async-storage';

const deletedAccounts = new Set<string>();

// Keys of personal data end with "/<id of the person>".
const ownerOf = (key: string) => key.slice(key.lastIndexOf('/') + 1);

/**
 * Saves personal data on this device, unless its account was deleted: a screen or a slow request
 * may still try to write afterwards, and must not bring anything back.
 */
export async function saveOnDevice(key: string, value: string) {
  if (!deletedAccounts.has(ownerOf(key))) {
    await AsyncStorage.setItem(key, value);
  }
}

/** Erases all that this device keeps about a deleted account, even what was not sent yet. */
export async function eraseDeviceData(userId: string) {
  deletedAccounts.add(userId);
  const keys = await AsyncStorage.getAllKeys();
  await AsyncStorage.multiRemove(
    keys.filter((key) => key.startsWith('@daily-prayers/') && ownerOf(key) === userId),
  );
}

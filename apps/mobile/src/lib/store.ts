import AsyncStorage from "@react-native-async-storage/async-storage";
import { createShopStore } from "@fairdeal/shared";

/**
 * The shared shop store (ADR-0002), persisted with AsyncStorage on the device.
 * The same store and logic as the web app; only the storage differs.
 */
export const shopStore = createShopStore({
  storage: {
    getItem: (name) => AsyncStorage.getItem(name),
    setItem: (name, value) => AsyncStorage.setItem(name, value),
    removeItem: (name) => AsyncStorage.removeItem(name),
  },
});

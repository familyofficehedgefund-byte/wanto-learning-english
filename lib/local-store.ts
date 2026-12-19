import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const API_KEY_NAME = "wanto.openrouter.api-key.v1";
export const MODEL_STORAGE_KEY = "wanto.openrouter.model.v1";
export const CHAT_STORAGE_KEY = "wanto.chat.recent.v1";
export const STREAK_STORAGE_KEY = "wanto.practice.streak.v1";

function webStorage(): Storage | null {
  if (Platform.OS !== "web" || typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export async function loadApiKey(): Promise<string> {
  try {
    if (Platform.OS === "web") return webStorage()?.getItem(API_KEY_NAME) ?? "";
    return (await SecureStore.getItemAsync(API_KEY_NAME)) ?? "";
  } catch {
    return "";
  }
}

export async function saveApiKey(key: string): Promise<void> {
  if (Platform.OS === "web") {
    const storage = webStorage();
    if (!storage) throw new Error("Penyimpanan browser tidak tersedia.");
    storage.setItem(API_KEY_NAME, key);
    return;
  }
  await SecureStore.setItemAsync(API_KEY_NAME, key, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function removeApiKey(): Promise<void> {
  if (Platform.OS === "web") {
    webStorage()?.removeItem(API_KEY_NAME);
    return;
  }
  await SecureStore.deleteItemAsync(API_KEY_NAME);
}

export async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function writeJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

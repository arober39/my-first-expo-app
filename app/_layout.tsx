import client from '@/Services/LaunchDarklyClient';
import { LDProvider } from '@launchdarkly/react-native-client-sdk';
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <LDProvider client={client}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </LDProvider>
  );
}

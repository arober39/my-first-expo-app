import {useEffect, useState } from 'react';
// import client from '@/Services/LaunchDarklyClient';
import { AutoEnvAttributes, LDProvider, ReactNativeLDClient, LDOptions } from '@launchdarkly/react-native-client-sdk';
import { Observability } from '@launchdarkly/observability-react-native';
import { Stack } from "expo-router";

const options: LDOptions = {
  applicationInfo: {
    id: 'Hello-React-Native-Expo',
    name: 'Sample Application',
    version: '1.0.0',
    versionName: 'v1',
  },
  debug: true,
  plugins: [
    new Observability({
      serviceName: 'my-react-native-app',
      serviceVersion: '1.0.0',
    })
  ],
};

const userContext = { kind: 'user', key: 'test-hello' };

export default function RootLayout() {
  const [client, setClient] = useState<ReactNativeLDClient | null>(null);
  
  useEffect(() => {
    // Initialize client
    const featureClient = new ReactNativeLDClient(
      'mob-025f277a-e547-4e83-9349-d3d6f27664c4', 
      AutoEnvAttributes.Enabled, 
      options,
    );

    featureClient.identify(userContext).catch((e: any) => console.log(e));
    
    setClient(featureClient);
    
    // Cleanup function that runs when component unmounts
    return () => {
      featureClient.close();
    };
  }, []);

  if (!client) {
    return null;
  }
  return (
    <LDProvider client={client}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </LDProvider>
  );
}

import { AutoEnvAttributes, ReactNativeLDClient } from '@launchdarkly/react-native-client-sdk';

// optional observability plugin, requires React Native SDK v10.10+
import { Observability } from '@launchdarkly/observability-react-native';

const client = new ReactNativeLDClient(
    process.env.LD_MOBILE_KEY!,
    AutoEnvAttributes.Enabled,
    {
      plugins: [
        new Observability()
      ],
    }
);


export default client;
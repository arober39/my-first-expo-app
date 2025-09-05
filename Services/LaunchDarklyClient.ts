import { AutoEnvAttributes, ReactNativeLDClient } from '@launchdarkly/react-native-client-sdk';

// optional observability plugin, requires React Native SDK v10.10+
import { Observability } from '@launchdarkly/observability-react-native';

const client = new ReactNativeLDClient(
    'mob-135520e4-7258-4103-b402-69a7861b0308',
    AutoEnvAttributes.Enabled,
    {
      plugins: [
        new Observability()
      ],
    }
);


export default client;
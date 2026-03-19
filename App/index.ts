import { init, wrap, } from '@sentry/react-native';
import { registerRootComponent, } from 'expo';

import { App, } from './App';

if (process.env.EXPO_PUBLIC_SENTRY_DSN) init({
    dsn            : process.env.EXPO_PUBLIC_SENTRY_DSN,
    sendDefaultPii : false,
    enableLogs     : false,
});

registerRootComponent(wrap(App));

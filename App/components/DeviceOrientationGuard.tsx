import { DeviceMotion, } from 'expo-sensors';
import { type ReactNode, useEffect, useRef, useState, } from 'react';
import { View, } from 'react-native';

import { REQUIRED_CONSISTENT_SAMPLES, } from '../constants';

export const DeviceOrientationGuard = ({
    fallback,
    children,
} : {
    fallback? : ReactNode,
    children  : ReactNode,
}) => {
    const [ isReady, setIsReady, ] = useState<boolean>(false);

    const consistencyCounter = useRef<number>(0);

    useEffect(() => {
        const subscription = DeviceMotion.addListener(event => {
            if (event.accelerationIncludingGravity) {
                const { x, y, } = event.accelerationIncludingGravity;

                const detection = Math.abs(x) > Math.abs(y);
                if (detection) {
                    consistencyCounter.current++;
                } else {
                    consistencyCounter.current = 0;

                    setIsReady(false);
                }

                if (consistencyCounter.current >= REQUIRED_CONSISTENT_SAMPLES && !isReady) setIsReady(true);
            }
        });

        return () => {
            subscription.remove();

            consistencyCounter.current = 0;
        }
    }, [ isReady, ]);

    return (
        <>
            {children}
            {!isReady && fallback && (
                <View style={{
                    position        : 'absolute',
                    top             : 0,
                    left            : 0,
                    right           : 0,
                    bottom          : 0,
                    justifyContent  : 'center',
                    alignItems      : 'center',
                    backgroundColor : 'rgba(0, 0, 0, 0.8)',
                }}>
                    {fallback}
                </View>
            )}
        </>
    );
};

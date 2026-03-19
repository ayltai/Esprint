import { DeviceMotion, } from 'expo-sensors';
import { useEffect, useRef, useState, } from 'react';

import { STEERING_DEAD_ZONE, STEERING_DRIFT_RATE, STEERING_MAX_TILT, STEERING_SMOOTHING_FACTOR, STEERING_UPDATE_INTERVAL, } from '../constants';

export const useSteering = ({
    updateInterval  = STEERING_UPDATE_INTERVAL,
    smoothingFactor = STEERING_SMOOTHING_FACTOR,
    driftRate       = STEERING_DRIFT_RATE,
    maxTilt         = STEERING_MAX_TILT,
    deadZone        = STEERING_DEAD_ZONE,
} : {
    updateInterval?  : number,
    smoothingFactor? : number,
    driftRate?       : number,
    maxTilt?         : number,
    deadZone?        : number,
}) => {
    const [ steering, setSteering ] = useState<number>(0);

    const dynamicZero  = useRef<number | null>(null);
    const smoothedYaw = useRef<number>(0);

    useEffect(() => {
        const subscription = DeviceMotion.addListener(event => {
            if (event.rotation) {
                const rawYaw = event.rotation.gamma;

                if (dynamicZero.current === null) {
                    dynamicZero.current  = rawYaw;
                    smoothedYaw.current = rawYaw;
                } else {
                    dynamicZero.current  = (rawYaw * driftRate) + (dynamicZero.current * (1 - driftRate));
                    smoothedYaw.current = (rawYaw * smoothingFactor) + (smoothedYaw.current * (1 - smoothingFactor));

                    const deviation = smoothedYaw.current - dynamicZero.current;

                    let normalizedSteering = deviation / maxTilt;
                    normalizedSteering = Math.max(-1, Math.min(1, normalizedSteering));

                    if (Math.abs(normalizedSteering) < deadZone) normalizedSteering = 0;

                    setSteering(normalizedSteering);
                }
            }
        });

        return () => subscription.remove();
    }, [ updateInterval, maxTilt, deadZone, ]);

    return steering;
};

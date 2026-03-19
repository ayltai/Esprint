import { DeviceMotion, } from 'expo-sensors';
import { type ReactNode, useCallback, useEffect, useState, } from 'react';

import { MOTION_SENOR_UPDATE_INTERVAL, } from '../constants';
import { handleError, } from '../utils';

export const DeviceMotionAvailabilityGuard = ({
    fallback,
    children,
} : {
    fallback? : ({
        isReady,
        isAvailable,
        isPermissionGranted,
    } : {
        isReady             : boolean,
        isAvailable         : boolean,
        isPermissionGranted : boolean,
    }) => ReactNode,
    children : ReactNode,
}) => {
    const [ isReady,             setIsReady,             ] = useState<boolean>(false);
    const [ isAvailable,         setIsAvailable,         ] = useState<boolean>(false);
    const [ isPermissionGranted, setIsPermissionGranted, ] = useState<boolean>(false);

    const verifyCapability = useCallback(async () => {
        setIsReady(false);

        try {
            const avaiable = await DeviceMotion.isAvailableAsync();
            if (avaiable) {
                setIsAvailable(true);

                const { status, } = await DeviceMotion.requestPermissionsAsync();

                const permissionGranted = status === 'granted';
                if (permissionGranted) {
                    setIsPermissionGranted(true);

                    DeviceMotion.setUpdateInterval(MOTION_SENOR_UPDATE_INTERVAL);
                }
            }
        } catch (error) {
            handleError(error);
        }

        setIsReady(true);
    }, []);

    useEffect(() => {
        verifyCapability().catch(handleError);
    }, [ verifyCapability, ]);

    return isAvailable && isPermissionGranted ? children : (fallback ? fallback({
        isReady,
        isAvailable         : true,
        isPermissionGranted : true,
    }) : null);
};

import { AudioManager, } from 'react-native-audio-api';
import { type ReactNode, useCallback, useEffect, useRef, useState, } from 'react';
import { handleError } from '../utils';

export const AudioRecordingGuard = ({
    fallback,
    children,
} : {
    fallback? : ({
        isPermissionGranted,
    } : {
        isPermissionGranted : boolean,
    }) => ReactNode,
    children  : ReactNode,
}) => {
    const [ isPermissionGranted, setIsPermissionGranted, ] = useState<boolean>(false);

    const verifyCapability = useCallback(async () => {
        try {
            const permissions = await AudioManager.requestRecordingPermissions();

            setIsPermissionGranted(permissions === 'Granted');
        } catch (error) {
            handleError(error);
        }
    }, []);

    useEffect(() => {
        verifyCapability().catch(handleError);
    }, [ verifyCapability, ]);

    return isPermissionGranted ? children : (fallback ? fallback({
        isPermissionGranted : false,
    }) : null);
};

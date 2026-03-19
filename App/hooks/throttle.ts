import { useEffect, useMemo, useRef, } from 'react';

export const useThrottle = <T extends CallableFunction>(callback : T, delay : number) => {
    const lastArgs    = useRef<any[]>(null);
    const inThrottle  = useRef(false);
    const timeoutRef  = useRef<NodeJS.Timeout | null>(null);
    const callbackRef = useRef<T>(callback);

    useEffect(() => {
        callbackRef.current = callback;
    }, [ callback, ]);

    return useMemo(() => {
        return (...args : any[]) => {
            if (inThrottle.current) {
                lastArgs.current = args;
            } else {
                callbackRef.current(...args);

                inThrottle.current = true;

                timeoutRef.current = setTimeout(() => {
                    inThrottle.current = false;

                    if (lastArgs.current) {
                        callbackRef.current(...lastArgs.current);

                        lastArgs.current = null;
                    }
                }, delay);
            }
        };
    }, []);
};

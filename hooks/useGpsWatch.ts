
import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import {LocationSubscription} from "expo-location";
const useGpsWatch = () => {
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [subscription, setSubscription] = useState<LocationSubscription | null>(null);

    const startWatching = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            setErrorMsg('Permission to access location was denied');
            return;
        }

        let watchId = await Location.watchPositionAsync({
            accuracy: Location.Accuracy.Highest,
            timeInterval: 0.1,
            distanceInterval: 1,
        }, (location) => {
            setLocation(location);
        });
        setSubscription(watchId);
    }

    useEffect(() => {
        startWatching();
        return () => {
            if (subscription) {
                subscription.remove();
            }
        }
    }, [])

    return { location, errorMsg };
}

export default useGpsWatch;
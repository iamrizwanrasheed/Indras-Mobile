
import {useEffect, useState} from 'react';
import * as Location from 'expo-location';

type LocationObject = {
    lat: number;
    lon: number;
}


export default function useGPSLocation () {
    const [location, setLocation] = useState<LocationObject | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [error, setError] = useState<boolean>(false);
    const [status, setStatus] = useState<string | null>(null);
    async function getLocation() {
        let { status } = await Location.requestForegroundPermissionsAsync();
        setStatus(status)
        if (status !== 'granted') {
            setErrorMessage('Permission to access location was denied');
            setError(true);
            return;
        }
        let location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.BestForNavigation,
            distanceInterval: 0.1,
        });
        setLocation({
            lat: location.coords.latitude,
            lon: location.coords.longitude
        });

    }
    useEffect(() => {
        getLocation();
    }, []);

    return { location, errorMessage, error, status };
}


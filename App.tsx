import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import {
  ActivityIndicator,
  Button,
  Provider as PaperProvider,
  Text,
} from "react-native-paper";
import AppNavigation from "./navigation/AppNavigation";
import { Provider } from "react-redux";
import { store, persistedStore } from "./store/store";

import { useFonts } from "expo-font";
import { Dimensions, Image, Linking, Platform, View } from "react-native";
import theme from "./theme";

import {
  FONT_FAMILY_NAME,
  FONT_FAMILY_CONDENSED_NAME,
} from "./theme/fontConfig";
import { initializeDatabase } from "./database/Database";

import * as Sentry from "sentry-expo";
import * as RNSentry from "@sentry/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { PersistGate } from "redux-persist/integration/react";
import * as Location from "expo-location";
import { navigationRef } from "./NavigationService";

import * as SplashScreen from "expo-splash-screen";

Sentry.init({
  dsn: "https://52606ec7eb46ecac4a1298a6e95fb08b@o25265.ingest.sentry.io/4505864346730496",
  enableInExpoDevelopment: true,
  debug: false,
});

const PERSISTENCE_KEY = "NAVIGATION_STATE_V1";

export type AppTheme = typeof theme;

SplashScreen.preventAutoHideAsync();

const App: React.FC = () => {
  const [locationPermission, requestPermission] =
    Location.useForegroundPermissions();
  const DEVICE_WIDTH = Dimensions.get("screen").width;
  const DEVICE_HEIGHT = Dimensions.get("screen").height;
  const [loaded] = useFonts({
    [FONT_FAMILY_NAME]: require("./assets/fonts/DINNextLTPro-Regular.otf"),
    [FONT_FAMILY_CONDENSED_NAME]: require("./assets/fonts/DINNextLTPro-Condensed.otf"),
  });
  const [isReady, setIsReady] = React.useState(false);
  const [initialState, setInitialState] = React.useState();

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  useEffect(() => {
    initializeDatabase();
    requestPermission();
  }, []);

  React.useEffect(() => {
    const restoreState = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();

        if (Platform.OS !== "web" && initialUrl == null) {
          // Only restore state if there's no deep link and we're not on web
          const savedStateString = await AsyncStorage.getItem(PERSISTENCE_KEY);
          const state = savedStateString
            ? JSON.parse(savedStateString)
            : undefined;

          if (state !== undefined) {
            setInitialState(state);
          }
        }
      } finally {
        setIsReady(true);
      }
    };

    if (!isReady) {
      restoreState();
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  const handleOpenSettings = async () => {
    if (Platform.OS === "ios") {
      await Linking.openURL("app-settings:");
    } else {
      await Linking.openSettings();
    }
  };

  function isLocationPermissionGranted(
    locationPermission: Location.LocationPermissionResponse
  ) {
    return !(
      locationPermission?.status === "denied" ||
      locationPermission?.status === "undetermined"
    );
  }

  if (
    locationPermission &&
    !isLocationPermissionGranted(locationPermission) &&
    loaded
  ) {
    return (
      <View
        style={{
          height: DEVICE_HEIGHT,
          width: DEVICE_WIDTH,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Image
          source={require("./assets/images/apple-icon.png")}
          style={{
            width: 200,
            height: 200,
            alignSelf: "center",
            marginBottom: 24,
            marginTop: 48,
          }}
        />
        <Text variant={"labelLarge"}>
          Location permission is required to use this app.
        </Text>
        <Button
          style={{
            marginTop: 24,
          }}
          mode={"contained-tonal"}
          onPress={handleOpenSettings}
        >
          Open Settings
        </Button>
      </View>
    );
  }

  return (
    <>
      {loaded ? (
        <Provider store={store}>
          <PersistGate persistor={persistedStore} loading={null}>
            <PaperProvider theme={theme}>
              <NavigationContainer
                initialState={initialState}
                ref={navigationRef}
                onStateChange={async (state) =>
                  await AsyncStorage.setItem(
                    PERSISTENCE_KEY,
                    JSON.stringify(state)
                  )
                }
              >
                <AppNavigation />
              </NavigationContainer>
            </PaperProvider>
          </PersistGate>
        </Provider>
      ) : (
        <View>
          <ActivityIndicator animating={true} />
        </View>
      )}
    </>
  );
};

export default RNSentry.wrap(App);

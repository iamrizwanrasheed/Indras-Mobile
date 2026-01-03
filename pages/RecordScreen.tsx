import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StackScreenProps } from "@react-navigation/stack";
import { Button, Chip, IconButton, Text } from "react-native-paper";
import {
  Dimensions,
  FlatList,
  Image,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import {
  AutoFocus,
  Camera,
  CameraCapturedPicture,
  CameraType,
} from "expo-camera";

import * as geoLib from "geolib";

import { Gesture, GestureDetector } from "react-native-gesture-handler";

import { RootStackParamList, SelectedAsset } from "../types";
import StopRecordModal from "../components/modals/ConfirmModal";
import { AppDispatch, RootState } from "../store/store";
import { useDispatch, useSelector } from "react-redux";
import { useKeepAwake } from "expo-keep-awake";

import * as Location from "expo-location";
import { addImage } from "../store/slices/recordSlice";
import moment from "moment";
import { LocationObject } from "expo-location";
import AnimatedFlash from "../components/AnimatedFlash";
import useGpsWatch from "../hooks/useGpsWatch";
import { updateImageTreatments } from "../database/Queries";
import { saveOfflineAsset } from "../store/asyncThunks/AssetSaveOffline";

type Treatment = {
  id: number;
  name: string;
};

export type CapturedImage = CameraCapturedPicture & {
  capturedTimeStamp: string;
  latitude: number;
  longitude: number;
  treatments?: Treatment[];
};

type RecordScreenProps = StackScreenProps<RootStackParamList, "Record">;

const RecordScreen: React.FC<RecordScreenProps> = ({ route, navigation }) => {
  //keep recorde screen awake
  useKeepAwake();
  const dispatch = useDispatch<AppDispatch>();
  const config = route.params.config;
  const [timer, setTimer] = useState(() => Number(config.frequency));
  const [flash, setFlash] = useState<boolean>(false);
  function toggleFlash() {
    setFlash((prevState) => !prevState);
  }

  const images = useSelector((state: RootState) => state.record.images);

  const { location } = useGpsWatch();

  const [startAutoCapture, setStartAutoCapture] = useState(false);

  const [captureLoading, setCaptureLoading] = useState(false);
  const resetTimer = () => {
    setTimer(Number(config.frequency));
  };

  const [insertedId, setInsertedId] = useState<number | undefined>();

  useEffect(() => {
    if (startAutoCapture) {
      const interval = setInterval(() => {
        setTimer((prevState) => prevState - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [startAutoCapture]);

  useEffect(() => {
    if (startAutoCapture) {
      if (timer === 0) {
        captureImage(location as LocationObject);
        resetTimer();
      }
    }
  }, [timer]);

  const cameraRef = React.useRef<Camera>(null);

  async function captureImage(location: Location.LocationObject) {
    toggleFlash();
    setCaptureLoading(true);
    const image = await cameraRef.current?.takePictureAsync({
      exif: true,
      base64: false,
      skipProcessing: true,
      quality: 0.6,
    });
    const imageData = {
      ...image,
      capturedTimeStamp: moment(location?.timestamp).utc(true).format(),
      latitude: location?.coords.latitude,
      longitude: location?.coords.longitude,
      altitude: location?.coords.altitude,
      heading: location?.coords.heading,
    } as CapturedImage;
    dispatch(addImage(imageData));
    setCaptureLoading(false);
    const newImages = [...images, imageData];

    if (images.length == 0) {
      dispatch(
        saveOfflineAsset({
          asset: {
            id: config?.asset?.id,
            title: config?.asset?.title,
            images: [],
            extraData: null,
            savedAt: new Date().toUTCString(),
            categoryId: config?.run.category,
            runId: null,
            runname: config?.run?.runName,
          },
          onSuccess: (insertId: number | undefined) => {
            updateImageTreatments({
              row_id: insertedId || 0,
              images: newImages,
            });
            setInsertedId(insertId);
          },
        })
      );
    } else {
      updateImageTreatments({
        row_id: insertedId || 0,
        images: newImages,
      });
    }
  }

  const DEVICE_WIDTH = Dimensions.get("screen").width;

  const [openStopRecordModal, setOpenStopRecordModal] = useState(false);
  const [openNoImagesModal, setOpenNoImagesModal] = useState(false);

  const onDismissStopRecordModal = () => setOpenStopRecordModal(false);
  const onDismissNoImagesModal = () => setOpenNoImagesModal(false);

  const onConfirmStopRecordModal = () => {
    setOpenStopRecordModal(false);
    navigation.replace("CreateEntry", {
      asset: route.params.asset as SelectedAsset,
      runs: {
        runId: route.params.config.run.runId,
        runName: route.params.config.run.runName,
        category: route.params.config.run.category,
      },
    });
  };

  const handleOpenStopRecordModal = () => {
    if (images.length > 0) {
      setOpenStopRecordModal(true);
    } else {
      setOpenNoImagesModal(true);
    }
  };

  const toggleAutoCapture = () => {
    setStartAutoCapture((prevState) => !prevState);
  };

  //gps mode
  const isGpsMode = () => config.selectedMode === "gps";

  const [distanceTravelled, setDistanceTravelled] = useState(0);
  const [startGpsCapture, setStartGpsCapture] = useState(false);
  const [startingCoordinates, setStartingCoordinates] =
    useState<Location.LocationObject | null>(null);

  const toggleGpsCapture = () => {
    if (!startingCoordinates) {
      setStartingCoordinates(location);
    }
    setStartGpsCapture((prevState) => {
      if (prevState) {
        setStartingCoordinates(null);
      }
      return !prevState;
    });
    resetGpsCapture();
  };

  const resetGpsCapture = () => {
    setDistanceTravelled(0);
  };

  useEffect(() => {
    if (startGpsCapture && startingCoordinates) {
      const distance = geoLib.getPreciseDistance(
        {
          latitude: startingCoordinates?.coords.latitude,
          longitude: startingCoordinates?.coords.longitude,
        },
        {
          latitude: location?.coords.latitude as any,
          longitude: location?.coords.longitude as any,
        }
      );
      setDistanceTravelled((prevDistance) => {
        let moved = prevDistance;
        if (prevDistance >= Number(config.gpsRadius)) {
          captureImage(location as LocationObject);
          setStartingCoordinates(location);
          return 0;
        }
        return distance;
      });
    }
  }, [startGpsCapture, location]);

  //handle pinch to zoom gesture
  const [zoom, setZoom] = useState(0);
  const [lastZoom, setLastZoom] = useState(0);

  const [zoomText, setZoomText] = useState("1x");

  //show zoom text from 1x to 3x based on value of 1 to 1.7

  useEffect(() => {
    setZoomText(Math.round(zoom * 10 + 1) + "x");
  }, [zoom]);

  const zoomValues = [1, 1.5, 2, 2.5];

  const cycleZoom = () => {
    const currentIndex = zoomValues.indexOf(zoom);
    const nextIndex = (currentIndex + 1) % zoomValues.length;
    setZoom(zoomValues[nextIndex]);
  };

  const onPinch = useCallback(
    (event: { velocity: number; scale: number }) => {
      const velocity = event.velocity / 20;
      const outFactor = lastZoom * (Platform.OS === "ios" ? 40 : 15);

      let newZoom =
        velocity > 0
          ? zoom + event.scale * velocity * (Platform.OS === "ios" ? 0.01 : 25)
          : zoom -
            event.scale *
              (outFactor || 1) *
              Math.abs(velocity) *
              (Platform.OS === "ios" ? 0.02 : 50);

      if (newZoom < 0) newZoom = 0;
      else if (newZoom > 0.9) newZoom = 0.9;

      setZoom(newZoom);
    },
    [zoom, setZoom, lastZoom, setLastZoom]
  );

  const onPinchEnd = useCallback(() => {
    setLastZoom(zoom);
  }, [zoom, setLastZoom]);

  const pinchGesture = useMemo(
    () => Gesture.Pinch().onUpdate(onPinch).onEnd(onPinchEnd),
    [onPinch, onPinchEnd]
  );

  //do nothin on pinch

  const doNothingOnPinch = useMemo(() => Gesture.Pinch(), []);

  //focus depth
  const [focusDepth, setFocusDepth] = useState(1);

  const cameraSettings = useSelector(
    (state: RootState) => state.cameraSettings
  );

  return (
    <View style={styles.container}>
      <StopRecordModal
        visible={openStopRecordModal}
        onDismiss={onDismissStopRecordModal}
        title={"Stop Recording"}
        description={"Are you sure you want to stop recording?"}
        dialogActions={
          <>
            <Button onPress={onDismissStopRecordModal}>Cancel</Button>
            <Button onPress={onConfirmStopRecordModal}>Yes</Button>
          </>
        }
      />
      <StopRecordModal
        visible={openNoImagesModal}
        onDismiss={onDismissNoImagesModal}
        title={"There aren't any Images."}
        description={
          "Please take at least one image before stopping the recording."
        }
        dialogActions={
          <>
            <Button onPress={onDismissNoImagesModal}>Ok</Button>
          </>
        }
      />
      <GestureDetector
        gesture={cameraSettings.zoom ? pinchGesture : doNothingOnPinch}
      >
        <Camera
          style={styles.camera}
          ref={cameraRef}
          type={CameraType.back}
          zoom={zoom}
          focusDepth={focusDepth}
          useCamera2Api={true}
        >
          <View style={styles.counter}>
            <Text
              style={{
                color: "white",
                fontWeight: "bold",
                fontSize: 24,
              }}
            >
              {isGpsMode() ? (
                <Chip
                  theme={{
                    colors: {
                      primary: "white",
                    },
                  }}
                  style={{
                    backgroundColor: "rgba(0,0,0,0.5)",
                  }}
                  icon={"map-marker-distance"}
                >
                  <Text
                    style={{
                      color: "white",
                      fontSize: 16,
                      fontWeight: "bold",
                    }}
                  >
                    {distanceTravelled + "m"}
                  </Text>
                </Chip>
              ) : (
                <Chip
                  theme={{
                    colors: {
                      primary: "white",
                    },
                  }}
                  style={{
                    backgroundColor: "rgba(0,0,0,0.5)",
                  }}
                  icon={"camera-timer"}
                >
                  <Text
                    style={{
                      color: "white",
                      fontSize: 16,
                      fontWeight: "bold",
                    }}
                  >
                    {timer}
                  </Text>
                </Chip>
              )}
            </Text>
          </View>

          {cameraSettings.zoom ? (
            <View style={styles.zoomValue}>
              <Chip
                style={{
                  backgroundColor: "rgba(0,0,0,0.5)",
                }}
                theme={{
                  colors: {
                    primary: "white",
                  },
                }}
                onPress={cycleZoom}
                icon={"magnify-plus"}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 16,
                    fontWeight: "bold",
                  }}
                >
                  {zoomText}
                </Text>
              </Chip>
            </View>
          ) : null}

          <AnimatedFlash flash={flash} />

          {cameraSettings.focusDepth ? (
            <View
              style={{
                position: "absolute",
                bottom: images.length > 0 ? 70 : 8,
              }}
            >
              <IconButton
                icon={
                  focusDepth === 0
                    ? "image-filter-center-focus-weak"
                    : "focus-auto"
                }
                style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                iconColor="white"
                onPress={() => {
                  setFocusDepth((prevState) => {
                    if (prevState === 0) {
                      return 1;
                    } else {
                      return 0;
                    }
                  });
                }}
              />
            </View>
          ) : null}

          <FlatList
            data={images}
            renderItem={({ item }) => (
              <Image
                style={styles.image}
                key={item.uri}
                source={{
                  uri: item.uri,
                }}
                height={60}
                width={60}
              />
            )}
            horizontal
            style={styles.captureImageListContainer}
          />
        </Camera>
      </GestureDetector>

      <View style={styles.buttonContainer}>
        {config.autoCapture ? (
          <IconButton
            size={0.15 * DEVICE_WIDTH}
            mode="contained-tonal"
            icon={startAutoCapture || startGpsCapture ? "pause" : "play"}
            onPress={
              config.selectedMode === "gps"
                ? toggleGpsCapture
                : toggleAutoCapture
            }
          />
        ) : null}

        <IconButton
          size={0.15 * DEVICE_WIDTH}
          mode="contained-tonal"
          icon="camera"
          onPress={async () => await captureImage(location as LocationObject)}
          disabled={startAutoCapture || captureLoading}
        />
        <IconButton
          size={0.15 * DEVICE_WIDTH}
          mode="contained-tonal"
          icon="stop"
          onPress={handleOpenStopRecordModal}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    width: "100%",
    flex: 1,
    flexDirection: "column",
  },
  camera: {
    flex: 8,
    position: "relative",
  },
  chip: {
    margin: 5,
  },
  buttonContainer: {
    display: "flex",
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    flex: 2,
  },
  captureImageListContainer: {
    position: "absolute",
    bottom: 8,
    left: 8,
    width: "100%",
  },
  image: {
    borderRadius: 10,
    marginLeft: 4,
  },
  counter: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  zoomValue: {
    position: "absolute",
    top: 8,
    left: 8,
    zIndex: 100,
  },
});

export default RecordScreen;

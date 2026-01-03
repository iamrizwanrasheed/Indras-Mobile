import React, { useCallback, useEffect } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text, useTheme, Chip, Button } from "react-native-paper";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../store/store";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../types";
import { AppTheme } from "../App";
import { CapturedImage } from "./RecordScreen";
import AppIcon from "react-native-vector-icons/MaterialCommunityIcons";

type CreateEntryScreenProps = StackScreenProps<
  RootStackParamList,
  "CreateEntry"
>;

const CreateEntryScreen = ({ navigation, route }: CreateEntryScreenProps) => {
  const images = useSelector((state: RootState) => state.record.images);
  const dispatch = useDispatch<AppDispatch>();
  const theme = useTheme<AppTheme>();
  const styles = useStyles(theme);

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => <></>,
      gestureEnabled: false,
    });
  }, []);

  const handleCreateEntry = () => {
    navigation.addListener("beforeRemove", () => {
      return true;
    });
    navigation.reset({
      index: 1,
      routes: [{ name: "Home" }, { name: "PreviousRuns" }],
    });
  };

  const cols = 3;
  const DEVICE_WIDTH = Dimensions.get("screen").width;
  const ImageGap = 0.02 * DEVICE_WIDTH;
  const ImageWidth = DEVICE_WIDTH / cols - ImageGap * cols;

  const handleEditImageDetails = (image: CapturedImage) => {
    navigation.navigate("ImageDetails", {
      image,
      mode: "edit",
      source: "store",
      meta: null,
    });
  };

  const imageRenderer = useCallback(
    ({ item }: { item: CapturedImage }) => (
      <TouchableOpacity
        onPress={() => handleEditImageDetails(item)}
        key={item.uri}
      >
        <View
          style={{
            ...styles.imageWrapper,
            marginRight: ImageGap,
          }}
        >
          <Image
            source={{
              uri: item.uri,
            }}
            height={120}
            width={ImageWidth}
            style={{
              borderRadius: 16,
            }}
          />
        </View>
      </TouchableOpacity>
    ),
    [images]
  );

  return (
    <View>
      <FlatList
        data={images}
        numColumns={3}
        initialNumToRender={6}
        renderItem={imageRenderer}
        keyExtractor={(item) => item.uri}
        removeClippedSubviews={true}
        maxToRenderPerBatch={6}
        updateCellsBatchingPeriod={100}
        contentContainerStyle={styles.imageContainer}
        columnWrapperStyle={{ marginVertical: 8 }}
        windowSize={6}
        nestedScrollEnabled={true}
        ListHeaderComponent={
          <>
            <View
              style={{
                flex: 1,
              }}
            >
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Text variant={"bodyLarge"} style={{ fontWeight: "bold" }}>
                  Title : {route.params.asset.title}
                </Text>
              </View>
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Text variant={"bodyLarge"} style={{ fontWeight: "bold" }}>
                  Gps :
                </Text>
                <Chip
                  style={{ marginHorizontal: 12 }}
                  mode={"outlined"}
                  icon={"cellphone-marker"}
                >
                  {" "}
                  Lat: {images[0]?.latitude?.toFixed(6)} Lon:{" "}
                  {images[0]?.longitude?.toFixed(6)}{" "}
                </Chip>
              </View>
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Text variant={"bodyLarge"} style={{ fontWeight: "bold" }}>
                  Date :
                </Text>
                <Chip
                  mode={"outlined"}
                  style={{ marginHorizontal: 12 }}
                  icon={"clipboard-text-clock-outline"}
                >
                  {new Date(images[0].capturedTimeStamp).toLocaleString()}
                </Chip>
              </View>
            </View>
            <View
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginVertical: 16,
              }}
            >
              <Text style={styles.instructionText}>Captured Photos </Text>
              <Chip icon={"image"}>{images.length}</Chip>
            </View>
            {images.length ? (
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  marginBottom: 8,
                  alignItems: "center",
                }}
              >
                <AppIcon
                  style={{ color: theme.colors?.onSurface, marginRight: 4 }}
                  name={"information-outline"}
                  size={20}
                />
                <Text variant={"bodySmall"}>Tap on image to edit details</Text>
              </View>
            ) : null}
          </>
        }
        ListFooterComponent={
          <>
            <View
              style={{ width: "100%", paddingHorizontal: 20, marginTop: 16 }}
            >
              <Button
                onPress={handleCreateEntry}
                mode={"contained"}
                icon={"content-save"}
                style={{ width: "100%" }}
              >
                Save
              </Button>
            </View>
          </>
        }
      />
    </View>
  );
};

const useStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      width: "100%",
      backgroundColor: theme?.colors?.background,
    },
    instructionText: {
      fontSize: 18,
      fontWeight: "bold",
      textAlign: "left",
      color: theme?.colors?.onSurface,
    },
    formContainer: {},
    imageContainer: {
      width: "100%",
      display: "flex",
      backgroundColor: theme?.colors?.background,
      padding: 20,
    },
    imageWrapper: {
      position: "relative",
      zIndex: 1,
      display: "flex",
      borderRadius: 16,
    },
  });

export default CreateEntryScreen;

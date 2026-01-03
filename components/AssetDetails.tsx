import React, { useCallback } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Image,
} from "react-native";
import { Text, useTheme, Chip, Card, IconButton } from "react-native-paper";
import { AppTheme } from "../App";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

import moment from "moment";
import { CapturedImage } from "../pages/RecordScreen";
import { StackNavigation } from "../types";
import { useNavigation } from "@react-navigation/native";
import AppIcon from "react-native-vector-icons/MaterialCommunityIcons";
import { calculateRegion } from "../utils/gps";

export type AssetDetailProps = {
  asset: {
    title: string;
    gps: {
      latitude: number;
      longitude: number;
    };
    type: string;
  };
  imageGridProps: {
    images: CapturedImage[];
    cols: number;
    mode: "view" | "edit";
    date?: any;
    source: "store" | "db";
    meta?: {
      rowId: number;
    };
  };
  screenName?: string;
};

const AssetDetails: React.FC<AssetDetailProps> = ({
  asset,
  imageGridProps,
  screenName,
}) => {
  const theme = useTheme();
  const styles = useStyles(theme);
  const navigation = useNavigation<StackNavigation>();
  const { images, source, meta, mode, cols } = imageGridProps;

  const handleEditImageDetails = (image: CapturedImage) => {
    navigation.navigate("ImageDetails", {
      image,
      mode,
      source,
      meta:
        source === "db"
          ? {
              row_id: meta?.rowId as number,
              images: images,
            }
          : null,
    });
  };
  const DEVICE_WIDTH = Dimensions.get("screen").width;
  const ImageGap = 0.02 * DEVICE_WIDTH;
  const ImageWidth = DEVICE_WIDTH / cols - ImageGap * cols;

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
    <>
      <FlatList
        data={imageGridProps.images}
        numColumns={imageGridProps.cols}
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
          <View style={styles.container}>
            <>
              <Text style={styles.title}>{asset.title}</Text>
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  marginBottom: 16,
                  marginTop: 12,
                }}
              >
                <Text variant={"bodyLarge"} style={{ fontWeight: "bold" }}>
                  Gps:
                </Text>
                <Chip
                  style={{ marginHorizontal: 12 }}
                  mode={"outlined"}
                  icon={"cellphone-marker"}
                >
                  <Text variant="labelMedium">
                    {" "}
                    Lat: {asset.gps?.latitude?.toFixed(6)}
                    {" / "}
                    Lon: {asset.gps?.longitude?.toFixed(6)}
                  </Text>
                </Chip>
              </View>
              {screenName != "ManageAsset" && (
                <View
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    justifyContent: "flex-start",
                    alignItems: "center",
                    marginBottom: 16,
                    marginTop: 12,
                  }}
                >
                  <Text variant={"bodyLarge"} style={{ fontWeight: "bold" }}>
                    Date:
                  </Text>
                  <Chip
                    mode={"outlined"}
                    style={{ marginHorizontal: 12 }}
                    icon={"clipboard-text-clock-outline"}
                  >
                    {new Date(imageGridProps?.date)?.toLocaleString()}
                  </Chip>
                </View>
              )}
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "flex-start",
                  alignItems: "center",
                  marginBottom: 16,
                  marginTop: 12,
                }}
              >
                <Text variant={"bodyLarge"} style={{ fontWeight: "bold" }}>
                  Type:
                </Text>
                <Chip
                  style={{ marginHorizontal: 12 }}
                  mode={"outlined"}
                  icon={"tag-text"}
                >
                  {" "}
                  {asset.type}
                </Chip>
              </View>
              {imageGridProps.images.length ? (
                <View style={styles.mapContainer}>
                  <MapView
                    provider={PROVIDER_GOOGLE}
                    style={styles.map}
                    region={calculateRegion(imageGridProps.images)}
                  >
                    {imageGridProps?.images.map((marker: any) => {
                      if (!marker.latitude || !marker.longitude) return null;

                      return (
                        <Marker
                          key={marker.uri}
                          pinColor={theme.colors.primary}
                          title={moment(marker.capturedTimeStamp).format(
                            "DD/MM/YYYY"
                          )}
                          coordinate={{
                            latitude: marker.latitude,
                            longitude: marker.longitude,
                          }}
                        ></Marker>
                      );
                    })}
                  </MapView>
                </View>
              ) : null}

              {imageGridProps.images.length ? null : (
                <View
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {asset.gps.longitude && asset.gps.latitude ? (
                    <MapView
                      style={styles.map}
                      provider={PROVIDER_GOOGLE}
                      region={{
                        latitude: asset.gps.latitude,
                        longitude: asset.gps.longitude,
                        latitudeDelta: 0.05,
                        longitudeDelta: 0.05,
                      }}
                    >
                      <Marker
                        pinColor={theme.colors.primary}
                        title={asset.title}
                        coordinate={{
                          latitude: asset.gps.latitude,
                          longitude: asset.gps.longitude,
                        }}
                      ></Marker>
                    </MapView>
                  ) : (
                    <Card
                      mode={"outlined"}
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        minHeight: Dimensions.get("screen").height * 0.2,
                      }}
                    >
                      <Card.Content
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <IconButton
                          iconColor={theme.colors.error}
                          icon={"map-marker-off"}
                          size={48}
                        />
                        <Text variant={"labelLarge"}>
                          No location data available.
                        </Text>
                      </Card.Content>
                    </Card>
                  )}
                </View>
              )}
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
                  <Text variant={"bodySmall"}>
                    Tap on image to {mode} details
                  </Text>
                </View>
              ) : null}
            </>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </>
  );
};

const useStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme?.colors?.background,
    },
    title: {
      fontSize: 24,
      marginBottom: 16,
    },
    label: {
      fontSize: 18,
      marginTop: 16,
    },
    instructionText: {
      fontSize: 18,
      fontWeight: "bold",
      textAlign: "left",
      color: theme?.colors?.onSurface,
    },
    subLabel: {
      marginLeft: 16,
      fontSize: 16,
    },
    mapContainer: {
      flex: 1,
      height: 300,
      borderRadius: 16,
    },
    map: {
      width: "100%",
      height: 300,
      borderRadius: 16,
      flex: 1,
    },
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

export default AssetDetails;

import React, { useEffect } from "react";
import { ActivityIndicator, Chip, Text, useTheme } from "react-native-paper";
import { Dimensions, Image, ScrollView, StyleSheet, View } from "react-native";
import { useGetTreatmentsQuery } from "../store/services/PhotoProjectApi";
import Multiselect, { SelectItemProps } from "../components/select/Multiselect";
import { AppTheme } from "../App";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../types";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../store/store";
import {
  setImageTreatments,
  updateImageDataOnDb,
} from "../store/slices/recordSlice";
import { CapturedImage } from "./RecordScreen";
import { updateRunImageTreatments } from "../store/slices/offlineAssetSlice";

const DEVICE_WIDTH = Dimensions.get("screen").width;
const DEVICE_HEIGHT = Dimensions.get("screen").height;

type ImageDetailsScreenProps = StackScreenProps<
  RootStackParamList,
  "ImageDetails"
>;

const ImageDetails: React.FC<ImageDetailsScreenProps> = ({
  route: {
    params: { image, mode: mode = "view", source, meta },
  },
}) => {
  const { data, isLoading, isSuccess } = useGetTreatmentsQuery({});
  const [selectedItems, setSelectedItems] = React.useState<any>(
    image?.treatments?.map((treatment) => treatment.id) || []
  );

  const [selectedTreatments, setSelectedTreatments] = React.useState<any>(
    () => image?.treatments || []
  );
  const dispatch = useDispatch<AppDispatch>();

  const handleSelectedObjectsChange = (selectedItems: any) => {
    setSelectedTreatments(selectedItems);
  };
  const handleSelectedItemsChange = (selectedItems: any) => {
    setSelectedItems(selectedItems);
  };

  const handleRemoveTreatments = (id: number) => {
    setSelectedTreatments((prevState: any) =>
      prevState.filter((item: any) => item.id !== id)
    );
    setSelectedItems((prevState: any) =>
      prevState.filter((item: any) => item !== id)
    );
    if (source === "store") {
      dispatch(
        setImageTreatments({ uri: image.uri, treatments: selectedTreatments })
      );
    }
  };

  useEffect(() => {
    if (source === "store") {
      dispatch(
        setImageTreatments({ uri: image.uri, treatments: selectedTreatments })
      );
    } else if (source === "db") {
      const updatedImages = meta?.images.map((prevImage) => {
        if (prevImage.uri === image.uri) {
          return {
            ...prevImage,
            treatments: selectedTreatments,
          };
        }
        return prevImage;
      });

      dispatch(
        updateImageDataOnDb({
          rowId: meta?.row_id as number,
          images: updatedImages as CapturedImage[],
          onSuccess: (dispatch) => {
            dispatch(
              updateRunImageTreatments({
                row_id: meta?.row_id,
                updatedImages: updatedImages as CapturedImage[],
              })
            );
          },
        })
      );
    }
  }, [selectedTreatments, handleRemoveTreatments]);

  const theme = useTheme();
  const styles = useStyles(theme);
  return (
    <ScrollView>
      <View style={styles.main}>
        <View style={styles.container}>
          <Text style={styles.header} variant={"titleLarge"}>
            Image Details
          </Text>
          <View style={styles.imageWrapper}>
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: image.uri }}
                style={{
                  width: DEVICE_WIDTH * 0.35,
                  height: DEVICE_HEIGHT * 0.25,
                  borderRadius: 8,
                }}
              />
            </View>
            <View
              style={{
                width: "50%",
                paddingVertical: 4,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Text>Captured on:</Text>
              <Chip
                mode="outlined"
                style={{
                  marginTop: 8,
                  backgroundColor: theme.colors?.primaryContainer,
                }}
              >
                <Text
                  style={{ color: theme.colors.onSecondaryContainer }}
                  variant={"labelSmall"}
                >
                  {new Date(image.capturedTimeStamp).toLocaleString()}
                </Text>
              </Chip>
              <Text style={{ marginTop: 12 }}>Latitude:</Text>
              <Chip
                mode="outlined"
                style={{
                  marginTop: 8,
                  backgroundColor: theme.colors?.primaryContainer,
                }}
              >
                <Text
                  style={{ color: theme.colors.onSecondaryContainer }}
                  variant={"labelSmall"}
                >
                  {image.latitude?.toFixed(6)}
                </Text>
              </Chip>
              <Text style={{ marginTop: 12 }}>Longitude:</Text>
              <Chip
                mode="outlined"
                style={{
                  marginTop: 8,
                  backgroundColor: theme.colors?.primaryContainer,
                }}
              >
                <Text
                  style={{ color: theme.colors.onSecondaryContainer }}
                  variant={"labelSmall"}
                >
                  {image.longitude?.toFixed(6)}
                </Text>
              </Chip>
            </View>
          </View>
        </View>
        <View style={styles.container}>
          {mode === "edit" ? (
            <>
              <Text variant={"titleLarge"}>Select treatments</Text>
              {isSuccess ? (
                <Multiselect
                  selectedItems={selectedItems}
                  isSingle={false}
                  showChips={false}
                  onSelectedItemsChange={handleSelectedItemsChange}
                  onSelectItemObjectsChange={handleSelectedObjectsChange}
                  items={data as unknown as SelectItemProps[]}
                  label={"Select treatments"}
                  displayKey={"name"}
                />
              ) : null}
              {isLoading ? (
                <ActivityIndicator
                  animating={true}
                  color={theme.colors.primary}
                />
              ) : null}
            </>
          ) : null}

          <View style={{ marginTop: 20 }}>
            <Text variant={"titleLarge"}>
              {mode === "edit" ? "Selected" : "Run"} treatments
            </Text>
            {selectedTreatments.length ? (
              <View
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "wrap",
                }}
              >
                {selectedTreatments.map((item: any) => {
                  return (
                    <Chip
                      key={item.id}
                      style={{ margin: 4 }}
                      onClose={
                        mode === "edit"
                          ? () => handleRemoveTreatments(item.id)
                          : undefined
                      }
                    >
                      {item.name}
                    </Chip>
                  );
                })}
              </View>
            ) : (
              <View style={{ marginTop: 20, padding: 8 }}>
                <Text>
                  No treatments {mode === "edit" ? "selected" : "available"}
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const useStyles = (theme: AppTheme) =>
  StyleSheet.create({
    main: {
      minHeight: DEVICE_HEIGHT,
      marginTop: 10,
      backgroundColor: theme?.colors?.surface,
    },
    container: {
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: 8,
    },
    header: {
      textAlign: "left",
    },
    imageWrapper: {
      display: "flex",
      flexDirection: "row",
      marginTop: 10,
    },
    imageContainer: {
      width: "50%",
      paddingVertical: 4,
    },
  });

export default ImageDetails;

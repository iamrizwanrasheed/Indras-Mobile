import React, { LegacyRef, useEffect, useRef, useState } from "react";
import {
  Dimensions,
  Linking,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Text,
  TextInput,
} from "react-native-paper";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../types";
import { useDispatch } from "react-redux";
import { setGps } from "../store/slices/recordSlice";
import useGPSLocation from "../hooks/useGPSLocation";
import { AppDispatch } from "../store/store";
import UnknownLocationModal from "../components/modals/UnknownLocationModal";
import { useGetCategoryQuery } from "../store/services/PhotoProjectApi";
import NativeSelect, { SelectItem } from "../components/select/NativeSelect";
import { Camera } from "expo-camera";
import { Toast } from "react-native-toast-message/lib/src/Toast";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import {
  insertMultipleCategories,
  getAllCategories,
} from "../database/Queries";

type RecordScreenProps = StackScreenProps<RootStackParamList, "RecordAsset">;

interface Category {
  label: string;
  value: string;
}

export type Run = {
  id: string;
  runName: string;
  category: string;
};
const RecordAssetScreen: React.FC<RecordScreenProps> = ({
  navigation,
  route,
}) => {
  const dispatch = useDispatch<AppDispatch>();

  const { error, errorMessage, location, status } = useGPSLocation();

  useEffect(() => {
    if (location) {
      dispatch(
        setGps({
          lat: location.lat,
          lon: location.lon,
        })
      );
    }
  }, [location]);

  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(
    null
  );

  const [skipData, setSkipData] = useState(true);
  const [dbCategories, setDbCategories] = useState<Category[]>([
    { label: "", value: "" },
  ]);

  const { data: CategoryData, isLoading: isLoadingCategories } =
    useGetCategoryQuery(
      {},
      {
        skip: skipData,
      }
    );

  const [runName, setRunName] = React.useState("");
  const [errorRunName, setErrorRunName] = React.useState(false);
  const [errorMessageRunName, setErrorMessageRunName] = React.useState("");

  const validateRunName = (value: string) => {
    if (value.length < 1) {
      setErrorRunName(true);
      setErrorMessageRunName("Run name is required");
      return false;
    }
    setErrorRunName(false);
    setErrorMessageRunName("");
    return true;
  };

  const scrollViewRef: LegacyRef<ScrollView> = useRef(null);

  useEffect(() => {
    if (errorRunName) {
      scrollViewRef.current?.scrollTo({ x: 0, y: 0, animated: true });
    }
  }, [errorRunName]);

  const handleGetAllCategories = async () => {
    const categories: Category[] = (await getAllCategories()) as Category[];
    setDbCategories(categories);
  };

  useEffect(() => {
    const checkConnectivityAndFetchData = async () => {
      const isConnected = await NetInfo.fetch().then(
        (state: NetInfoState) => state.isConnected
      );

      if (isConnected) {
        setSkipData(false);
      } else {
        handleGetAllCategories();
      }
    };

    checkConnectivityAndFetchData();
  }, []);

  useEffect(() => {
    if (CategoryData && CategoryData.length > 0) {
      insertMultipleCategories(CategoryData);
      handleGetAllCategories();
      setSelectedCategory(String(CategoryData[0].value));
    }
  }, [CategoryData]);

  const [caeraPermissionResponse, requestPermission] =
    Camera.useCameraPermissions();

  useEffect(() => {
    requestPermission();
    setDefaultName();
  }, []);

  useEffect(() => {
    if (caeraPermissionResponse?.granted === false) {
      Toast.show({
        type: "error",
        text1: "Camera Permission",
        text2: "Please allow camera permission to continue.",
        visibilityTime: 5000,
        autoHide: true,
        onHide: async () => {
          navigation.goBack();
          await Linking.openSettings();
        },
      });
    }
  }, []);

  const handleNavigationToNextStep = () => {
    if (validateRunName(runName) && selectedCategory) {
      navigation.navigate("RecordMode", {
        runName,
        selectedCategory: selectedCategory as string,
        id: route.params.asset.id,
        title: route.params.asset.title,
        asset: route.params.asset,
      });
    }
  };

  const setDefaultName = () => {
    const currentDate = new Date()?.toLocaleString();
    const [date, time] = currentDate?.split(", ");
    const [mon, day, year] = date?.split("/");
    const [h, m] = time?.toString()?.split(":", 2);

    setRunName(
      route.params.asset.title + "_" + year + mon + day + "_" + h + "" + m
    );
  };

  return (
    <>
      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
        <View
          style={{
            width: "100%",
            minHeight: Dimensions.get("screen").height,
          }}
        >
          <View style={styles.container}>
            <UnknownLocationModal
              visible={error}
              message={errorMessage}
              status={status}
            />
            <View style={styles.assetInfoContainer}>
              <Card
                mode="outlined"
                style={{
                  ...styles.card,
                  width: "100%",
                  marginBottom: 20,
                  height: "auto",
                }}
              >
                <Card.Title title={"Configure Run"} />

                <Card.Content style={{ minHeight: 120 }}>
                  <View style={{ marginBottom: 16 }}>
                    <TextInput
                      label="Run Name"
                      mode={"outlined"}
                      error={errorRunName}
                      value={runName}
                      onChangeText={(text) => {
                        setRunName(text);
                        validateRunName(text);
                      }}
                    />
                    {errorRunName && (
                      <Text
                        variant={"labelMedium"}
                        style={{
                          color: "red",
                          paddingHorizontal: 4,
                          paddingVertical: 4,
                        }}
                      >
                        {errorMessageRunName}
                      </Text>
                    )}
                  </View>
                  <View>
                    <Text style={styles.label}>Select Category</Text>
                  </View>
                  <View style={{ marginBottom: 16 }}>
                    {isLoadingCategories && !selectedCategory ? (
                      <ActivityIndicator animating={true} />
                    ) : (
                      <NativeSelect
                        items={dbCategories as SelectItem[]}
                        onValueChange={(itemValue) => {
                          setSelectedCategory(String(itemValue));
                        }}
                        value={selectedCategory as string}
                      />
                    )}
                  </View>
                </Card.Content>
              </Card>
            </View>
            <Button
              mode={"contained"}
              onPress={handleNavigationToNextStep}
              style={styles.fullWidthButton}
              disabled={errorRunName || !selectedCategory}
            >
              Next
            </Button>
          </View>
        </View>
      </ScrollView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  instructionText: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: "center",
    letterSpacing: 0.2,
  },
  label: {
    fontWeight: "bold",
    textAlign: "left",
    marginBottom: 10,
    fontSize: 18,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "50%",
  },
  separator: {
    height: 1,
    backgroundColor: "#e0e0e0",
    marginVertical: 10,
  },
  fullWidthButton: {
    width: "100%",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 16,
  },
  radioContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  radioButtonItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16, // Adjust the margin as needed
  },
  radioButtonLabel: {
    marginLeft: 8, // Adjust the margin as needed
  },
  assetInfoContainer: {
    display: "flex",
    marginBottom: 20,
  },
  card: {
    position: "relative",
    height: "auto",
  },
  actionButton: {
    position: "absolute",
    top: -4,
    right: -4,
    zIndex: 5,
  },
});

export default RecordAssetScreen;

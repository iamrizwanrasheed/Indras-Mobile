import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import React, { Ref, useCallback, useMemo, useState, useEffect } from "react";
import {
  View,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
} from "react-native";
import {
  ActivityIndicator,
  Button,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import { Formik, FormikValues } from "formik";
import NativeSelect, { SelectItem } from "../select/NativeSelect";
import {
  useCreateAssetMutation,
  useGetAssetTypeQuery,
} from "../../store/services/PhotoProjectApi";
import { CreateAssetData } from "../../store/services/types";
import useGPSLocation from "../../hooks/useGPSLocation";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import {
  getAllAssetTypes,
  insertMultipleAssetTypes,
  insertSingleAsset,
} from "../../database/Queries";

type Props = {
  handleCloseModal: () => void;
};

const CreateAssetSheet = React.forwardRef(
  (props: Props, ref: Ref<BottomSheetModalMethods>) => {
    const snapPoints = useMemo(() => ["88%", "88%"], []);
    const theme = useTheme();
    const [skipData, setSkipData] = useState(true);
    const desRef = React.useRef<any>();
    const { data: assetTypes, isLoading } = useGetAssetTypeQuery(
      {},
      {
        skip: skipData,
      }
    );

    const [dbAssetsTypes, setDbdbAssetsTypes] = useState<SelectItem[]>([]);

    const handleGetAlldbAssetsTypes = async () => {
      const dbAllAssetsTypes: SelectItem[] =
        (await getAllAssetTypes()) as SelectItem[];
      setDbdbAssetsTypes(dbAllAssetsTypes);
    };

    useEffect(() => {
      const checkConnectivityAndFetchData = async () => {
        const isConnected = await NetInfo.fetch().then(
          (state: NetInfoState) => state.isConnected
        );

        if (isConnected) {
          setSkipData(false);
        } else {
          handleGetAlldbAssetsTypes();
        }
      };

      checkConnectivityAndFetchData();
    }, []);

    useEffect(() => {
      if (assetTypes && assetTypes.length > 0) {
        insertMultipleAssetTypes(assetTypes);
        handleGetAlldbAssetsTypes();
      }
    }, [assetTypes]);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          onPress={props.handleCloseModal}
        />
      ),
      []
    );

    const { location } = useGPSLocation();

    const [createAsset, result] = useCreateAssetMutation();

    const handleCreateAsset = (values: FormikValues) => {
      const payload: CreateAssetData = {
        type: [
          {
            target_id: "asset",
          },
        ],
        title: [
          {
            value: values.assetName,
          },
        ],
        body: [
          {
            value: values.description,
          },
        ],
        field_asset_type: [
          {
            target_id: values.assetType,
          },
        ],
        field_location: [
          {
            value: `POINT(${location?.lon} ${location?.lat})`,
          },
        ],
      };

      const checkConnectivity = async () => {
        const isConnected = await NetInfo.fetch().then(
          (state: NetInfoState) => state.isConnected
        );

        const min = 4000;
        const max = 8000;

        const randomNum = Math.floor(Math.random() * (max - min + 1)) + min;

        const asset = {
          id: randomNum,
          title: values.assetName,
          runs: payload,
          is_synced: 0,
        };
        if (isConnected) {
          createAsset(payload);
        } else {
          insertSingleAsset(asset);
          props.handleCloseModal();
        }
      };
      checkConnectivity();
    };
    if (result.isSuccess) {
      props.handleCloseModal();
    }

    //handle input validation

    const [errors, setErrors] = useState({
      assetName: {
        error: false,
        message: "",
      },
    });

    return (
      <BottomSheetModal
        ref={ref}
        index={1}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        keyboardBehavior="fillParent"
      >
        <ScrollView
          contentContainerStyle={{
            backgroundColor: theme?.colors?.background,
            flex: 1,
            padding: 20,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {isLoading ? (
            <ActivityIndicator
              animating={true}
              color={theme?.colors?.primary}
            />
          ) : (
            <Formik
              initialValues={{
                assetName: "",
                description: "",
                assetType: dbAssetsTypes?.[0]?.value,
              }}
              validate={(values) => {
                if (values.assetName.length < 1) {
                  setErrors({
                    ...errors,
                    assetName: {
                      error: true,
                      message: "Asset name is required.",
                    },
                  });
                  return errors;
                }
                setErrors({
                  ...errors,
                  assetName: {
                    error: false,
                    message: "",
                  },
                });
              }}
              onSubmit={handleCreateAsset}
            >
              {({ handleChange, handleBlur, handleSubmit, values }) => (
                <>
                  <Text
                    variant="headlineMedium"
                    style={{ textAlign: "center", marginBottom: 16 }}
                  >
                    Create Asset
                  </Text>
                  <View style={{ marginBottom: 16 }}>
                    <TextInput
                      label={"Asset Name"}
                      placeholder="Asset Name"
                      mode="outlined"
                      onChangeText={handleChange("assetName")}
                      onBlur={handleBlur("assetName")}
                      value={values.assetName}
                      error={errors?.assetName.error}
                      render={
                        Platform.OS === "android"
                          ? undefined
                          : (innerProps) => (
                              <>
                                <BottomSheetTextInput
                                  {...(innerProps as any)}
                                />
                              </>
                            )
                      }
                    />
                    <View>
                      {errors?.assetName.error && (
                        <Text
                          variant={"labelMedium"}
                          style={{
                            color: "red",
                            paddingHorizontal: 4,
                            paddingTop: 4,
                          }}
                        >
                          {errors?.assetName.message}
                        </Text>
                      )}
                    </View>
                  </View>

                  <TouchableWithoutFeedback
                    onPress={() => desRef?.current?.focus()}
                  >
                    <View style={{ marginBottom: 16 }}>
                      <TextInput
                        label={"Description"}
                        ref={desRef}
                        placeholder="Description"
                        mode="outlined"
                        onChangeText={handleChange("description")}
                        onBlur={() => {
                          handleBlur("description");
                        }}
                        multiline={true}
                        numberOfLines={4}
                        value={values.description}
                        render={
                          Platform.OS === "android"
                            ? undefined
                            : (innerProps) => (
                                <BottomSheetTextInput
                                  {...(innerProps as any)}
                                />
                              )
                        }
                        style={{
                          minHeight: Platform.OS === "ios" ? 120 : 50,
                        }}
                      />
                    </View>
                  </TouchableWithoutFeedback>
                  <Text variant="bodyLarge">Select Asset Type</Text>
                  {isLoading ? (
                    <ActivityIndicator
                      animating={true}
                      style={{ paddingVertical: 20 }}
                    />
                  ) : (
                    <NativeSelect
                      onValueChange={(value, index) =>
                        handleChange("assetType")(value as string)
                      }
                      items={dbAssetsTypes as SelectItem[]}
                      value={values.assetType}
                    />
                  )}
                  <Button
                    mode="contained"
                    onPress={(e: any) => handleSubmit(e)}
                    style={{ marginTop: 16 }}
                    loading={result.isLoading}
                    disabled={result.isLoading || errors?.assetName.error}
                  >
                    Create
                  </Button>
                </>
              )}
            </Formik>
          )}
        </ScrollView>
      </BottomSheetModal>
    );
  }
);

export default CreateAssetSheet;

import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import React, { Ref, useCallback, useEffect, useMemo } from "react";
import { View } from "react-native";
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
  useCreateAssetRunMutation,
  useGetCategoryQuery,
} from "../../store/services/PhotoProjectApi";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { useDispatch } from "react-redux";
import { setSelectedCategory } from "../../store/slices/runConfigSlice";

type Props = {
  assetid: string;
  setSelectRun: (value: string) => void;
  handleCloseModal: () => void;
};

const CreateRunSheet = React.forwardRef(
  (props: Props, ref: Ref<BottomSheetModalMethods>) => {
    const snapPoints = useMemo(() => ["88%", "88%"], []);
    const theme = useTheme();

    const [createRun, result] = useCreateAssetRunMutation({});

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

    const { data: assetCategories, isLoading } = useGetCategoryQuery({});

    const selectedCategory = useSelector(
      (state: RootState) => state.runConfig.category.selectedCategory
    );

    const dispatch = useDispatch();

    const handleCreateAsset = (values: FormikValues) => {
      console.log("values", values, props.assetid, selectedCategory);
      createRun({
        assetId: props.assetid,
        category: selectedCategory as unknown as string,
        runName: values.runName,
      });
    };

    if (result.isSuccess) {
      props.handleCloseModal();
    }

    useEffect(() => {
      if (assetCategories) {
        dispatch(setSelectedCategory(assetCategories[0].value));
      }
    }, [assetCategories]);

    return (
      <BottomSheetModal
        ref={ref}
        index={1}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
      >
        <View
          style={{
            backgroundColor: theme?.colors?.background,
            flex: 1,
            padding: 20,
          }}
        >
          <Formik
            initialValues={{
              runName: "",
              category: selectedCategory,
            }}
            onSubmit={handleCreateAsset}
          >
            {({ handleChange, handleBlur, handleSubmit, values }) => (
              <View>
                <Text
                  variant="headlineMedium"
                  style={{ textAlign: "center", marginBottom: 16 }}
                >
                  Create Run
                </Text>
                <TextInput
                  label={"Run Name"}
                  placeholder="Run name"
                  mode="outlined"
                  onChangeText={handleChange("runName")}
                  onBlur={handleBlur("runName")}
                  value={values.runName}
                  style={{ marginBottom: 16 }}
                  render={(innerProps) => (
                    <BottomSheetTextInput {...(innerProps as any)} />
                  )}
                />

                <Text variant="bodyLarge">Select Run Category</Text>
                {isLoading ? (
                  <ActivityIndicator
                    animating={true}
                    style={{ paddingVertical: 20 }}
                  />
                ) : (
                  <NativeSelect
                    onValueChange={(value, index) => {
                      handleChange("category")(value as string);
                      dispatch(setSelectedCategory(value as string));
                    }}
                    items={assetCategories as SelectItem[]}
                    value={values.category}
                  />
                )}
                <Button
                  mode="contained"
                  onPress={(e: any) => handleSubmit(e)}
                  style={{ marginTop: 16 }}
                  loading={result.isLoading}
                  disabled={result.isLoading}
                >
                  Create
                </Button>
              </View>
            )}
          </Formik>
        </View>
      </BottomSheetModal>
    );
  }
);

export default CreateRunSheet;

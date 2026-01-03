import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../types";
import React, { FC, useEffect, useState } from "react";
import useAssetDetail from "../hooks/features/useAssetDetail";
import AssetDetails from "../components/AssetDetails";
import { ActivityIndicator, Text } from "react-native-paper";
import { BackHandler, Dimensions, View } from "react-native";

type AssetItemScreenProps = StackScreenProps<RootStackParamList, "AssetView">;

const AssetViewScreen: FC<AssetItemScreenProps> = (props) => {
  const {
    assetData,
    isLoadingAssets,
    assetImages,
    isLoadingImages,
    isAssetDataFetchSuccess,
    isCategoryFetchSuccess,
  } = useAssetDetail(props.route.params.asset.id);

  useEffect(() => {
    BackHandler.removeEventListener("hardwareBackPress", () => true);
  }, []);

  return (
    <>
      {isLoadingAssets || isLoadingImages ? (
        <View
          style={{
            display: "flex",
            height: Dimensions.get("screen").height,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator animating={true} />
        </View>
      ) : (
        <>
          {/* {isAssetDataFetchSuccess && isCategoryFetchSuccess ? ( */}
          <AssetDetails
            asset={{
              title: props.route.params.asset.title,
              gps: {
                latitude: assetData?.asset?.gps?.latitude,
                longitude: assetData?.asset?.gps?.longitude,
              },
              type: assetData?.asset?.type,
            }}
            imageGridProps={{
              images: assetImages || [],
              mode: "view",
              cols: 3,
              source: "db",
              meta: undefined,
            }}
            screenName={props?.route?.params?.screenName}
          />
          {/* ) : (
            <View
              style={{
                display: "flex",
                minHeight: Dimensions.get("screen").height * 0.2,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text>Failed to load asset details.</Text>
            </View>
          )} */}
        </>
      )}
    </>
  );
};

export default AssetViewScreen;

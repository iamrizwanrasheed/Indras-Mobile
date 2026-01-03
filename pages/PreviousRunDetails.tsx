import React from "react";
import { View } from "react-native";
import { ActivityIndicator, Text } from "react-native-paper";
import { StackScreenProps } from "@react-navigation/stack";
import { RootStackParamList } from "../types";
import AssetDetails from "../components/AssetDetails";
import useAssetDetail from "../hooks/features/useAssetDetail";
import usePreviousRuns from "../hooks/features/usePreviousRun";

type PreviousRunDetailsProps = StackScreenProps<
  RootStackParamList,
  "PreviousRunDetails"
>;

const PreviousRunDetails: React.FC<PreviousRunDetailsProps> = ({
  route: {
    params: { asset },
  },
}) => {
  const { assetData, isLoadingAssets } = useAssetDetail(asset.id);
  const { getPreviousRunById } = usePreviousRuns();
  const run = getPreviousRunById(asset.row_id);

  return (
    <>
      {isLoadingAssets ? (
        <View
          style={{
            width: "100%",
            height: "10%",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator animating={true} />
        </View>
      ) : (
        <>
          {run ? (
            <AssetDetails
              asset={{
                title: assetData.asset.title,
                gps: {
                  latitude: assetData.asset.gps.latitude,
                  longitude: assetData.asset.gps.longitude,
                },
                type: assetData.asset.type,
              }}
              imageGridProps={{
                images: run.images,
                mode: run.is_synced ? "view" : "edit",
                cols: 3,
                source: "db",
                date: run.savedAt,
                meta: {
                  rowId: asset.row_id,
                },
              }}
            />
          ) : (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                padding: 16,
              }}
            >
              <Text variant={"labelMedium"}>Failed to load Run</Text>
            </View>
          )}
        </>
      )}
    </>
  );
};

export default PreviousRunDetails;

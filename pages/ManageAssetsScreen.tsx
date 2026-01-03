import React, { useEffect, useRef } from "react";
import {
  Dimensions,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Avatar,
  Card,
  IconButton,
  Searchbar,
  Text,
  Button,
} from "react-native-paper";
import { RootStackParamList, SelectedAsset } from "../types";
import { StackScreenProps } from "@react-navigation/stack";
import {
  BottomSheetModal,
  BottomSheetModalProvider,
} from "@gorhom/bottom-sheet";
import CreateAssetSheet from "../components/BottomSheets/CreateAssetSheet";
import useAssetList from "../hooks/features/useAssetList";
import { useDebounce } from "@uidotdev/usehooks";
import { useCreateAssetMutation } from "../store/services/PhotoProjectApi";
import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { updateSingleAsset } from "../database/Queries";
import { Toast } from "react-native-toast-message/lib/src/Toast";
import { Alert } from "react-native";

type ManageAssetsScreenProps = StackScreenProps<
  RootStackParamList,
  "ManageAssets"
>;

const ManageAssetsScreen: React.FC<ManageAssetsScreenProps> = (props) => {
  const {
    navigation,
    route: {
      params: { isRecord },
    },
  } = props;

  const [text, setText] = React.useState("");
  const [filterAssets, setFilterAssets] = React.useState<any>([]);
  const {
    assets: assetData,
    isLoading,
    getAllAssetsFromDb,
    isSuccess,
    // searchByTitle,
    isUninitialized,
    refetch,
  } = useAssetList();
  const [assets, setAssets] = React.useState<any>([]);
  const handleListClick = (item: SelectedAsset) => {
    if (isRecord) {
      navigation.navigate("RecordAsset", { asset: item });
      return;
    }
    navigation.navigate("AssetView", {
      asset: {
        title: item.title,
        id: item.id,
      },
      screenName: "ManageAsset",
    });
  };

  const ref = useRef<BottomSheetModal>(null);

  const handleClickPlus = () => {
    ref.current?.present();
  };

  const handleCloseModal = async () => {
    const isConnected = await NetInfo.fetch().then(
      (state: NetInfoState) => state.isConnected
    );
    if (!isConnected) {
      getAllAssetsFromDb();
    }
    ref.current?.close();
  };

  useEffect(() => {
    setAssets(assetData);
    setFilterAssets(assetData);
  }, [assetData]);
  useEffect(() => {
    if (isRecord) {
      navigation.setOptions({ title: "Select Asset" });
    } else {
      navigation.setOptions({
        title: "Manage Assets",
        headerRight: () => <IconButton icon="plus" onPress={handleClickPlus} />,
      });
    }
  }, []);

  const debouncedSearchText = useDebounce(text, 300);
  useEffect(() => {
    if (debouncedSearchText.length > 0) {
      searchByTitle(debouncedSearchText);
    } else {
      searchByTitle("");
    }
  }, [debouncedSearchText]);

  const [createAsset, result] = useCreateAssetMutation();

  const handleSync = (id: string, is_synced: number, runs: any) => {
    const checkConnectivityAndFetchData = async () => {
      const isConnected = await NetInfo.fetch().then(
        (state: NetInfoState) => state.isConnected
      );

      if (isConnected) {
        updateSingleAsset({ id, is_synced, updated_id: parseInt(id) });

        createAsset(runs);
        // console.log(
        //   result.isSuccess,
        //   "rizwan",
        //   JSON.stringify(result, null, 2)
        // );
        if (result.isSuccess) {
          refetch();
        }
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "You are not conected to internet",
        });
      }
    };
    checkConnectivityAndFetchData();
  };

  const handleRefetch = () => {
    const checkConnectivityAndFetchData = async () => {
      const isConnected = await NetInfo.fetch().then(
        (state: NetInfoState) => state.isConnected
      );

      if (isConnected) {
        refetch();
      } else {
      }
    };
    checkConnectivityAndFetchData();
  };

  const searchByTitle = (text: string) => {
    const filteredAssets = assets?.filter((asset: any) =>
      asset?.title?.toLowerCase()?.includes(text.toLowerCase())
    );

    if (text == "") {
      setFilterAssets(assets);
    } else {
      setFilterAssets(filteredAssets as any);
    }
  };

  return (
    <SafeAreaView>
      <BottomSheetModalProvider>
        <View
          style={{
            paddingHorizontal: 20,
          }}
        >
          <Searchbar
            placeholder="Search"
            onChangeText={(query) => {
              setText(query);
            }}
            value={text}
            style={styles.searchButton}
          />
        </View>
        <ScrollView
          contentContainerStyle={{
            paddingBottom: Dimensions.get("screen").height * 0.2, // 20% of screen height
            minHeight: Dimensions.get("screen").height,
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={handleRefetch} />
          }
        >
          <View style={{ width: "100%" }}>
            {assets?.length ? (
              filterAssets.map((item: any) => {
                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => {
                      handleListClick(item);
                    }}
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "space-between",
                      marginRight: 15,
                    }}
                  >
                    <Card.Title
                      title={item.title}
                      style={{ width: "70%" }}
                      left={(props) => (
                        <Avatar.Icon {...props} icon="road-variant" />
                      )}
                    />
                    {/* {!item?.is_synced ? (
                      <Button
                        // {...props}
                        // loading={
                        //   uploading && Number(entityId) === item.row_id
                        // }
                        mode="outlined"
                        icon="upload"
                        style={{ width: 100, marginTop: 15, height: 43 }}
                        // disabled={uploading}
                        onPress={() => {
                          handleSync(item.id, 1, item.runs);
                        }}
                      >
                        sync
                      </Button>
                    ) : null} */}
                  </TouchableOpacity>
                );
              })
            ) : (
              <></>
            )}

            {isUninitialized && (
              <View
                style={{
                  display: "flex",
                  minHeight: Dimensions.get("screen").height * 0.2,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text>please wait...</Text>
              </View>
            )}

            <CreateAssetSheet ref={ref} handleCloseModal={handleCloseModal} />
          </View>
        </ScrollView>
      </BottomSheetModalProvider>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: Dimensions.get("screen").height,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    width: "100%",
    paddingStart: 20,
    paddingEnd: 20,
  },
  searchButton: {
    marginTop: 8,
    width: "100%",
    borderRadius: 50,
  },
});

export default ManageAssetsScreen;

import React, { useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity, Dimensions } from "react-native";
import {
  Avatar,
  Button,
  Card,
  IconButton,
  Menu,
  Text,
  Chip,
} from "react-native-paper";
import { useDispatch } from "react-redux";
import { AppDispatch, RootState } from "../store/store";
import { useSelector } from "react-redux";
import { loadOfflineAssets } from "../store/asyncThunks/AssetSaveOffline";
import type { OfflineAsset } from "../store/asyncThunks/AssetSaveOffline";
import {
  setAssetId,
  startUploading,
  uploadImages,
} from "../store/slices/uploadSlice";
import { ScrollView } from "react-native-gesture-handler";
import ConfirmModal from "../components/modals/ConfirmModal";
import { db } from "../database/Database";
import { Toast } from "react-native-toast-message/lib/src/Toast";
import { deleteImages } from "../file-system/FileSystem";
import usePreviousRuns from "../hooks/features/usePreviousRun";
import createRun from "../store/asyncThunks/CreateRun";
import { getAssetById, updateSingleAsset } from "../database/Queries";
import { useCreateAssetMutation } from "../store/services/PhotoProjectApi";
import { useKeepAwake } from "expo-keep-awake";

type Props = {
  navigation: any;
};

const FilterOptions = [
  {
    label: "All",
    value: "all",
  },
  {
    label: "Synced",
    value: "synced",
  },
  {
    label: "Not synced",
    value: "notSynced",
  },
];

const PreviousRunsScreen: React.FC<Props> = ({ navigation }) => {
  // Keep screen awake
  useKeepAwake();

  const dispatch = useDispatch<AppDispatch>();

  const { previousRuns: assets, filterBySynced } = usePreviousRuns();

  const uploading = useSelector(
    (state: RootState) => state.uploadAsset.isUploading
  );

  const assetId = useSelector((state: RootState) => state.createAsset);
  const [createAsset, result] = useCreateAssetMutation();

  const uploadStatus = useSelector((state: RootState) => state.uploadAsset);

  const entityId = useSelector(
    (state: RootState) => state.uploadAsset.entityId
  );

  const [asset, setAsset] = useState<OfflineAsset>();

  const handleSyncCloud = async (asset: OfflineAsset) => {
    const copyAssets: OfflineAsset = { ...asset } as any;
    const dbAsset: any = await getAssetById(parseInt(asset.id));

    console.log("Asset: ", asset);
    console.log("dbAsset: ", dbAsset);

    if (!dbAsset?.is_synced) {
      createAsset(dbAsset?.runs);
    } else {
      dispatch(setAssetId(copyAssets.id));
      dispatch(startUploading());
      dispatch(
        createRun({
          row_id: copyAssets.row_id,
          assetId: Math.floor(+copyAssets.id).toString(),
          runName: copyAssets.runname,
          category: copyAssets.categoryId,
          onSuccess: (runId, dispatcher: any) => {
            dispatcher(
              uploadImages({
                assetId: Math.floor(+copyAssets.id).toString(),
                images: copyAssets.images,
                runId: runId,
                category: copyAssets.categoryId,
                row_id: copyAssets.row_id,
              })
            );
          },
        })
      );
    }
  };

  const [selectedDeleteItem, setSelectedDeleteItem] =
    React.useState<null | OfflineAsset>(null);
  const [showDeleteModal, setShowDeleteModal] = React.useState(false);

  const toggleDeleteModal = () => {
    setShowDeleteModal((prevState) => !prevState);
  };

  const handleDeleteModalDismiss = () => {
    toggleDeleteModal();
    setSelectedDeleteItem(null);
  };

  function handleDeleteAsset(item: OfflineAsset) {
    setSelectedDeleteItem(item);
    toggleDeleteModal();
  }

  useEffect(() => {
    if (result.isSuccess) {
      const newId = assetId.assetId as any;
      console.log("new id1111", newId, asset?.id);
      if (newId) {
        console.log("New NEW ID: ", newId);

        updateSingleAsset({
          id: asset?.id ? Math.floor(+asset?.id).toString() : "",
          is_synced: 1,
          updated_id: newId,
        });

        dispatch(setAssetId(newId));
        dispatch(startUploading());
        dispatch(
          createRun({
            row_id: asset?.row_id || 0,
            assetId: newId,
            runName: asset?.runname || "",
            category: asset?.categoryId || "",
            onSuccess: (runId, dispatcher: any) => {
              dispatcher(
                uploadImages({
                  assetId: newId,
                  images: asset?.images || [],
                  runId: runId,
                  category: asset?.categoryId || "",
                  row_id: asset?.row_id || 0,
                })
              );
            },
          })
        );
      }
    }
  }, [assetId.assetId]);

  async function deleteAsset(run: OfflineAsset) {
    try {
      await deleteImages(run.images);
      db.transaction((tx) => {
        tx.executeSql(
          `DELETE FROM previous_runs WHERE id = ?`,
          [run.row_id],
          async (tx, results) => {
            if (results.rowsAffected > 0) {
              dispatch(loadOfflineAssets());
              Toast.show({
                type: "success",
                text1: "Success",
                text2: "Run deleted successfully",
                visibilityTime: 1000,
              });
              setSelectedDeleteItem(null);
            } else {
              Toast.show({
                type: "error",
                text1: "Error",
                text2: "Error deleting run",
                visibilityTime: 1000,
              });
            }
          }
        );
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Error deleting run",
        visibilityTime: 1000,
      });
    }
  }

  const handleOnConfirm = async () => {
    await deleteAsset(selectedDeleteItem as OfflineAsset);
    handleDeleteModalDismiss();
  };

  const handleListClick = (item: OfflineAsset) => {
    navigation.navigate("PreviousRunDetails", {
      asset: item,
    });
  };

  const [visible, setVisible] = React.useState(false);
  const [selectedFilter, setSelectedFilter] =
    React.useState<string>("Not synced");
  const openMenu = () => setVisible(true);

  const closeMenu = () => setVisible(false);

  function isUploading(
    uploading: boolean,
    entityId: string | null,
    row_id: number
  ) {
    if (!entityId) {
      return false;
    }
    return uploading && Number(entityId) === row_id;
  }

  return (
    <View style={styles.container}>
      <ConfirmModal
        visible={showDeleteModal}
        title="Delete Run"
        description="Are you sure you want to delete this run?"
        onDismiss={handleDeleteModalDismiss}
        dialogActions={
          <>
            <Button onPress={handleDeleteModalDismiss}>Cancel</Button>
            <Button onPress={handleOnConfirm}>Delete</Button>
          </>
        }
      />
      <View
        style={{
          width: "100%",
          paddingTop: 10,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text>
          Showing {assets.length} {assets.length === 1 ? "run" : "runs"}
        </Text>
        <Menu
          contentStyle={{ marginTop: 50 }}
          visible={visible}
          onDismiss={closeMenu}
          anchor={
            <View
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Chip mode={"outlined"}>Filtered by: {selectedFilter}</Chip>
              <IconButton
                mode={"contained-tonal"}
                icon="chevron-down"
                onPress={openMenu}
              />
            </View>
          }
        >
          {FilterOptions.map((item, index) => (
            <Menu.Item
              key={`${item.value}-${index}`}
              onPress={() => {
                setSelectedFilter(item.label);
                filterBySynced(item.value);
                closeMenu();
              }}
              trailingIcon={selectedFilter === item.label ? "check-circle" : ""}
              title={item.label}
            />
          ))}
        </Menu>
      </View>
      <ScrollView
        style={{
          width: "100%",
        }}
        contentContainerStyle={{
          paddingBottom: 0.2 * Dimensions.get("screen").height, // 20% of screen height
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: "100%" }}>
          {assets.length ? (
            assets?.map((item, index) => (
              <TouchableOpacity
                key={`${item.id}-${index}`}
                style={{
                  width: "100%",
                }}
                onPress={() => handleListClick(item as any)}
              >
                <Card
                  elevation={0}
                  style={{ marginVertical: 10, width: "100%" }}
                >
                  <Card.Title
                    title={item.title}
                    subtitle={item.runname}
                    left={(props) => (
                      <Avatar.Icon {...props} icon="cloud-alert" />
                    )}
                    right={(props) => (
                      <View
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "center",
                          marginEnd: 10,
                        }}
                      >
                        {!item.is_synced ? (
                          <Button
                            {...props}
                            loading={
                              uploading && Number(entityId) === item.row_id
                            }
                            mode="outlined"
                            icon="upload"
                            // disabled={uploading}
                            onPress={() => {
                              handleSyncCloud(item as any);
                              setAsset(item);
                            }}
                          >
                            {isUploading(
                              uploading,
                              uploadStatus.entityId,
                              item.row_id
                            )
                              ? `uploading ${uploadStatus.imageUpload.currentImage}/${uploadStatus.imageUpload.totalImages}`
                              : "sync"}
                          </Button>
                        ) : (
                          <IconButton
                            {...props}
                            mode="contained"
                            iconColor="green"
                            icon="check-circle"
                          />
                        )}
                        {item.is_synced && (
                          <IconButton
                            {...props}
                            mode="contained"
                            iconColor="red"
                            disabled={uploading}
                            icon="delete"
                            onPress={() =>
                              handleDeleteAsset(item as OfflineAsset)
                            }
                          />
                        )}
                      </View>
                    )}
                  />
                </Card>
              </TouchableOpacity>
            ))
          ) : (
            <View
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: 200,
              }}
            >
              <Text variant="headlineMedium">No previous runs found</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    width: "100%",
    paddingStart: 20,
    paddingEnd: 20,
  },
});

export default PreviousRunsScreen;

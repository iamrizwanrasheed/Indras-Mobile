import { createAsyncThunk } from "@reduxjs/toolkit";
import { db } from "../../database/Database";
import { CapturedImage } from "../../pages/RecordScreen";
import { CreateAssetResponse } from "../services/types";
import { moveImagesToPermanentStorage } from "../../file-system/FileSystem";
import { setOfflineAssets } from "../slices/offlineAssetSlice";
import { Toast } from "react-native-toast-message/lib/src/Toast";

export type OfflineAsset = {
  id: string;
  title: string;
  categoryId: string;
  images: CapturedImage[];
  extraData?: CreateAssetResponse | null;
  savedAt: string;
  runname: string;
  runId: string | null;
  is_synced: boolean;
  row_id: number;
};

type SaveOfflineAssetProps = {
  asset: {
    id: string;
    title: string;
    categoryId: string;
    images: CapturedImage[] | [];
    extraData?: CreateAssetResponse | null;
    savedAt: string;
    runname: string;
    runId: string | null;
  };
  onSuccess: (insertId: number | undefined) => void;
};

export const saveOfflineAsset = createAsyncThunk(
  "offlineAsset/saveOfflineAsset",
  async (data: SaveOfflineAssetProps, { dispatch }) => {
    try {
      const { asset } = data;
      const movedImages = await moveImagesToPermanentStorage(asset.images);

      db.transaction((tx) => {
        tx.executeSql(
          "INSERT INTO previous_runs (api_source_id, date, category_id, images, asset_name, run_name, run_id) VALUES (?, ?, ?, ?, ?, ?, ?);",
          [
            asset.id,
            asset.savedAt,
            asset.categoryId,
            JSON.stringify(movedImages),
            asset.title,
            asset.runname,
            asset.runId,
          ],
          async (_, { insertId }) => {
            console.log(
              "Inserted into previous_runs with ID:",
              insertId,
              asset.title,
              asset.runname
            );
            dispatch(loadOfflineAssets());
            // Toast.show({
            //   type: "success",
            //   text1: "Asset saved",
            //   text2: "Asset saved successfully",
            // });
            data.onSuccess(insertId);
          }
        );
      });
    } catch (error) {
      console.log("Error:", error);
    }
  }
);

export const loadOfflineAssets = createAsyncThunk(
  "offlineAsset/loadOfflineAssets",
  async (_, { dispatch }) => {
    try {
      let assets: OfflineAsset[] = [];
      return db.transaction(
        (tx) => {
          tx.executeSql(
            "SELECT * FROM previous_runs ORDER BY is_synced ASC, date DESC;",
            [],

            (_, { rows }) => {
              const rowsLength = rows.length;
              for (let i = 0; i < rowsLength; i++) {
                const row = rows.item(i);

                const asset: any = {
                  id: row.api_source_id,
                  title: row.asset_name,
                  categoryId: row.category_id,
                  images: JSON.parse(row.images),
                  savedAt: row.date,
                  runname: row.run_name,
                  runId: row.run_id ? row.run_id.toString() : null,
                  row_id: row.id,
                  is_synced: row.is_synced == 1,
                };
                assets.push(asset);
              }
            }
          );
        },
        (error) => {
          return [];
        },
        () => {
          dispatch(setOfflineAssets(assets));

          return assets;
        }
      );
    } catch (error) {
      return [];
    }
  }
);

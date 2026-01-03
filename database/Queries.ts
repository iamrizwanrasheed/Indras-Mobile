import { db } from "./Database";
import { CapturedImage } from "../pages/RecordScreen";
import { SQLError, SQLStatementCallback } from "expo-sqlite";

export const updateRunId = async (row_id: string, runId: string) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "UPDATE previous_runs SET run_id = ? WHERE id = ?",
        [runId, row_id],
        (txObj, resultSet) => {
          resolve(true);
        }
      );
    });
  });
};

export const getPreviousRun = async (assetId: string, runId: string) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT * FROM previous_runs WHERE api_source_id = ? AND run_id = ?",
        [assetId, runId],
        (txObj, resultSet) => {
          resolve(resultSet.rows.item(0));
        }
      );
    });
  });
};

export const getImagesByAssetId = async (assetId: string) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT images FROM previous_runs WHERE api_source_id = ?",
        [assetId],
        (txObj, resultSet) => {
          const images: any = [];
          const rowsLength = resultSet.rows.length;
          for (let i = 0; i < rowsLength; i++) {
            const row = resultSet.rows.item(i);
            JSON.parse(row.images).forEach((image: any) => {
              images.push(image);
            });
          }
          resolve(images);
        }
      );
    });
  });
};

export const updateImageTreatments = async ({
  row_id,
  images,
}: {
  row_id: number;
  images: CapturedImage[];
}) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "UPDATE previous_runs SET images = ? WHERE id = ?",
        [JSON.stringify(images), row_id],
        (txObj, resultSet) => {
          resolve(true);
        }
      );
    });
  });
};

//get images by row id

export const getImagesByRowId = async (rowId: string) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT images FROM previous_runs WHERE id = ?",
        [rowId],
        (txObj, resultSet) => {
          const images: any = [];
          const rowsLength = resultSet.rows.length;
          for (let i = 0; i < rowsLength; i++) {
            const row = resultSet.rows.item(i);
            JSON.parse(row.images).forEach((image: any) => {
              images.push(image);
            });
          }
          resolve(images);
        }
      );
    });
  });
};

export const insertMultipleAssets = async (
  assets: Array<{ id: number; title: string; runs: any }>
) => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        // First, clear the assets table
        tx.executeSql(
          "DELETE FROM assets where is_synced = 1",
          [],
          undefined,
          (txObj, error) => {
            console.error("Error deleting assets:", error);
            return false;
          }
        );

        assets.forEach((asset) => {
          tx.executeSql(
            "INSERT INTO assets (id, title, runs) VALUES (?, ?, ?)",
            [asset.id, asset.title, JSON.stringify(asset.runs)],
            undefined,
            (txObj, error) => {
              console.error("Error inserting asset:", error);
              return false;
            }
          );
        });
      },
      (error) => {
        reject(error);
      },
      () => {
        resolve(true);
      }
    );
  });
};

export const insertSingleAsset = async (asset: {
  id: number;
  title: string;
  runs: any;
  is_synced: number;
}) => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          "INSERT INTO assets (id, title, runs, is_synced) VALUES (?, ?, ?, ?)",
          [asset.id, asset.title, JSON.stringify(asset.runs), asset.is_synced],
          undefined,
          (txObj, error) => {
            console.error("Error inserting asset:", error);
            return false;
          }
        );
      },
      (error) => {
        reject(error);
      },
      () => {
        resolve(true);
      }
    );
  });
};

export const updateSingleAsset = async (asset: {
  id: string;
  is_synced: number;
  updated_id: number|null;
}) => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          "UPDATE assets SET is_synced = ?, id = ? WHERE id = ?",
          [asset.is_synced, asset.updated_id, asset.id],
          undefined,
          (txObj, error) => {
            console.error("Error updating asset:", error);
            return false;
          }
        );
      },
      (error) => {
        reject(error);
      },
      () => {
        resolve(true);
      }
    );
  });
};

export const getAllAssets = async () => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT * FROM assets",
        [],
        (txObj, resultSet) => {
          const assets = [];
          for (let i = 0; i < resultSet.rows.length; i++) {
            const row = resultSet.rows.item(i);
            assets.push({
              ...row,
              runs: JSON.parse(row.runs),
            });
          }
          resolve(assets);
        },
        (txObj, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
};

//delete all previous runs

export const deletePreviousRuns = async () => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "DELETE FROM previous_runs;",
        [],
        (txObj, resultSet) => {
          resolve(true);
        },
        (error) => {
          console.log("Error:", error);
          reject(error);
          return false;
        }
      );
    });
  });
};

export const getAssetById = async (id: number) => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT * FROM assets WHERE id = ?",
        [id],
        (txObj, resultSet) => {
          if (resultSet.rows.length > 0) {
            const asset = resultSet.rows.item(0);
            resolve({
              ...asset,
              runs: JSON.parse(asset.runs),
            });
          } else {
            resolve(null);
          }
        },
        (txObj, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
};

export const insertMultipleCategories = async (
  categories: Array<{ label: string; value: string }>
) => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        // First, clear the assets table
        tx.executeSql(
          "DELETE FROM categories",
          [],
          undefined,
          (txObj, error) => {
            console.error("Error deleting categories:", error);
            return false;
          }
        );

        categories.forEach((category) => {
          tx.executeSql(
            "INSERT INTO categories ( label, value) VALUES (?, ?)",
            [category.label, category.value],
            undefined,
            (txObj, error) => {
              console.error("Error inserting categories:", error);
              return false;
            }
          );
        });
      },
      (error) => {
        reject(error);
      },
      () => {
        resolve(true);
      }
    );
  });
};

export const getAllCategories = async () => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT * FROM categories",
        [],
        (txObj, resultSet) => {
          const categories = [];
          for (let i = 0; i < resultSet.rows.length; i++) {
            const row = resultSet.rows.item(i);
            categories.push({
              ...row,
            });
          }
          resolve(categories);
        },
        (txObj, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
};

export const insertMultipleAssetTypes = async (
  assetTypes: Array<{ label: string; value: string }>
) => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        // First, clear the assets table
        tx.executeSql(
          "DELETE FROM assetTypes",
          [],
          undefined,
          (txObj, error) => {
            console.error("Error deleting assetTypes:", error);
            return false;
          }
        );

        assetTypes.forEach((assetType) => {
          tx.executeSql(
            "INSERT INTO assetTypes ( label, value) VALUES (?, ?)",
            [assetType.label, assetType.value],
            undefined,
            (txObj, error) => {
              console.error("Error inserting assetTypes:", error);
              return false;
            }
          );
        });
      },
      (error) => {
        reject(error);
      },
      () => {
        resolve(true);
      }
    );
  });
};

export const getAllAssetTypes = async () => {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT * FROM assetTypes",
        [],
        (txObj, resultSet) => {
          const assetTypes = [];
          for (let i = 0; i < resultSet.rows.length; i++) {
            const row = resultSet.rows.item(i);
            assetTypes.push({
              ...row,
            });
          }
          resolve(assetTypes);
        },
        (txObj, error) => {
          reject(error);
          return false;
        }
      );
    });
  });
};

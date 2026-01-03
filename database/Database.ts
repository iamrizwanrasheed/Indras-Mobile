import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("assets.db");

const initializeDatabase = async () => {
  return new Promise((resolve: any, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS previous_runs (
          id INTEGER PRIMARY KEY NOT NULL,
          api_source_id INTEGER,
          date TEXT,
          category_id TEXT,
          images TEXT,
          asset_name TEXT,
          run_name TEXT,
          run_id INTEGER,
          asset_type TEXT,
          is_synced INTEGER DEFAULT 0
        );`
        );

        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS assets (
          id INTEGER PRIMARY KEY NOT NULL,
          title TEXT,
          runs TEXT
        );`
        );

        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS categories (
          label TEXT,
          value TEXT
        );`
        );

        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS assetTypes (
          label TEXT,
          value TEXT
        );`
        );

        tx.executeSql(
          `SELECT sql FROM sqlite_master WHERE type='table' AND name='assets';`,
          [],
          (tx, results) => {
            const createStatement = results.rows.item(0).sql;
            if (!createStatement.includes("is_synced")) {
              tx.executeSql(
                `ALTER TABLE assets ADD COLUMN is_synced INTEGER DEFAULT 1;`
              );
            }
          },
          (error) => {
            console.log("Error checking table schema", error);
            return false;
          }
        );
      },
      reject,
      resolve
    );
  });
};

export { initializeDatabase, db };

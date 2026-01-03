import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  AssetResponse,
  AssetType,
  AssetTypeResponse,
  AuthResponse,
  CreateAssetData,
  CreateAssetResponse,
  CreateRunRequest,
  CreateRunResponse,
} from "./types";

import { login } from "../slices/authSlice";
import AppStorage from "../../storage/AppStorage";
import { Toast } from "react-native-toast-message/lib/src/Toast";
import { setRunId, uploadImages } from "../slices/uploadSlice";
import { setAssetId } from "../slices/createAssetSlice";
import { getPreviousRun, updateRunId } from "../../database/Queries";
import { setSelectedRun } from "../slices/runConfigSlice";
import AppFetchBase from "./AppFetchBase";
import { AssetDetailProps } from "../../components/AssetDetails";

export const photoProjectApi = createApi({
  reducerPath: "photoProjectApi",
  tagTypes: ["auth", "assets", "assetDetails"],
  baseQuery: AppFetchBase,
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, { name: string; pass: string }>({
      query: (credentials) => ({
        url: "user/login?_format=json",
        method: "POST",
        body: credentials,
        providesTags: ["auth"],
        credentials: "omit",
      }),
      onQueryStarted: async (id, { dispatch, queryFulfilled }) => {
        try {
          const result = await queryFulfilled;
          if (result.data.current_user) {
            const tokenData = {
              csrf_token: result.data.csrf_token,
              logout_token: result.data.logout_token,
              access_token: result.data.access_token,
            };
            await AppStorage.save({
              key: "auth-token",
              data: tokenData,
            });
            await AppStorage.save({
              key: "current-user",
              data: result.data.current_user,
            });
            dispatch(login(result.data.current_user));
          }
        } catch (response: any | unknown) {
          Toast.show({
            type: "error",
            text1: "Error",
            text2: response.error?.data?.message || "Something went wrong",
          });
        }
      },
    }),
    getAssetType: builder.query({
      query: () => ({
        url: "rest/get_terms/asset_type",
      }),
      transformResponse: (response: AssetTypeResponse) => {
        return response.map((asset: AssetType) => ({
          label: asset.name,
          value: asset.tid,
        }));
      },
    }),
    getCategory: builder.query({
      query: () => ({
        url: "rest/get_terms/category",
      }),
      transformResponse: (response: AssetTypeResponse) => {
        return response.map((asset: AssetType) => ({
          label: asset.name,
          value: asset.tid,
        }));
      },
    }),
    getTreatments: builder.query({
      query: () => ({
        url: "rest/get_terms/treatments",
      }),
      transformResponse: (response: AssetTypeResponse) => {
        return [
          {
            id: 1,
            name: "Treatments",
            children: response.map((treatment: AssetType) => ({
              id: treatment.tid,
              name: treatment.name,
            })),
          },
        ];
      },
    }),
    getListOfAssets: builder.query({
      query: () => ({
        url: "rest/get_assets",
      }),
      providesTags: ["assets"],
      transformResponse: (response: AssetResponse) => {
        return Object.keys(response)
          .map((key: string) => {
            return {
              id: response[key][0].assetid,
              title: key,
              runs: response[key]
                .map((run: any) => ({
                  id: run.runid,
                  runName: run.runname,
                  category: run.category,
                }))
                .filter((item: any) => item.id !== ""),
            };
          })
          .sort((a, b) => {
            if (a.title.toLowerCase() < b.title.toLowerCase()) {
              return -1;
            }
            if (a.title.toLowerCase() > b.title.toLowerCase()) {
              return 1;
            }
            return 0;
          });
      },
    }),
    getSingleAsset: builder.query({
      query: (id: string) => ({
        url: `node/${id}?_format=json`,
      }),
      providesTags: ["assetDetails"],
      transformResponse: (response: CreateAssetResponse) => {
        const transformedResponse: Omit<AssetDetailProps, "imageGridProps"> = {
          asset: {
            title: response.title[0].value,
            type: String(response.field_asset_type[0]?.target_id),
            gps: {
              latitude: response.field_location[0]?.lat,
              longitude: response.field_location[0]?.lon,
            },
          },
        };
        return transformedResponse;
      },
    }),
    createAsset: builder.mutation<CreateAssetResponse, CreateAssetData>({
      query: (data) => ({
        url: "node?_format=json",
        method: "POST",
        body: data,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }),
      onQueryStarted: async (id, { dispatch, queryFulfilled }) => {
        try {
          const result = await queryFulfilled;
          const value = result?.data?.nid[0]?.value;
          dispatch(setAssetId(+value));
        } catch (error: any) {
          if (error.error?.data?.message) {
            return Toast.show({
              type: "error",
              text1: "Error",
              text2: error.error?.data?.message || "Something went wrong",
            });
          }
          Toast.show({
            type: "error",
            text1: "Error",
            text2: error?.data?.message || "Something went wrong",
          });
        }
      },

      invalidatesTags: ["assets"],
    }),
    createRun: builder.mutation<CreateRunResponse, CreateRunRequest>({
      query: (data) => {
        const payload = new FormData();
        payload.append("assetid", data.assetId.toString());
        payload.append("category", data.category.toString());
        payload.append("runname", data.runName);
        return {
          url: "rest/groupassets/createasset",
          method: "POST",
          body: payload,
          headers: {
            "Content-Type": "multipart/form-data",
          },
          formData: true,
        };
      },
      onQueryStarted: async (id, { dispatch, queryFulfilled }) => {
        try {
          const result: any = await queryFulfilled;
          if (result.data["runid:"]) {
            const requestData = result.meta?.request;
            const formData = requestData?._bodyFormData;
            const formParts = formData._parts;
            const assetId = formParts[0][1];
            await updateRunId(assetId, result.data["runid:"]);
            dispatch(setRunId({ runId: result.data["runid:"] }));
            const data: any = await getPreviousRun(
              assetId,
              result.data["runid:"]
            );
            const images = await JSON.parse(data.images);

            await dispatch(
              uploadImages({
                images,
                assetId: data.api_source_id,
                runId: data.run_id,
                category: data.category_id,
                row_id: data.id,
              })
            );
          }
        } catch (response: any | unknown) {
          Toast.show({
            type: "error",
            text1: "Error",
            text2: response.error?.data?.message || "Something went wrong",
          });
        }
      },
    }),
    createAssetRun: builder.mutation<CreateRunResponse, CreateRunRequest>({
      query: (data) => {
        const payload = new FormData();
        payload.append("assetid", data.assetId.toString());
        payload.append("category", data.category.toString());
        payload.append("runname", data.runName);
        return {
          url: "rest/groupassets/createasset",
          method: "POST",
          body: payload,
          headers: {
            "Content-Type": "multipart/form-data",
          },
          formData: true,
        };
      },
      onQueryStarted: async (id, { dispatch, queryFulfilled }) => {
        try {
          const result = await queryFulfilled;
          if (result.data["runid:"]) {
            dispatch(setSelectedRun(result.data["runid:"]));
          }
        } catch (error: any) {
          Toast.show({
            type: "error",
            text1: "Error",
            text2: error?.data?.message || "Something went wrong",
          });
        }
      },
      invalidatesTags: ["assets"],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetAssetTypeQuery,
  useGetTreatmentsQuery,
  useGetCategoryQuery,
  useGetListOfAssetsQuery,
  useGetSingleAssetQuery,
  useCreateAssetMutation,
  useCreateRunMutation,
  useCreateAssetRunMutation,
} = photoProjectApi;

export default photoProjectApi;

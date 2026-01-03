import {
  BaseQueryFn,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { Mutex } from "async-mutex";
import { logout } from "../slices/authSlice";
import AppStorage from "../../storage/AppStorage";
import * as NavigationService from "../../NavigationService";

const baseUrl = `https://dam.indras.com.au/`;
// const baseUrl = `https://photoproject.digital8.agency/`;

// Create a new mutex
const mutex = new Mutex();

const baseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: async (headers, { getState, endpoint }) => {
    if (endpoint !== "login") {
      try {
        headers.set("Content-Type", "application/json");
        const tokens = await AppStorage.load({
          key: "auth-token",
        });
        // console.log("tokens", tokens);
        if (tokens) {
          headers.set("X-CSRF-Token", tokens.csrf_token);
          headers.set("Authorization", `Bearer ${tokens.access_token}`);
        }
      } catch (err) {
        //do nothing when there is no auth-token

        if (JSON.stringify(err).includes("ExpiredError")) {
          NavigationService.navigate("Login");
        }
        console.log(JSON.stringify(err));
        return headers;
      }
    }
    return headers;
  },
});

const AppFetchBase: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  // wait until the mutex is available without locking it
  await mutex.waitForUnlock();

  let result = await baseQuery(args, api, extraOptions);

  if (result.error?.status === 403) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        const tokens = await AppStorage.load({
          key: "auth-token",
        });
        const refreshResult: any = await baseQuery(
          {
            url: "jwt/token",
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + tokens.access_token,
            },
          },
          api,
          extraOptions
        );

        if (refreshResult.data && refreshResult.data.token && tokens) {
          await AppStorage.save({
            key: "auth-token",
            data: {
              ...tokens,
              access_token: refreshResult.data.token,
            },
          });
          result = await baseQuery(args, api, extraOptions);
        } else {
          api.dispatch(logout());
        }
      } catch (err) {
        api.dispatch(logout());
      } finally {
        release();
      }
    }
    NavigationService.navigate("Login");
  }

  return result;
};

export default AppFetchBase;

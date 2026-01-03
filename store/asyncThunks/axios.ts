import Axios from "axios";
import AppStorage from "../../storage/AppStorage";
import * as NavigationService from "../../NavigationService";

const axiosInstance = Axios.create({
  baseURL: "https://dam.indras.com.au/", //"https://photoproject.digital8.agency/",
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(async (config) => {
  try {
    const tokens = await AppStorage.load({
      key: "auth-token",
    });

    if (tokens) {
      config.headers["X-CSRF-Token"] = tokens.csrf_token;
      config.headers["Authorization"] = `Bearer ${tokens.access_token}`;
    }

    config.withCredentials = false;
    config.headers.Cookie = "";
  } catch (err) {
    // do nothing when token is not found
    console.log(err, "ERROR FOUND HERE");

    return config;
  }
  return config;
});

export default axiosInstance;

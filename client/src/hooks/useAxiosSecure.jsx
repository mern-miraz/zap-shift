import axios from "axios";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "./useAuth";

const axiosSecure = axios.create({ baseURL: "http://localhost:5000" });

const useAxiosSecure = () => {
  const { user, logOutUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const requestInterceptor = axiosSecure.interceptors.request.use(
      (config) => {
        if (user?.accessToken) {
          config.headers.Authorization = `Bearer ${user.accessToken}`;
        }
        return config;
      },
    );

    const responseInterceptor = axiosSecure.interceptors.response.use(
      (response) => {
        return response;
      },
      async (error) => {
        console.log("Error in useAxiosSecure", error);
        const status = error.response?.status;

        // if (status === 401) {
        //   return await logOutUser()
        //     .then(() => {
        //       navigate("/login");
        //     })
        //     .catch(() => {}); // Firebase logout
        // }

        if (status === 403) {
          return navigate("/forbidden");
        }

        return Promise.reject(error);
      },
    );

    return () => {
      axiosSecure.interceptors.request.eject(requestInterceptor);
      axiosSecure.interceptors.response.eject(responseInterceptor);
    };
  }, [user, navigate, logOutUser]);

  return axiosSecure;
};

export default useAxiosSecure;

import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "./useAxiosSecure";

const useUserRole = () => {
  const axiosSecure = useAxiosSecure();

  const { data = {}, isLoading } = useQuery({
    queryKey: ["user-role"],

    queryFn: async () => {
      const res = await axiosSecure.get("/users/role");

      return res.data;
    },
  });

  return {
    role: data.role,
    roleLoading: isLoading,
  };
};

export default useUserRole;

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";

const UserRow = ({ user }) => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (role) => {
      const res = await axiosSecure.patch(`/users/${user._id}/role`, { role });

      return res.data;
    },

    onSuccess: () => {
      Swal.fire({
        icon: "success",
        title: "Role Updated",
      });

      queryClient.invalidateQueries({
        queryKey: ["search-user"],
      });
    },
  });

  const handleRole = () => {
    const role = user.role === "admin" ? "user" : "admin";

    mutation.mutate(role);
  };

  return (
    <tr>
      <td>{user.email}</td>

      <td>{new Date(user.created_at).toLocaleDateString()}</td>

      <td>{user.role}</td>

      <td>
        <button
          onClick={handleRole}
          className={`btn btn-sm ${
            user.role === "admin" ? "btn-error" : "btn-success"
          }`}
        >
          {user.role === "admin" ? "Remove Admin" : "Make Admin"}
        </button>
      </td>
    </tr>
  );
};

export default UserRow;

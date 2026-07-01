import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounce } from "use-debounce";

import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import UserRow from "./UserRow";

const MakeAdmin = () => {
  const axiosSecure = useAxiosSecure();

  const [search, setSearch] = useState("");

  // Wait 500ms after user stops typing
  const [debouncedSearch] = useDebounce(search, 500);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["search-user", debouncedSearch],

    // Don't search if input is empty
    enabled: debouncedSearch.trim().length > 0,

    queryFn: async () => {
      const res = await axiosSecure.get(
        `/users/search?email=${debouncedSearch}`,
      );

      return res.data;
    },
  });

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-3xl font-bold mb-8">Make Admin</h2>

      <input
        type="text"
        placeholder="Search user by email..."
        className="input input-bordered w-full mb-8"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {isLoading && (
        <span className="loading loading-spinner loading-md"></span>
      )}

      {/* Show table only if there are results */}
      {users.length > 0 && (
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Created</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <UserRow key={user._id} user={user} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* No result */}
      {!isLoading && debouncedSearch && users.length === 0 && (
        <div className="text-center py-10">
          <p className="text-gray-500">No user found.</p>
        </div>
      )}
    </div>
  );
};

export default MakeAdmin;

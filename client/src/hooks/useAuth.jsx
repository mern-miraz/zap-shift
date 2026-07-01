import { use } from "react";
import { AuthContext } from "../context/auth/AuthContext";

export const useAuth = () => use(AuthContext);

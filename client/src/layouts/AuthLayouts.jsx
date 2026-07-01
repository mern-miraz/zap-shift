import { Outlet } from "react-router";
import authImage from "../assets/authImage.png";
import Logo from "../shared/header/Logo";

const AuthLayouts = () => {
  return (
    <div>
      <div className="bg-base-200">
        <Logo />
        <div className="hero-content flex-col lg:flex-row-reverse">
          <div className="flex-1">
            <img src={authImage} className=" rounded-lg shadow-2xl" />
          </div>
          <div className="flex-1">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayouts;

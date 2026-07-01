import { Link } from "react-router";
import logo from "../../assets/logo.png";
const Logo = ({ children }) => {
  return (
    <div className="flex items-end">
      <img className="" src={logo} alt="Zap Shift" />
      <Link
        to="/"
        className={`${children} font-extrabold text-3xl  -mb-1 -ms-2`}
      >
        ZapShift
      </Link>
    </div>
  );
};

export default Logo;

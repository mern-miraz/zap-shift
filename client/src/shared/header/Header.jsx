import { useState } from "react";
import { Link, NavLink } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import Logo from "./Logo";

const Header = () => {
  const { user, loading, logOutUser } = useAuth();
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  // console.log("User", user.photoURL);

  const handleLogout = async () => {
    try {
      await logOutUser();
    } catch (err) {
      console.log(err);
    }
  };

  const navLinks = (
    <>
      <li onClick={closeMenu}>
        <NavLink to="#">Services</NavLink>
      </li>
      <li onClick={closeMenu}>
        <NavLink to="/coverage">Coverage</NavLink>
      </li>
      <li onClick={closeMenu}>
        <NavLink to="/send-parcel">Send a Parcel</NavLink>
      </li>
      <li onClick={closeMenu}>
        <NavLink to="/be-a-rider">Be a Rider</NavLink>
      </li>
      {user && (
        <li onClick={closeMenu}>
          <NavLink to="/dashboard">Dashboard</NavLink>
        </li>
      )}
      <li onClick={closeMenu}>
        <NavLink to="/#">About Us</NavLink>
      </li>
      <li onClick={closeMenu}>
        <NavLink to="/#">Pricing</NavLink>
      </li>
    </>
  );

  return (
    <header className="py-5">
      <div className="navbar bg-white shadow-sm py-6 px-8 rounded-2xl mb-5">
        {/* LEFT */}
        <div className="navbar-start">
          <div className="dropdown">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost lg:hidden"
              onClick={() => setOpen(!open)}
            >
              ☰
            </div>

            {open && (
              <ul className="menu menu-sm dropdown-content bg-base-100 rounded-box z-[1] mt-3 w-52 p-2 shadow">
                {navLinks}
              </ul>
            )}
          </div>

          <Logo />
        </div>

        {/* CENTER */}
        <div className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal px-1 gap-2">{navLinks}</ul>
        </div>

        {/* RIGHT */}
        <div className="navbar-end gap-3">
          {loading ? (
            <span className="loading loading-spinner"></span>
          ) : user ? (
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="avatar btn btn-ghost btn-circle"
              >
                <div className="w-10 rounded-full">
                  <img
                    src={user.photoURL || "https://i.ibb.co/4pDNDk1/avatar.png"}
                    alt="user"
                  />
                </div>
              </div>

              <ul className="menu menu-sm dropdown-content bg-base-100 rounded-box w-52 mt-3 p-2 shadow z-[1]">
                <li>
                  <Link to="/profile">Profile</Link>
                </li>
                <li>
                  <Link to="/dashboard">Dashboard</Link>
                </li>
                <li>
                  <button onClick={handleLogout} className="text-red-500">
                    Logout
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary rounded-full">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

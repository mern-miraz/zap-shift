import { FaChevronRight } from "react-icons/fa";
import { NavLink } from "react-router";

const NavItem = ({ item, collapsed }) => {
  const Icon = item.icon;

  return (
    <li>
      <NavLink
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
           transition-all duration-200
           ${
             isActive
               ? "bg-primary text-primary-content"
               : "text-base-content/70 hover:bg-base-300/60"
           }`
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <span className="absolute left-0 top-2 bottom-2 w-1 bg-primary-content/40 rounded-r" />
            )}

            <span className="relative">
              <Icon />
              {item.badge && (
                <span className="absolute -top-1 -right-1 text-[10px] bg-red-500 text-white rounded-full px-1">
                  {item.badge}
                </span>
              )}
            </span>

            {!collapsed && <span>{item.label}</span>}

            {!collapsed && isActive && (
              <FaChevronRight className="ml-auto text-xs opacity-50" />
            )}
          </>
        )}
      </NavLink>
    </li>
  );
};

export default NavItem;

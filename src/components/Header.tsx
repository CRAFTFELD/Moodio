import { Bookmark, Music2, WandSparkles } from "lucide-react";
import { NavLink } from "react-router-dom";

const navigationItems = [
  { to: "/", label: "Home" },
  { to: "/maker", label: "Maker" },
  { to: "/result", label: "Result" },
  { to: "/saved", label: "Saved" },
];

function Header() {
  return (
    <header className="site-header">
      <NavLink to="/" className="brand" aria-label="Moodio Home">
        <span className="brand-mark">
          <Music2 size={20} aria-hidden="true" />
        </span>
        <span>Moodio</span>
      </NavLink>

      <nav className="site-nav" aria-label="Main navigation">
        {navigationItems.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? "active" : "")}>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="header-actions" aria-hidden="true">
        <WandSparkles size={18} />
        <Bookmark size={18} />
      </div>
    </header>
  );
}

export default Header;

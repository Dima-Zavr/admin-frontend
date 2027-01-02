import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { ProfileIcon } from "../../assets/ProfileIcon";

export const Header = () => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const nav = useNavigate();

    useEffect(() => {
        if (!isDropdownOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isDropdownOpen]);

    const handleLogout = () => {
        setIsDropdownOpen(false);
        localStorage.removeItem("access_token");
        nav("/signin");
        location.reload();
    };

    return (
        <header className="navbar bg-white border-bottom px-4 py-2">
            <nav className="nav nav-pills gap-2" aria-label="Основная навигация">
                <button type="button" className="nav-link" onClick={() => nav("/recipes")}>
                    Рецепты
                </button>
                <button type="button" className="nav-link" onClick={() => nav("/comments")}>
                    Комментарии
                </button>
            </nav>

            <div className="dropdown ms-auto" ref={dropdownRef}>
                <ProfileIcon onClick={() => setIsDropdownOpen((prev) => !prev)} />
                <ul
                    className={`dropdown-menu dropdown-menu-end top-100 end-0 mt-1${
                        isDropdownOpen ? " show" : ""
                    }`}
                >
                    <li>
                        <button type="button" className="dropdown-item" onClick={handleLogout}>
                            Выйти
                        </button>
                    </li>
                </ul>
            </div>
        </header>
    );
};

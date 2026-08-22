import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { localAvatarLookup } from '../../services/api';
import PersonPlaceholderIcon from './PersonPlaceholderIcon';

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        setDropdownOpen(false);
        setMenuOpen(false);
        navigate('/login');
    }

    const navLinks = [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/trips', label: 'My Trips' },
        { to: '/explore', label: 'Explore' },
    ];

    const activeLinkClass = 'text-primary-600 font-semibold';
    const inactiveLinkClass = 'text-gray-600 hover:text-primary-600 transition-colors duration-150';

    // Get user avatar if available
    const userAvatar = user?.email ? localAvatarLookup(user.email) : null;

    return (
        <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
            <div className="mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link
                    to="/"
                    className="flex items-center gap-2 text-primary-600 font-bold text-xl tracking-tight hover:opacity-80 transition-opacity"
                >
                    <span className="text-2xl">🌍</span>
                    <span>GlobeTrotter</span>
                </Link>

                {/* Desktop nav links — only show when authenticated */}
                {isAuthenticated && (
                    <div className="hidden sm:flex items-center gap-6">
                        {navLinks.map(({ to, label }) => (
                            <NavLink
                                key={to}
                                to={to}
                                className={({ isActive }) =>
                                    isActive ? activeLinkClass : inactiveLinkClass
                                }
                            >
                                {label}
                            </NavLink>
                        ))}
                    </div>
                )}

                {/* Right side: Auth buttons or user avatar + dropdown */}
                {isAuthenticated ? (
                    <div className="hidden sm:flex items-center gap-3 relative">
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            className="w-9 h-9 rounded-full border-2 border-gray-300 overflow-hidden 
                                       flex items-center justify-center hover:border-primary-500 
                                       transition-colors bg-gray-100"
                            aria-label="User menu"
                        >
                            {userAvatar ? (
                                <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <PersonPlaceholderIcon className="w-5 h-5 text-gray-500" />
                            )}
                        </button>

                        {/* Dropdown menu */}
                        {dropdownOpen && (
                            <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 
                                            rounded-lg shadow-lg py-2 z-50">
                                <Link
                                    to="/profile"
                                    onClick={() => setDropdownOpen(false)}
                                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                >
                                    👤 Profile
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 
                                               transition-colors"
                                >
                                    🚪 Logout
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="hidden sm:flex items-center gap-3">
                        <Link
                            to="/login"
                            className="text-gray-600 hover:text-primary-600 font-medium transition-colors duration-150"
                        >
                            Login
                        </Link>
                        <Link
                            to="/signup"
                            className="bg-primary-600 hover:bg-primary-700 text-white font-medium px-4 py-2 rounded-lg transition-colors duration-150"
                        >
                            Sign Up
                        </Link>
                    </div>
                )}

                {/* Hamburger button (mobile) */}
                <button
                    className="sm:hidden p-2 rounded-md text-gray-600 hover:text-primary-600 hover:bg-gray-100 transition-colors"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? (
                        /* X icon */
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    ) : (
                        /* Hamburger icon */
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Mobile dropdown menu */}
            {menuOpen && (
                <div className="sm:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-2 shadow-md">
                    {/* Show nav links only when authenticated */}
                    {isAuthenticated && (
                        <>
                            {navLinks.map(({ to, label }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    onClick={() => setMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `block py-2 px-3 rounded-md font-medium ${isActive
                                            ? 'text-primary-600 bg-primary-50'
                                            : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                                        } transition-colors duration-150`
                                    }
                                >
                                    {label}
                                </NavLink>
                            ))}
                            <div className="pt-2 border-t border-gray-100">
                                <Link
                                    to="/profile"
                                    onClick={() => setMenuOpen(false)}
                                    className="block py-2 px-3 rounded-md font-medium text-gray-600 hover:text-primary-600 hover:bg-gray-50 transition-colors"
                                >
                                    👤 Profile
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left py-2 px-3 rounded-md font-medium text-gray-600 hover:text-primary-600 hover:bg-gray-50 transition-colors"
                                >
                                    🚪 Logout
                                </button>
                            </div>
                        </>
                    )}
                    {/* Show auth buttons only when not authenticated */}
                    {!isAuthenticated && (
                        <div className="flex flex-col gap-2">
                            <Link
                                to="/login"
                                onClick={() => setMenuOpen(false)}
                                className="block text-center py-2 px-3 rounded-md font-medium text-gray-600 hover:text-primary-600 hover:bg-gray-50 transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                to="/signup"
                                onClick={() => setMenuOpen(false)}
                                className="block text-center py-2 px-3 rounded-md font-medium bg-primary-600 hover:bg-primary-700 text-white transition-colors"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </nav>
    );
}

export default Navbar;

import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinks = [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/trips', label: 'My Trips' },
        { to: '/explore', label: 'Explore' },
    ];

    const activeLinkClass = 'text-primary-600 font-semibold';
    const inactiveLinkClass = 'text-gray-600 hover:text-primary-600 transition-colors duration-150';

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

                {/* Desktop nav links */}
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

                {/* Right side: Auth buttons */}
                <div className="hidden sm:flex items-center gap-4">
                    {isAuthenticated ? (
                        <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-700">
                                👋 {user?.first_name || user?.email}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="text-sm font-medium text-gray-600 hover:text-red-600 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-red-200 hover:bg-red-50 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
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
                </div>

                {/* Hamburger button (mobile) */}
                <button
                    className="sm:hidden p-2 rounded-md text-gray-600 hover:text-primary-600 hover:bg-gray-100 transition-colors"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? (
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
                    {navLinks.map(({ to, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={() => setMenuOpen(false)}
                            className={({ isActive }) =>
                                `block py-2 px-3 rounded-md font-medium ${
                                    isActive
                                        ? 'text-primary-600 bg-primary-50'
                                        : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                                } transition-colors duration-150`
                            }
                        >
                            {label}
                        </NavLink>
                    ))}
                    <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
                        {isAuthenticated ? (
                            <>
                                <span className="text-sm font-medium text-gray-700 px-3 py-1">
                                    Logged in as {user?.first_name || user?.email}
                                </span>
                                <button
                                    onClick={() => {
                                        setMenuOpen(false);
                                        handleLogout();
                                    }}
                                    className="w-full text-center py-2 px-3 rounded-md font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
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
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}

export default Navbar;

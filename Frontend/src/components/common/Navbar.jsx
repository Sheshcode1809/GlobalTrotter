import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { localAvatarLookup } from '../../services/api';
import PersonPlaceholderIcon from './PersonPlaceholderIcon';

function Navbar() {
    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();

    // Hide Navbar on public shared pages
    if (location.pathname.startsWith('/shared')) {
        return null;
    }

    // Scroll-aware blur/shadow
    useEffect(() => {
        function onScroll() { setScrolled(window.scrollY > 10); }
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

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
        { to: '/analytics', label: 'Analytics' },
        { to: '/community', label: 'Community' },
    ];

    const activeLinkClass =
        'text-primary-600 font-semibold relative after:absolute after:-bottom-1 after:left-0 after:right-0 after:h-0.5 after:rounded-full after:bg-primary-500';
    const inactiveLinkClass =
        'text-gray-600 hover:text-primary-600 transition-colors duration-150 relative';

    const userAvatar = user?.email ? localAvatarLookup(user.email) : null;

    return (
        <nav
            className={`sticky top-0 z-50 transition-all duration-200
                ${scrolled
                    ? 'bg-white/80 backdrop-blur-md shadow-card border-b border-white/60'
                    : 'bg-white border-b border-gray-200'
                }`}
        >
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

                {/* Right side */}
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

                        {dropdownOpen && (
                            <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-100
                                            rounded-2xl shadow-card-hover py-2 z-50">
                                <Link
                                    to="/profile"
                                    onClick={() => setDropdownOpen(false)}
                                    className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors rounded-lg mx-1"
                                >
                                    👤 Profile
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors rounded-lg mx-1"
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
                            className="bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600
                                       text-white font-semibold px-4 py-2 rounded-xl shadow-card hover:shadow-floating
                                       transition-all duration-200 hover:-translate-y-0.5"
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
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    )}
                </button>
            </div>

            {/* Mobile dropdown menu */}
            {menuOpen && (
                <div className="sm:hidden bg-white/90 backdrop-blur-md border-t border-gray-100 px-4 py-3 space-y-1 shadow-card-hover">
                    {isAuthenticated && (
                        <>
                            {navLinks.map(({ to, label }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    onClick={() => setMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `block py-2.5 px-3 rounded-xl font-medium ${isActive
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
                                    className="block py-2.5 px-3 rounded-xl font-medium text-gray-600 hover:text-primary-600 hover:bg-gray-50 transition-colors"
                                >
                                    👤 Profile
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left py-2.5 px-3 rounded-xl font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                                >
                                    🚪 Logout
                                </button>
                            </div>
                        </>
                    )}
                    {!isAuthenticated && (
                        <div className="flex flex-col gap-2 pt-1">
                            <Link
                                to="/login"
                                onClick={() => setMenuOpen(false)}
                                className="block text-center py-2.5 px-3 rounded-xl font-medium text-gray-600 hover:text-primary-600 hover:bg-gray-50 transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                to="/signup"
                                onClick={() => setMenuOpen(false)}
                                className="block text-center py-2.5 px-3 rounded-xl font-semibold
                                           bg-gradient-to-r from-primary-600 to-primary-500 text-white
                                           hover:from-primary-700 hover:to-primary-600 transition-all"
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

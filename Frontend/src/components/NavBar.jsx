import { Link } from '@tanstack/react-router';
import { useSelector } from 'react-redux';

const Navbar = () => {
    const { isAuthenticated , user} = useSelector((state) => state.auth);

    return (
        <nav className="bg-white border-b border-gray-200">
            <div className="mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">

                    {/* Left side - App Name */}
                    <Link to="/" className="text-xl font-bold text-gray-800">
                        URL Shortener
                    </Link>

                    {/* Right side - Auth buttons */}
                    <div className="flex items-center">
                        {isAuthenticated ? (
                            <Link to="/profile" className="flex items-center gap-2 rounded-full border border-gray-200 p-1 pr-4 text-sm font-medium text-gray-800 hover:bg-blue-50">
                                <span className="grid size-8 place-items-center rounded-full bg-blue-600 text-white" aria-hidden="true">
                                    {user?.name?.trim().charAt(0).toUpperCase()}
                                </span>
                                Profile
                            </Link>
                        ) : (
                            <Link
                                to="/auth"
                                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
                            >
                                Login / Register
                            </Link>
                        )}
                    </div>

                </div>
            </div>
        </nav>
    );
};

export default Navbar;
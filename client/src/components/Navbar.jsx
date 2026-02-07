import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ user, setUser }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        setUser(null);
        navigate('/login');
    };

    return (
        <nav className="bg-green-700 text-white shadow-lg">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                <Link to="/" className="text-xl font-bold flex items-center">
                    🏛️ Civic Link
                </Link>

                <div className="flex gap-4">
                    {user ? (
                        <>
                            <span className="self-center">Welcome, {user.name}</span>
                            {user.isAdmin ? (
                                <Link to="/admin/dashboard" className="bg-white text-green-700 px-3 py-1 rounded hover:bg-gray-100">Admin Panel</Link>
                            ) : (
                                <Link to="/dashboard" className="bg-white text-green-700 px-3 py-1 rounded hover:bg-gray-100">Dashboard</Link>
                            )}
                            <button onClick={handleLogout} className="bg-red-600 px-3 py-1 rounded hover:bg-red-700">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="hover:underline">Login</Link>
                            <Link to="/register" className="hover:underline">Register</Link>
                            <Link to="/admin" className="hover:underline text-sm opacity-80 pt-1">Admin Access</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

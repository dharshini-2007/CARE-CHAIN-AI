import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse, LogOut } from 'lucide-react';

const Navbar = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('role');
        navigate('/login');
    };

    return (
        <nav className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
            <Link to="/" className="flex items-center space-x-2 text-cyan-400 font-bold text-xl">
                <HeartPulse size={28} />
                <span>CareChain AI</span>
            </Link>

            <div className="flex items-center space-x-6">
                {user ? (
                    <>
                        <span className="text-slate-300">Welcome, {user.name}</span>
                        <button
                            onClick={handleLogout}
                            className="flex items-center space-x-1 text-slate-400 hover:text-red-400 transition-colors"
                        >
                            <LogOut size={18} />
                            <span>Logout</span>
                        </button>
                    </>
                ) : (
                    <div className="space-x-4">
                        <Link to="/login" className="text-slate-300 hover:text-cyan-400 transition-colors">Login</Link>
                        <Link to="/register" className="bg-cyan-400 text-slate-900 px-4 py-2 rounded-lg font-semibold hover:bg-cyan-300 transition-colors">
                            Get Started
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;

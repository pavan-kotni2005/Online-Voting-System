import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Vote, LogOut, User, LayoutDashboard, Settings } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="border-b border-[#1f2833]/40 bg-[#0b0c10]/80 backdrop-blur-md sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-3 group">
          <div className="p-2 bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] rounded-xl shadow-lg shadow-[#66fcf1]/5 transition-transform group-hover:scale-105">
            <Vote className="w-5.5 h-5.5 text-[#0b0c10]" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white bg-gradient-to-r from-white to-[#66fcf1] bg-clip-text text-transparent">
            SecureVote
          </span>
        </Link>

        {/* Navigation & Controls */}
        <div className="flex items-center gap-6">
          <Link 
            to="/dashboard" 
            className="flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-[#66fcf1] transition-colors"
          >
            <LayoutDashboard className="w-4.5 h-4.5" />
            <span>Dashboard</span>
          </Link>

          {user.role === 'admin' && (
            <Link 
              to="/admin" 
              className="flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-[#66fcf1] transition-colors"
            >
              <Settings className="w-4.5 h-4.5" />
              <span>Admin Console</span>
            </Link>
          )}

          {/* Divider */}
          <span className="h-6 w-px bg-[#1f2833]"></span>

          {/* User Details & Logout */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-[#1f2833]/40 px-3.5 py-1.5 rounded-full border border-[#1f2833]">
              <User className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-semibold text-white">{user.name}</span>
              <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${
                user.role === 'admin' 
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' 
                  : 'bg-[#66fcf1]/15 text-[#66fcf1] border border-[#66fcf1]/20'
              }`}>
                {user.role}
              </span>
            </div>

            <button 
              onClick={handleLogout}
              className="p-2 rounded-full hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-transparent hover:border-rose-500/20 transition-all cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};

export default Navbar;

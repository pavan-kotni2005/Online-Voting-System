import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { User, Mail, Lock, Vote, AlertCircle, RefreshCw, Briefcase } from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('voter');
  const [submitting, setSubmitting] = useState(false);
  const { register, user, error, setError } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
    setError(null);
  }, [user, navigate, setError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    setSubmitting(true);
    try {
      await register(name, email, password, role);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow blobs */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#66fcf1]/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md relative my-8">
        {/* Logo Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] rounded-2xl shadow-xl shadow-[#66fcf1]/10 mb-4 animate-bounce">
            <Vote className="w-8 h-8 text-[#0b0c10]" />
          </div>
          <h2 className="text-3xl font-extrabold text-white">Create Account</h2>
          <p className="text-sm text-slate-400 mt-2">Join SecureVote to cast your ballot</p>
        </div>

        {/* Card */}
        <div className="bg-[#1f2833]/30 border border-[#1f2833] rounded-3xl p-8 backdrop-blur-xl shadow-2xl">
          {error && (
            <div className="mb-6 flex items-start gap-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-sm animate-shake">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <User className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#1f2833]/20 border border-[#1f2833] rounded-xl pl-11 pr-4 py-3 text-white placeholder-slate-500 focus:border-[#66fcf1] focus:ring-1 focus:ring-[#66fcf1] focus:outline-none transition-all"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1f2833]/20 border border-[#1f2833] rounded-xl pl-11 pr-4 py-3 text-white placeholder-slate-500 focus:border-[#66fcf1] focus:ring-1 focus:ring-[#66fcf1] focus:outline-none transition-all"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1f2833]/20 border border-[#1f2833] rounded-xl pl-11 pr-4 py-3 text-white placeholder-slate-500 focus:border-[#66fcf1] focus:ring-1 focus:ring-[#66fcf1] focus:outline-none transition-all"
                  placeholder="At least 6 characters"
                  minLength={6}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Select Account Type</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Briefcase className="w-5 h-5" />
                </span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-[#1f2833]/40 border border-[#1f2833] rounded-xl pl-11 pr-4 py-3 text-white placeholder-slate-500 focus:border-[#66fcf1] focus:ring-1 focus:ring-[#66fcf1] focus:outline-none transition-all cursor-pointer appearance-none"
                >
                  <option value="voter" className="bg-[#1f2833] text-white">Voter Account</option>
                  <option value="admin" className="bg-[#1f2833] text-white">Admin Account</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-[#66fcf1] to-[#45f3ff] hover:from-[#52ebd4] hover:to-[#38e2ee] text-[#0b0c10] font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-[#66fcf1]/10 hover:shadow-[#66fcf1]/20 transition-all flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50 mt-6"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Register</span>
              )}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-[#66fcf1] font-semibold hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

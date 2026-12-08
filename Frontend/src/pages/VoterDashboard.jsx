import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Calendar, 
  Users, 
  CheckCircle2, 
  LockKeyhole, 
  ChevronRight, 
  Clock, 
  AlertCircle,
  Activity
} from 'lucide-react';

const VoterDashboard = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/elections', {
          headers: {
            'Authorization': `Bearer ${user.token}`
          }
        });

        if (!res.ok) {
          throw new Error('Failed to retrieve elections data');
        }

        const data = await res.json();
        setElections(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchElections();
  }, [user.token]);

  const hasUserVoted = (election) => {
    // Check local AuthContext user status or check the election participated voters
    return user.hasVoted?.includes(election._id) || election.votersParticipated?.includes(user._id);
  };

  const isExpired = (deadline) => {
    return new Date() > new Date(deadline);
  };

  const activeElections = elections.filter(el => el.status === 'active' && !isExpired(el.deadline));
  const closedElections = elections.filter(el => el.status === 'closed' || isExpired(el.deadline));

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 flex items-center justify-center text-[#66fcf1]">
        <div className="flex flex-col items-center gap-3">
          <Activity className="w-8 h-8 animate-spin" />
          <p className="text-sm font-medium">Loading election registry...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Welcome Banner */}
      <div className="mb-12 bg-gradient-to-r from-[#1f2833]/40 to-transparent p-8 rounded-3xl border border-[#1f2833]/50 relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl lg:text-4xl font-extrabold text-white mb-2">
            Hello, {user.name}
          </h1>
          <p className="text-sm text-slate-400 max-w-xl">
            Welcome to SecureVote. You can view all ongoing elections, cast your secure ballot, and check audited results. Your vote is fully anonymized and protected.
          </p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#66fcf1]/5 rounded-full blur-[80px] pointer-events-none"></div>
      </div>

      {error && (
        <div className="mb-8 flex items-center gap-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-2xl text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Grid Containers */}
      <div className="space-y-16">
        
        {/* Active Elections */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#66fcf1] animate-pulse"></span>
            Active Elections
          </h2>

          {activeElections.length === 0 ? (
            <div className="text-center py-12 bg-[#1f2833]/15 border border-dashed border-[#1f2833] rounded-3xl">
              <p className="text-slate-500">There are no active elections at the moment.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeElections.map((election) => {
                const voted = hasUserVoted(election);
                return (
                  <div 
                    key={election._id}
                    className="bg-[#1f2833]/30 border border-[#1f2833] rounded-3xl p-6 hover:border-[#66fcf1]/30 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-[#66fcf1]/10 text-[#66fcf1] border border-[#66fcf1]/15">
                          Active
                        </span>
                        {voted && (
                          <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" />
                            Voted
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-white mb-2 leading-snug">{election.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-3 mb-6">{election.description}</p>
                    </div>

                    <div className="space-y-4 pt-4 border-t border-[#1f2833]/60">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {election.candidates?.length} Candidates
                        </span>
                        <span className="flex items-center gap-1 text-yellow-500/80">
                          <Clock className="w-3.5 h-3.5" />
                          Ends {new Date(election.deadline).toLocaleDateString()}
                        </span>
                      </div>

                      <button
                        onClick={() => navigate(`/election/${election._id}`)}
                        className={`w-full py-3 px-4 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                          voted || user.role === 'admin'
                            ? 'bg-[#1f2833]/60 hover:bg-[#1f2833] text-slate-300 border border-[#1f2833]'
                            : 'bg-gradient-to-r from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] hover:scale-[1.02] shadow-lg shadow-[#66fcf1]/5'
                        }`}
                      >
                        <span>
                          {user.role === 'admin' 
                            ? 'Monitor Status' 
                            : voted 
                              ? 'View Live Tally' 
                              : 'Cast Your Ballot'}
                        </span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Closed Elections */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <LockKeyhole className="w-5 h-5 text-purple-400" />
            Closed & Archive Elections
          </h2>

          {closedElections.length === 0 ? (
            <div className="text-center py-12 bg-[#1f2833]/15 border border-dashed border-[#1f2833] rounded-3xl">
              <p className="text-slate-500">No closed elections in archive.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {closedElections.map((election) => (
                <div 
                  key={election._id}
                  className="bg-[#1f2833]/20 border border-[#1f2833]/50 rounded-3xl p-6 opacity-80 hover:opacity-100 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/15">
                        Closed
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2 leading-snug">{election.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-3 mb-6">{election.description}</p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-[#1f2833]/60">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {election.candidates?.length} Candidates
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Closed {new Date(election.deadline).toLocaleDateString()}
                      </span>
                    </div>

                    <button
                      onClick={() => navigate(`/election/${election._id}`)}
                      className="w-full py-3 px-4 bg-[#1f2833]/55 hover:bg-[#1f2833] text-slate-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-[#1f2833]/40"
                    >
                      <span>Analyze Results</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default VoterDashboard;

import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { 
  Plus, 
  Trash2, 
  PlusCircle, 
  Calendar, 
  AlertCircle, 
  CheckCircle,
  Users,
  Settings,
  Lock,
  RefreshCw,
  TrendingUp
} from 'lucide-react';

const AdminDashboard = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // New Election Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [candidates, setCandidates] = useState([
    { name: '', party: '', photoUrl: '' },
    { name: '', party: '', photoUrl: '' }
  ]);

  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchElections();
  }, [user.token]);

  const fetchElections = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/elections', {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!res.ok) throw new Error('Could not fetch elections list');
      const data = await res.json();
      setElections(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCandidateChange = (index, field, value) => {
    const updated = [...candidates];
    updated[index][field] = value;
    setCandidates(updated);
  };

  const addCandidateField = () => {
    setCandidates([...candidates, { name: '', party: '', photoUrl: '' }]);
  };

  const removeCandidateField = (index) => {
    if (candidates.length <= 2) return; // Mins 2 candidates
    const updated = candidates.filter((_, idx) => idx !== index);
    setCandidates(updated);
  };

  const handleCreateElection = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Form validation
    if (!title || !description || !deadline) {
      setError('Please fill in all election metadata');
      return;
    }

    const validCandidates = candidates.filter(c => c.name.trim() && c.party.trim());
    if (validCandidates.length < 2) {
      setError('At least two valid candidates (name & party required) must be registered.');
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/elections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          title,
          description,
          deadline,
          candidates: validCandidates
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create election');

      setSuccess('Election deployed successfully!');
      // Reset form
      setTitle('');
      setDescription('');
      setDeadline('');
      setCandidates([
        { name: '', party: '', photoUrl: '' },
        { name: '', party: '', photoUrl: '' }
      ]);
      // Refetch
      fetchElections();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCloseElection = async (electionId) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`http://localhost:5000/api/elections/${electionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status: 'closed' })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to close election');

      setSuccess('Election closed and finalized!');
      fetchElections();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      
      {/* Page Title */}
      <div className="mb-10 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2.5">
            <Settings className="w-8 h-8 text-[#66fcf1]" />
            Admin Console
          </h1>
          <p className="text-slate-400 text-sm mt-1">Deploy, monitor, and finalize active election processes.</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-2xl text-sm animate-shake">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-start gap-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-2xl text-sm">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid lg:grid-cols-12 gap-10">
        
        {/* Left Column: Create Form */}
        <div className="lg:col-span-5">
          <div className="bg-[#1f2833]/30 border border-[#1f2833] rounded-3xl p-8 backdrop-blur-xl relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#66fcf1]/5 rounded-full blur-[40px] pointer-events-none"></div>

            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <PlusCircle className="w-5.5 h-5.5 text-[#66fcf1]" />
              Deploy New Election
            </h2>

            <form onSubmit={handleCreateElection} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Election Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#1f2833]/20 border border-[#1f2833] rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:border-[#66fcf1] focus:outline-none focus:ring-1 focus:ring-[#66fcf1]"
                  placeholder="e.g. Presidential Elections 2026"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                  className="w-full bg-[#1f2833]/20 border border-[#1f2833] rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:border-[#66fcf1] focus:outline-none focus:ring-1 focus:ring-[#66fcf1]"
                  placeholder="Provide voting guidelines and context..."
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Voting Deadline</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Calendar className="w-5 h-5" />
                  </span>
                  <input
                    type="datetime-local"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full bg-[#1f2833]/20 border border-[#1f2833] rounded-xl pl-11 pr-4 py-3 text-white focus:border-[#66fcf1] focus:outline-none focus:ring-1 focus:ring-[#66fcf1]"
                    required
                  />
                </div>
              </div>

              {/* Candidates Register */}
              <div className="space-y-4 pt-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Candidate Registry</label>
                  <button
                    type="button"
                    onClick={addCandidateField}
                    className="text-xs font-bold text-[#66fcf1] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Candidate
                  </button>
                </div>

                <div className="space-y-3.5 max-h-60 overflow-y-auto pr-1">
                  {candidates.map((candidate, idx) => (
                    <div key={idx} className="p-4 bg-[#1f2833]/45 border border-[#1f2833] rounded-2xl relative space-y-3">
                      {candidates.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeCandidateField(idx)}
                          className="absolute top-3 right-3 text-rose-500 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      )}
                      
                      <div className="text-xs font-bold text-[#66fcf1]">Candidate #{idx + 1}</div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={candidate.name}
                          onChange={(e) => handleCandidateChange(idx, 'name', e.target.value)}
                          placeholder="Full Name"
                          className="w-full bg-[#0b0c10]/40 border border-[#1f2833] rounded-xl px-3 py-2 text-xs text-white focus:border-[#66fcf1] focus:outline-none"
                          required
                        />
                        <input
                          type="text"
                          value={candidate.party}
                          onChange={(e) => handleCandidateChange(idx, 'party', e.target.value)}
                          placeholder="Party Affiliation"
                          className="w-full bg-[#0b0c10]/40 border border-[#1f2833] rounded-xl px-3 py-2 text-xs text-white focus:border-[#66fcf1] focus:outline-none"
                          required
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] hover:scale-[1.01] font-bold py-3.5 rounded-xl shadow-lg shadow-[#66fcf1]/5 transition-all flex justify-center items-center gap-1.5 cursor-pointer mt-6"
              >
                <PlusCircle className="w-5 h-5" />
                Deploy Election
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Elections Monitoring */}
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5.5 h-5.5 text-[#66fcf1]" />
            Active Elections Audit
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-[#66fcf1]">
              <RefreshCw className="w-6 h-6 animate-spin" />
            </div>
          ) : elections.length === 0 ? (
            <div className="text-center py-16 bg-[#1f2833]/15 border border-[#1f2833] rounded-3xl">
              <p className="text-slate-500 text-sm">No elections registered in Database.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {elections.map((election) => {
                const isClosed = election.status === 'closed' || new Date() > new Date(election.deadline);
                return (
                  <div 
                    key={election._id}
                    className="bg-[#1f2833]/25 border border-[#1f2833] rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-[#1f2833]/80 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full ${
                          isClosed 
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                            : 'bg-[#66fcf1]/10 text-[#66fcf1] border border-[#66fcf1]/25'
                        }`}>
                          {isClosed ? 'Closed' : 'Active'}
                        </span>
                        <span className="text-slate-500 text-xs flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {election.votersParticipated?.length || 0} Votes Cast
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white leading-snug">{election.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 max-w-md line-clamp-2">{election.description}</p>
                    </div>

                    <div className="flex md:flex-col items-start md:items-end justify-between md:justify-center gap-3 shrink-0">
                      <span className="text-[11px] text-slate-500 text-left md:text-right">
                        Deadline:<br />
                        <span className="text-slate-300 font-semibold">{new Date(election.deadline).toLocaleString()}</span>
                      </span>

                      {!isClosed && (
                        <button
                          onClick={() => handleCloseElection(election._id)}
                          className="px-4 py-2 bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          Close Election
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;

import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Vote, 
  CheckCircle, 
  ArrowLeft, 
  Calendar, 
  Users, 
  TrendingUp, 
  AlertCircle, 
  Award,
  Lock,
  Activity,
  Check
} from 'lucide-react';

const ElectionDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [election, setElection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [votingCandidate, setVotingCandidate] = useState(null); // Selected candidate for confirmation
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    fetchElectionDetails();
  }, [id, user.token]);

  const fetchElectionDetails = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/elections/${id}`, {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      if (!res.ok) throw new Error('Could not retrieve election details');
      const data = await res.json();
      setElection(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVoteSubmit = async () => {
    if (!votingCandidate) return;
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`http://localhost:5000/api/elections/${id}/vote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ candidateId: votingCandidate._id })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to submit vote');

      setSuccess('Your vote has been cast and recorded successfully!');
      // Update local storage/user context if necessary
      user.hasVoted = [...(user.hasVoted || []), id];
      setVotingCandidate(null);
      fetchElectionDetails();
    } catch (err) {
      setError(err.message);
    }
  };

  const hasUserVoted = () => {
    return user.hasVoted?.includes(id) || election?.votersParticipated?.includes(user._id);
  };

  const isClosed = () => {
    return election?.status === 'closed' || new Date() > new Date(election?.deadline);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 flex items-center justify-center text-[#66fcf1]">
        <div className="flex flex-col items-center gap-3">
          <Activity className="w-8 h-8 animate-spin" />
          <p className="text-sm font-medium">Retrieving election statistics...</p>
        </div>
      </div>
    );
  }

  if (!election) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Election Not Found</h2>
        <button 
          onClick={() => navigate('/dashboard')}
          className="mt-4 px-5 py-2.5 bg-[#1f2833] text-white rounded-xl hover:bg-slate-700 transition-colors inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  // Calculate stats for visualization
  const totalVotes = election.candidates.reduce((sum, c) => sum + c.votes, 0);
  
  // Sort candidates by votes to identify the leader/winner
  const sortedCandidates = [...election.candidates].sort((a, b) => b.votes - a.votes);
  const leadingCandidate = sortedCandidates[0];
  const isTied = sortedCandidates.length > 1 && leadingCandidate.votes === sortedCandidates[1].votes;

  const getPercentage = (votes) => {
    return totalVotes === 0 ? 0 : Math.round((votes / totalVotes) * 100);
  };

  const userVoted = hasUserVoted();
  const pollClosed = isClosed();
  const showResults = userVoted || pollClosed || user.role === 'admin';

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      
      {/* Back Button & Metadata */}
      <button 
        onClick={() => navigate('/dashboard')}
        className="mb-8 text-slate-400 hover:text-white transition-colors inline-flex items-center gap-2 text-sm font-semibold cursor-pointer group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Return to Dashboard</span>
      </button>

      {error && (
        <div className="mb-6 flex items-start gap-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-2xl text-sm">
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

      {/* Header Info */}
      <div className="bg-[#1f2833]/30 border border-[#1f2833] rounded-3xl p-8 mb-8 backdrop-blur-xl relative">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#66fcf1]/5 rounded-full blur-[60px] pointer-events-none"></div>

        <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
          <span className={`text-[10px] uppercase font-bold tracking-wider px-3 py-1 rounded-full ${
            pollClosed 
              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
              : 'bg-[#66fcf1]/10 text-[#66fcf1] border border-[#66fcf1]/20'
          }`}>
            {pollClosed ? 'Closed' : 'Active'}
          </span>

          <div className="flex items-center gap-6 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              Deadline: {new Date(election.deadline).toLocaleString()}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              {totalVotes} Votes Cast
            </span>
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-white mb-3">{election.title}</h1>
        <p className="text-sm text-slate-400 leading-relaxed">{election.description}</p>
      </div>

      {/* Main Body */}
      <div className="space-y-8">
        
        {/* Results visualization */}
        {showResults ? (
          <div className="bg-[#1f2833]/20 border border-[#1f2833] rounded-3xl p-8 backdrop-blur-md">
            
            {/* Lead Announcement Card */}
            {totalVotes > 0 && (
              <div className="mb-10 bg-gradient-to-r from-emerald-500/10 to-transparent p-6 rounded-2xl border border-emerald-500/25 flex items-center gap-5">
                <div className="p-3 bg-emerald-500/20 rounded-xl text-emerald-400 border border-emerald-500/30 shrink-0">
                  {pollClosed ? <Award className="w-7 h-7" /> : <TrendingUp className="w-7 h-7" />}
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">
                    {pollClosed ? 'Official Winner Determined' : 'Current Leading Candidate'}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    {isTied ? 'There is currently a tie for leadership!' : (
                      <>
                        <span className="text-[#66fcf1] font-semibold">{leadingCandidate.name}</span> ({leadingCandidate.party}) leads with <span className="text-white font-bold">{leadingCandidate.votes} votes</span> ({getPercentage(leadingCandidate.votes)}%).
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}

            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="w-5.5 h-5.5 text-[#66fcf1]" />
              Live Tally & Results
            </h2>

            {/* Results Progress Bars */}
            <div className="space-y-6">
              {sortedCandidates.map((candidate) => {
                const pct = getPercentage(candidate.votes);
                const isWinner = pollClosed && leadingCandidate._id === candidate._id && !isTied;
                return (
                  <div key={candidate._id} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white">{candidate.name}</span>
                        <span className="text-xs text-slate-500">({candidate.party})</span>
                        {isWinner && (
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            Winner
                          </span>
                        )}
                      </div>
                      <span className="font-bold text-slate-300">
                        {candidate.votes} votes ({pct}%)
                      </span>
                    </div>

                    {/* Progress Track */}
                    <div className="h-3.5 w-full bg-[#1f2833]/50 rounded-full overflow-hidden border border-[#1f2833]">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          isWinner 
                            ? 'bg-gradient-to-r from-emerald-400 to-[#66fcf1]' 
                            : 'bg-gradient-to-r from-[#66fcf1] to-[#45f3ff]'
                        }`}
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>

            {userVoted && (
              <div className="mt-8 flex items-center gap-2 justify-center bg-emerald-500/5 text-emerald-400 py-3 rounded-xl border border-emerald-500/10 text-sm font-medium">
                <CheckCircle className="w-4.5 h-4.5" />
                <span>You have successfully cast your ballot. Thank you for participating.</span>
              </div>
            )}
            {user.role === 'admin' && !pollClosed && (
              <div className="mt-8 flex items-center gap-2 justify-center bg-[#66fcf1]/5 text-[#66fcf1] py-3 rounded-xl border border-[#66fcf1]/10 text-sm font-medium">
                <AlertCircle className="w-4.5 h-4.5" />
                <span>Logged in as Administrator (Voting is restricted). Viewing live results.</span>
              </div>
            )}
          </div>
        ) : (
          /* Ballot screen for voting */
          <div>
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <Vote className="w-5.5 h-5.5 text-[#66fcf1]" />
              Select Candidate
            </h2>

            <div className="grid md:grid-cols-2 gap-6">
              {election.candidates.map((candidate) => (
                <div 
                  key={candidate._id}
                  onClick={() => setVotingCandidate(candidate)}
                  className={`p-6 rounded-3xl border bg-[#1f2833]/30 hover:border-[#66fcf1]/30 transition-all duration-300 cursor-pointer flex flex-col justify-between group h-48 relative overflow-hidden ${
                    votingCandidate?._id === candidate._id ? 'border-[#66fcf1] bg-[#66fcf1]/5' : 'border-[#1f2833]'
                  }`}
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-[#66fcf1]/5 to-transparent rounded-bl-3xl pointer-events-none"></div>

                  <div>
                    <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                      {candidate.party}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-1 group-hover:text-[#66fcf1] transition-colors">
                      {candidate.name}
                    </h3>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-[#1f2833]/60">
                    <span className="text-xs text-slate-400">Select to cast vote</span>
                    <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                      votingCandidate?._id === candidate._id 
                        ? 'border-[#66fcf1] bg-[#66fcf1]' 
                        : 'border-slate-600 group-hover:border-slate-400'
                    }`}>
                      {votingCandidate?._id === candidate._id && <Check className="w-4 h-4 text-[#0b0c10] stroke-[3]" />}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Confirmation Box */}
            {votingCandidate && (
              <div className="mt-10 p-6 bg-gradient-to-tr from-[#1f2833]/60 to-[#1f2833]/40 border border-[#66fcf1]/20 rounded-3xl backdrop-blur-md animate-fade-in space-y-4">
                <div className="flex items-start gap-3">
                  <Lock className="w-5.5 h-5.5 text-[#66fcf1] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-white font-bold text-base">Verify Ballot Choice</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      You are about to cast your vote for <span className="text-white font-semibold">{votingCandidate.name}</span> affiliated with <span className="text-white font-semibold">{votingCandidate.party}</span>. This action is **final** and cannot be modified or reversed.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => setVotingCandidate(null)}
                    className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleVoteSubmit}
                    className="px-5 py-2.5 bg-gradient-to-r from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] hover:scale-[1.02] font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-md shadow-[#66fcf1]/5 cursor-pointer"
                  >
                    <Vote className="w-4 h-4" />
                    Confirm & Submit Vote
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
};

export default ElectionDetails;

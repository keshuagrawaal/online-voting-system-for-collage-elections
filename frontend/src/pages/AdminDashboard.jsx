import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

const emptyElectionForm = { title: '', description: '', startTime: '', endTime: '' };
const emptyCandidateForm = { name: '', partyAffiliation: '', manifesto: '', photoUrl: '' };

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalStudents: 0, pendingStudents: 0, totalElections: 0, activeElections: 0, totalVotesCast: 0 });
  const [pendingVoters, setPendingVoters] = useState([]);
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');
  const [electionForm, setElectionForm] = useState(emptyElectionForm);
  const [candidateForm, setCandidateForm] = useState(emptyCandidateForm);
  const [electionModalOpen, setElectionModalOpen] = useState(false);
  const [editingElectionId, setEditingElectionId] = useState(null);
  const [candidateElectionId, setCandidateElectionId] = useState(null);
  const navigate = useNavigate();

  const activeElection = useMemo(
    () => elections.find((election) => election.id === candidateElectionId),
    [candidateElectionId, elections]
  );

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, pendingRes, electionsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/voters/pending'),
        api.get('/admin/elections')
      ]);
      setStats(statsRes.data);
      setPendingVoters(pendingRes.data);
      setElections(electionsRes.data);
      setErrorMsg('');
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not load the admin dashboard. Please confirm the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const flash = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(''), 3500);
  };

  const approveVoter = async (id, name) => {
    await api.put(`/admin/voters/${id}/approve`);
    flash(`${name} is approved to vote.`);
    loadAdminData();
  };

  const rejectVoter = async (id, name) => {
    await api.put(`/admin/voters/${id}/reject`);
    flash(`${name} was moved to rejected registrations.`);
    loadAdminData();
  };

  const openCreateElection = () => {
    setEditingElectionId(null);
    setElectionForm(emptyElectionForm);
    setElectionModalOpen(true);
  };

  const openEditElection = (election) => {
    setEditingElectionId(election.id);
    setElectionModalOpen(true);
    setElectionForm({
      title: election.title,
      description: election.description || '',
      startTime: election.startTime?.slice(0, 16) || '',
      endTime: election.endTime?.slice(0, 16) || ''
    });
  };

  const saveElection = async (event) => {
    event.preventDefault();
    if (new Date(electionForm.startTime) >= new Date(electionForm.endTime)) {
      alert('Start date must be before the end date.');
      return;
    }

    if (editingElectionId) {
      await api.put(`/admin/elections/${editingElectionId}`, electionForm);
      flash('Election updated successfully.');
    } else {
      await api.post('/admin/elections', electionForm);
      flash('Election scheduled successfully.');
    }
    setEditingElectionId(null);
    setElectionModalOpen(false);
    setElectionForm(emptyElectionForm);
    loadAdminData();
  };

  const deleteElection = async (id, title) => {
    if (!window.confirm(`Delete "${title}" and all related candidates, votes, and results?`)) return;
    await api.delete(`/admin/elections/${id}`);
    flash('Election deleted.');
    loadAdminData();
  };

  const startElection = async (id) => {
    await api.put(`/admin/elections/${id}/start`);
    flash('Election is now live.');
    loadAdminData();
  };

  const endElection = async (id) => {
    await api.put(`/admin/elections/${id}/end`);
    flash('Election closed and results generated.');
    loadAdminData();
  };

  const saveCandidate = async (event) => {
    event.preventDefault();
    await api.post(`/admin/elections/${candidateElectionId}/candidates`, {
      ...candidateForm,
      photoUrl: candidateForm.photoUrl || 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=500&q=80'
    });
    flash('Candidate added.');
    setCandidateForm(emptyCandidateForm);
    setCandidateElectionId(null);
    loadAdminData();
  };

  const deleteCandidate = async (id, name) => {
    if (!window.confirm(`Delete candidate "${name}"?`)) return;
    await api.delete(`/admin/candidates/${id}`);
    flash('Candidate deleted.');
    loadAdminData();
  };

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <section className="dashboard-hero">
          <div>
            <p className="eyebrow">Election board workspace</p>
            <h1>Admin Command Center</h1>
            <p>Run verified student elections, manage candidates, close polls, and publish results from one dashboard.</p>
          </div>
          <button onClick={openCreateElection} className="btn-primary">+ New Election</button>
        </section>

        {notice && <div className="notice success">{notice}</div>}
        {errorMsg && <div className="notice error">{errorMsg}</div>}

        <section className="metric-grid">
          <Metric label="Registered students" value={stats.totalStudents} />
          <Metric label="Pending approvals" value={stats.pendingStudents} tone="warning" />
          <Metric label="Live elections" value={stats.activeElections} tone="success" />
          <Metric label="Ballots cast" value={stats.totalVotesCast} tone="info" />
        </section>

        {loading ? (
          <div className="glass-card loading-card">Loading admin data...</div>
        ) : (
          <>
            <section className="glass-card panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Voter verification</p>
                  <h2>Pending Student Registrations</h2>
                </div>
              </div>
              {pendingVoters.length === 0 ? (
                <p className="muted">No student registrations are waiting for approval.</p>
              ) : (
                <div className="table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr><th>Name</th><th>Student ID</th><th>Email</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {pendingVoters.map((student) => (
                        <tr key={student.id}>
                          <td>{student.fullName}</td>
                          <td><span className="mono-pill">{student.studentId}</span></td>
                          <td>{student.email}</td>
                          <td className="table-actions">
                            <button className="btn-primary compact" onClick={() => approveVoter(student.id, student.fullName)}>Approve</button>
                            <button className="btn-secondary compact danger" onClick={() => rejectVoter(student.id, student.fullName)}>Reject</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="glass-card panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">Election management</p>
                  <h2>Campaigns, Candidates, and Results</h2>
                </div>
              </div>
              <div className="election-list">
                {elections.map((election) => (
                  <article className="election-admin-card" key={election.id}>
                    <div>
                      <span className={`badge ${election.status === 'ACTIVE' ? 'badge-active' : election.status === 'UPCOMING' ? 'badge-upcoming' : 'badge-completed'}`}>{election.status}</span>
                      <h3>{election.title}</h3>
                      <p>{election.description}</p>
                      <div className="date-row">
                        <span>{new Date(election.startTime).toLocaleString()}</span>
                        <span>{new Date(election.endTime).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="candidate-strip">
                      {election.candidates.map((candidate) => (
                        <div className="candidate-chip" key={candidate.id}>
                          <img src={candidate.photoUrl} alt={candidate.name} />
                          <span>{candidate.name}</span>
                          {election.status !== 'COMPLETED' && (
                            <button onClick={() => deleteCandidate(candidate.id, candidate.name)}>Delete</button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="admin-actions">
                      {election.status === 'UPCOMING' && <button className="btn-primary compact" onClick={() => startElection(election.id)}>Start</button>}
                      {election.status === 'ACTIVE' && <button className="btn-secondary compact warning" onClick={() => endElection(election.id)}>End</button>}
                      {election.status === 'COMPLETED' && <button className="btn-primary compact" onClick={() => navigate(`/results/${election.id}`)}>Results</button>}
                      {election.status !== 'COMPLETED' && <button className="btn-secondary compact" onClick={() => openEditElection(election)}>Edit</button>}
                      {election.status !== 'COMPLETED' && <button className="btn-secondary compact" onClick={() => setCandidateElectionId(election.id)}>+ Candidate</button>}
                      <button className="btn-secondary compact danger" onClick={() => deleteElection(election.id, election.title)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}

        {electionModalOpen && (
          <Modal title={editingElectionId ? 'Edit Election' : 'Schedule Election'} onClose={() => { setEditingElectionId(null); setElectionModalOpen(false); setElectionForm(emptyElectionForm); }}>
            <form onSubmit={saveElection} className="stack-form">
              <input className="glass-input" placeholder="Election title" value={electionForm.title} onChange={(e) => setElectionForm({ ...electionForm, title: e.target.value })} required />
              <textarea className="glass-input" placeholder="Description" value={electionForm.description} onChange={(e) => setElectionForm({ ...electionForm, description: e.target.value })} required />
              <input className="glass-input" type="datetime-local" value={electionForm.startTime} onChange={(e) => setElectionForm({ ...electionForm, startTime: e.target.value })} required />
              <input className="glass-input" type="datetime-local" value={electionForm.endTime} onChange={(e) => setElectionForm({ ...electionForm, endTime: e.target.value })} required />
              <button className="btn-primary" type="submit">{editingElectionId ? 'Save Changes' : 'Create Election'}</button>
            </form>
          </Modal>
        )}

        {candidateElectionId && (
          <Modal title={`Add Candidate${activeElection ? ` - ${activeElection.title}` : ''}`} onClose={() => setCandidateElectionId(null)}>
            <form onSubmit={saveCandidate} className="stack-form">
              <input className="glass-input" placeholder="Candidate name" value={candidateForm.name} onChange={(e) => setCandidateForm({ ...candidateForm, name: e.target.value })} required />
              <input className="glass-input" placeholder="Slate or club" value={candidateForm.partyAffiliation} onChange={(e) => setCandidateForm({ ...candidateForm, partyAffiliation: e.target.value })} required />
              <textarea className="glass-input" placeholder="Manifesto" value={candidateForm.manifesto} onChange={(e) => setCandidateForm({ ...candidateForm, manifesto: e.target.value })} required />
              <input className="glass-input" type="url" placeholder="Photo URL (optional)" value={candidateForm.photoUrl} onChange={(e) => setCandidateForm({ ...candidateForm, photoUrl: e.target.value })} />
              <button className="btn-primary" type="submit">Add Candidate</button>
            </form>
          </Modal>
        )}
      </main>
    </>
  );
};

const Metric = ({ label, value, tone = 'default' }) => (
  <div className={`glass-card metric-card ${tone}`}>
    <span>{value}</span>
    <p>{label}</p>
  </div>
);

const Modal = ({ title, children, onClose }) => (
  <div className="modal-backdrop">
    <section className="glass-container modal-panel">
      <div className="panel-heading">
        <h2>{title}</h2>
        <button className="icon-button" onClick={onClose} aria-label="Close">x</button>
      </div>
      {children}
    </section>
  </div>
);

export default AdminDashboard;

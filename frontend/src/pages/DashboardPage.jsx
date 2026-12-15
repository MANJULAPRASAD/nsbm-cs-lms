import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  FileText,
  Megaphone,
  Search,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { isStaff } = useAuth();
  const [modules, setModules] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Announcement form state (for lecturer/admin)
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {};
        if (semesterFilter !== 'all') params.semester = semesterFilter;
        if (search.trim()) params.search = search.trim();

        const [modRes, annRes] = await Promise.all([
          api.get('/modules', { params }),
          api.get('/announcements'),
        ]);
        setModules(modRes.data);
        setAnnouncements(annRes.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load LMS data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [semesterFilter, search]);

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setPosting(true);
    try {
      const { data } = await api.post('/announcements', {
        title,
        body,
        course_module_id: selectedModuleId || null,
      });
      setAnnouncements((prev) => [data, ...prev]);
      setTitle('');
      setBody('');
      setSelectedModuleId('');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not post announcement.');
    } finally {
      setPosting(false);
    }
  };

  const totalCredits = modules.reduce((sum, m) => sum + (m.credits || 0), 0);
  const totalAssignments = modules.reduce((sum, m) => sum + (m.assignments_count || 0), 0);

  return (
    <div>
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Year 1 Computer Science Workspace</h1>
          <p className="text-muted small mb-0">
            Browse NSBM Year 1 modules, weekly lecture materials, assignments, and announcements.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small">Shown Modules</div>
                <div className="h4 fw-bold mb-0">{modules.length}</div>
              </div>
              <BookOpen className="text-primary" size={28} />
            </div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small">Total Credits (Shown)</div>
                <div className="h4 fw-bold mb-0">{totalCredits}</div>
              </div>
              <CalendarDays className="text-success" size={28} />
            </div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small">Active Assignments</div>
                <div className="h4 fw-bold mb-0">{totalAssignments}</div>
              </div>
              <FileText className="text-warning" size={28} />
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-3">
          <div className="row g-2 align-items-center">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <Search size={16} className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search by code (CS104) or module name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-7 d-flex flex-wrap gap-2 justify-content-md-end">
              {[
                { key: 'all', label: 'All Semesters' },
                { key: '1', label: 'Semester 1 (CS101–CS106)' },
                { key: '2', label: 'Semester 2 (CS107–CS111)' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSemesterFilter(tab.key)}
                  className={`btn btn-sm ${
                    semesterFilter === tab.key ? 'btn-dark' : 'btn-outline-secondary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        {/* Modules Grid */}
        <div className="col-xl-8">
          {loading ? (
            <div className="text-center py-5 text-muted">Loading modules...</div>
          ) : modules.length === 0 ? (
            <div className="card border-0 shadow-sm">
              <div className="card-body text-center py-5 text-muted">
                No modules match your current filter.
              </div>
            </div>
          ) : (
            <div className="row g-3">
              {modules.map((mod) => (
                <div className="col-md-6" key={mod.id}>
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <span className="badge text-bg-dark">{mod.code}</span>
                        <span className="badge text-bg-light border text-dark">
                          Sem {mod.semester} • {mod.credits} Credits
                        </span>
                      </div>
                      <h2 className="h6 fw-bold mb-2">{mod.title}</h2>
                      <p className="text-muted small flex-grow-1 mb-3">{mod.description}</p>
                      <div className="d-flex justify-content-between align-items-center pt-2 border-top small">
                        <span className="text-muted">
                          {mod.weeks_count} Wk • {mod.assignments_count} Asg
                        </span>
                        <Link
                          to={`/modules/${mod.id}`}
                          className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                        >
                          <span>Open Module</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Announcements Panel */}
        <div className="col-xl-4">
          <div className="card border-0 shadow-sm mb-3">
            <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
              <Megaphone size={18} className="text-primary" />
              <span>Announcements</span>
            </div>
            <div className="card-body">
              {isStaff && (
                <form onSubmit={handleCreateAnnouncement} className="mb-4 pb-3 border-bottom">
                  <div className="small fw-semibold mb-2">Post New Notice</div>
                  <select
                    className="form-select form-select-sm mb-2"
                    value={selectedModuleId}
                    onChange={(e) => setSelectedModuleId(e.target.value)}
                  >
                    <option value="">Global Notice (All Year 1 CS)</option>
                    {modules.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} — {m.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="form-control form-control-sm mb-2"
                    placeholder="Announcement title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                  <textarea
                    className="form-control form-control-sm mb-2"
                    rows="2"
                    placeholder="Write details for students..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    required
                  />
                  <button
                    type="submit"
                    className="btn btn-dark btn-sm w-100"
                    disabled={posting}
                  >
                    {posting ? 'Posting...' : 'Publish Announcement'}
                  </button>
                </form>
              )}

              {announcements.length === 0 ? (
                <div className="text-muted small">No announcements yet.</div>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {announcements.map((item) => (
                    <div key={item.id} className="p-3 rounded bg-light border">
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                        <span className="badge text-bg-info">
                          {item.module ? item.module.code : 'GLOBAL'}
                        </span>
                        <small className="text-muted">{item.author?.name}</small>
                      </div>
                      <div className="fw-semibold small mb-1">{item.title}</div>
                      <p className="small text-secondary mb-0">{item.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card border-0 shadow-sm bg-light">
            <div className="card-body small text-muted d-flex align-items-start gap-2">
              <Bell size={16} className="mt-1 flex-shrink-0 text-secondary" />
              <div>
                Select any module card to view weekly lecture notes, download resources, or submit
                and grade assignments.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
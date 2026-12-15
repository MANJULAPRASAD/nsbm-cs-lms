import { useEffect, useState } from 'react';
import { Calendar, CheckSquare, ClipboardList, Clock, Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TimetableAttendancePage() {
  const { user, isStaff } = useAuth();

  const [activeSection, setActiveSection] = useState('timetable');
  const [semesterFilter, setSemesterFilter] = useState('all');

  // Timetable state
  const [batch, setBatch] = useState(user?.batch || '26.1');
  const [slots, setSlots] = useState([]);
  const [modules, setModules] = useState([]);
  const [loadingTimetable, setLoadingTimetable] = useState(true);

  // Add slot form state (lecturer/admin)
  const [slotModuleId, setSlotModuleId] = useState('');
  const [slotBatch, setSlotBatch] = useState(user?.batch || '26.1');
  const [slotSemester, setSlotSemester] = useState('1');
  const [slotDay, setSlotDay] = useState('Monday');
  const [slotStart, setSlotStart] = useState('08:30');
  const [slotEnd, setSlotEnd] = useState('10:30');
  const [slotType, setSlotType] = useState('lecture');
  const [slotVenue, setSlotVenue] = useState('Auditorium 01');
  const [savingSlot, setSavingSlot] = useState(false);

  // Attendance state
  const [attendanceData, setAttendanceData] = useState(null);
  const [loadingAttendance, setLoadingAttendance] = useState(true);

  // Log session form state (lecturer/admin)
  const [attModuleId, setAttModuleId] = useState('');
  const [attBatch, setAttBatch] = useState(user?.batch || '26.1');
  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0, 10));
  const [attType, setAttType] = useState('lecture');
  const [attTopic, setAttTopic] = useState('');
  const [studentStatuses, setStudentStatuses] = useState({});
  const [savingAttendance, setSavingAttendance] = useState(false);

  const [error, setError] = useState('');

  const loadTimetable = async () => {
    setLoadingTimetable(true);
    setError('');
    try {
      const { data } = await api.get('/timetable', {
        params: {
          batch,
          semester: semesterFilter,
        },
      });
      setSlots(data.slots || []);
      setModules(data.modules || []);
      if (data.modules?.length > 0) {
        setSlotModuleId((prev) => prev || String(data.modules[0].id));
        setAttModuleId((prev) => prev || String(data.modules[0].id));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load timetable.');
    } finally {
      setLoadingTimetable(false);
    }
  };

  const loadAttendance = async () => {
    setLoadingAttendance(true);
    setError('');
    try {
      const { data } = await api.get('/attendance');
      setAttendanceData(data);
      if (data.students?.length > 0) {
        setStudentStatuses((prev) => {
          const next = { ...prev };
          data.students.forEach((st) => {
            if (!next[st.id]) next[st.id] = 'present';
          });
          return next;
        });
      }
      if (data.modules?.length > 0 && !attModuleId) {
        setAttModuleId(String(data.modules[0].id));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attendance data.');
    } finally {
      setLoadingAttendance(false);
    }
  };

  useEffect(() => {
    loadTimetable();
  }, [batch, semesterFilter]);

  useEffect(() => {
    loadAttendance();
  }, []);

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!slotModuleId) return;
    setSavingSlot(true);
    try {
      await api.post('/timetable', {
        course_module_id: Number(slotModuleId),
        batch: slotBatch.trim() || '26.1',
        semester: Number(slotSemester),
        day_of_week: slotDay,
        start_time: slotStart,
        end_time: slotEnd,
        session_type: slotType,
        venue: slotVenue.trim(),
      });
      setAttTopic('');
      await loadTimetable();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not add timetable slot.');
    } finally {
      setSavingSlot(false);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!window.confirm('Remove this timetable slot?')) return;
    try {
      await api.delete(`/timetable/${slotId}`);
      setSlots((prev) => prev.filter((s) => s.id !== slotId));
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete slot.');
    }
  };

  const handleCreateAttendanceSession = async (e) => {
    e.preventDefault();
    const students = attendanceData?.students || [];
    if (!attModuleId || students.length === 0) {
      alert('No students available to mark attendance for.');
      return;
    }

    setSavingAttendance(true);
    try {
      const records = students.map((st) => ({
        student_id: st.id,
        status: studentStatuses[st.id] || 'present',
      }));

      await api.post('/attendance', {
        course_module_id: Number(attModuleId),
        batch: attBatch.trim() || '26.1',
        session_date: attDate,
        session_type: attType,
        topic: attTopic.trim(),
        records,
      });

      setAttTopic('');
      await loadAttendance();
      alert('Attendance session logged successfully.');
    } catch (err) {
      alert(err.response?.data?.message || 'Could not save attendance.');
    } finally {
      setSavingAttendance(false);
    }
  };

  const typeBadge = (type) => {
    switch (type) {
      case 'lab':
        return <span className="badge text-bg-success text-uppercase">Lab</span>;
      case 'tutorial':
        return <span className="badge text-bg-info text-uppercase">Tutorial</span>;
      default:
        return <span className="badge text-bg-primary text-uppercase">Lecture</span>;
    }
  };

  const statusBadge = (status) => {
    switch (status) {
      case 'present':
        return <span className="badge text-bg-success">Present</span>;
      case 'late':
        return <span className="badge text-bg-warning text-dark">Late</span>;
      default:
        return <span className="badge text-bg-danger">Absent</span>;
    }
  };

  const groupedByDay = DAYS.map((day) => ({
    day,
    items: slots.filter((s) => s.day_of_week === day),
  })).filter((group) => group.items.length > 0);

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Timetable, Lab Sessions & Attendance</h1>
          <p className="text-muted small mb-0">
            Weekly lecture, tutorial, and lab schedules for Batch {batch} alongside session attendance tracking.
          </p>
        </div>

        <div className="btn-group">
          <button
            type="button"
            className={`btn btn-sm ${
              activeSection === 'timetable' ? 'btn-dark' : 'btn-outline-secondary'
            }`}
            onClick={() => setActiveSection('timetable')}
          >
            <span className="d-inline-flex align-items-center gap-1">
              <Calendar size={15} /> Weekly Timetable
            </span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              activeSection === 'attendance' ? 'btn-dark' : 'btn-outline-secondary'
            }`}
            onClick={() => setActiveSection('attendance')}
          >
            <span className="d-inline-flex align-items-center gap-1">
              <CheckSquare size={15} /> Attendance
            </span>
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* SECTION 1: WEEKLY TIMETABLE & LAB SCHEDULE */}
      {activeSection === 'timetable' && (
        <div>
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-3">
              <div className="row g-2 align-items-center">
                <div className="col-sm-4 col-md-3">
                  <label className="form-label small text-muted mb-1">Batch</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={batch}
                    onChange={(e) => setBatch(e.target.value)}
                    placeholder="26.1"
                  />
                </div>
                <div className="col-sm-8 col-md-9 d-flex flex-wrap gap-2 justify-content-md-end align-items-end">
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
                        semesterFilter === tab.key ? 'btn-primary' : 'btn-outline-secondary'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className={isStaff ? 'col-xl-8' : 'col-12'}>
              {loadingTimetable ? (
                <div className="py-5 text-center text-muted">Loading timetable slots...</div>
              ) : groupedByDay.length === 0 ? (
                <div className="card border-0 shadow-sm">
                  <div className="card-body text-center py-5 text-muted">
                    No timetable slots scheduled for Batch {batch} under this filter yet.
                  </div>
                </div>
              ) : (
                groupedByDay.map((group) => (
                  <div key={group.day} className="card border-0 shadow-sm mb-3">
                    <div className="card-header bg-white fw-bold">{group.day}</div>
                    <div className="card-body p-0">
                      <div className="table-responsive">
                        <table className="table align-middle mb-0">
                          <thead>
                            <tr>
                              <th>Time</th>
                              <th>Module</th>
                              <th>Type</th>
                              <th>Venue</th>
                              {isStaff && <th className="text-end">Action</th>}
                            </tr>
                          </thead>
                          <tbody>
                            {group.items.map((slot) => (
                              <tr key={slot.id}>
                                <td className="small fw-semibold text-nowrap">
                                  <span className="d-inline-flex align-items-center gap-1">
                                    <Clock size={14} className="text-muted" />
                                    {slot.start_time} – {slot.end_time}
                                  </span>
                                </td>
                                <td>
                                  <span className="badge text-bg-dark me-2">{slot.module?.code}</span>
                                  <span className="small fw-medium">{slot.module?.title}</span>
                                  <div className="small text-muted">
                                    Sem {slot.semester} • Batch {slot.batch}
                                  </div>
                                </td>
                                <td>{typeBadge(slot.session_type)}</td>
                                <td className="small">{slot.venue}</td>
                                {isStaff && (
                                  <td className="text-end">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteSlot(slot.id)}
                                      className="btn btn-outline-danger btn-sm py-0 px-1"
                                      title="Delete slot"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {isStaff && (
              <div className="col-xl-4">
                <div className="card border-0 shadow-sm">
                  <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
                    <Plus size={17} className="text-primary" />
                    <span>Add Class or Lab Slot</span>
                  </div>
                  <div className="card-body">
                    <form onSubmit={handleAddSlot}>
                      <div className="mb-2">
                        <label className="form-label small">Module</label>
                        <select
                          className="form-select form-select-sm"
                          value={slotModuleId}
                          onChange={(e) => setSlotModuleId(e.target.value)}
                          required
                        >
                          {modules.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.code} — {m.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="row g-2 mb-2">
                        <div className="col-6">
                          <label className="form-label small">Batch</label>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={slotBatch}
                            onChange={(e) => setSlotBatch(e.target.value)}
                            required
                          />
                        </div>
                        <div className="col-6">
                          <label className="form-label small">Semester</label>
                          <select
                            className="form-select form-select-sm"
                            value={slotSemester}
                            onChange={(e) => setSlotSemester(e.target.value)}
                          >
                            <option value="1">Semester 1</option>
                            <option value="2">Semester 2</option>
                          </select>
                        </div>
                      </div>
                      <div className="row g-2 mb-2">
                        <div className="col-6">
                          <label className="form-label small">Day</label>
                          <select
                            className="form-select form-select-sm"
                            value={slotDay}
                            onChange={(e) => setSlotDay(e.target.value)}
                          >
                            {DAYS.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-6">
                          <label className="form-label small">Session Type</label>
                          <select
                            className="form-select form-select-sm"
                            value={slotType}
                            onChange={(e) => setSlotType(e.target.value)}
                          >
                            <option value="lecture">Lecture</option>
                            <option value="tutorial">Tutorial</option>
                            <option value="lab">Lab</option>
                          </select>
                        </div>
                      </div>
                      <div className="row g-2 mb-2">
                        <div className="col-6">
                          <label className="form-label small">Start Time</label>
                          <input
                            type="time"
                            className="form-control form-control-sm"
                            value={slotStart}
                            onChange={(e) => setSlotStart(e.target.value)}
                            required
                          />
                        </div>
                        <div className="col-6">
                          <label className="form-label small">End Time</label>
                          <input
                            type="time"
                            className="form-control form-control-sm"
                            value={slotEnd}
                            onChange={(e) => setSlotEnd(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                      <div className="mb-3">
                        <label className="form-label small">Hall / Lab Venue</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="e.g., Computing Lab 02"
                          value={slotVenue}
                          onChange={(e) => setSlotVenue(e.target.value)}
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="btn btn-dark btn-sm w-100"
                        disabled={savingSlot}
                      >
                        {savingSlot ? 'Saving...' : 'Add to Timetable'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 2: ATTENDANCE LOGGING & TRACKING */}
      {activeSection === 'attendance' && (
        <div>
          {loadingAttendance ? (
            <div className="py-5 text-center text-muted">Loading attendance records...</div>
          ) : !attendanceData ? null : (
            <>
              {/* Overall Summary Card */}
              <div className="row g-3 mb-4">
                <div className="col-sm-4">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                      <div className="text-muted small">Overall Attendance</div>
                      <div className="h4 fw-bold mb-0">
                        {attendanceData.summary.overall_percentage !== null
                          ? `${attendanceData.summary.overall_percentage}%`
                          : '—'}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-sm-4">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                      <div className="text-muted small">Logged Sessions</div>
                      <div className="h4 fw-bold mb-0">{attendanceData.summary.total_sessions}</div>
                    </div>
                  </div>
                </div>
                <div className="col-sm-4">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                      <div className="text-muted small">CS Modules Tracked</div>
                      <div className="h4 fw-bold mb-0">{attendanceData.summary.modules_tracked}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="row g-4">
                <div className={isStaff ? 'col-xl-7' : 'col-12'}>
                  {/* Per-Module Attendance Percentage */}
                  <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white fw-semibold">
                      Attendance Percentage by Module
                    </div>
                    <div className="card-body">
                      <div className="table-responsive">
                        <table className="table align-middle mb-0">
                          <thead>
                            <tr>
                              <th>Module</th>
                              <th>Sessions</th>
                              <th>Present</th>
                              <th>Late</th>
                              <th>Absent</th>
                              <th>Attendance %</th>
                            </tr>
                          </thead>
                          <tbody>
                            {attendanceData.module_stats.map((row) => (
                              <tr key={row.module.id}>
                                <td>
                                  <span className="badge text-bg-dark me-2">{row.module.code}</span>
                                  <span className="small">{row.module.title}</span>
                                </td>
                                <td className="small">{row.sessions_count}</td>
                                <td className="small text-success fw-semibold">{row.present_count}</td>
                                <td className="small text-warning fw-semibold">{row.late_count}</td>
                                <td className="small text-danger fw-semibold">{row.absent_count}</td>
                                <td>
                                  {row.percentage !== null ? (
                                    <span
                                      className={`badge ${
                                        row.percentage >= 80
                                          ? 'text-bg-success'
                                          : row.percentage >= 60
                                          ? 'text-bg-warning text-dark'
                                          : 'text-bg-danger'
                                      }`}
                                    >
                                      {row.percentage}%
                                    </span>
                                  ) : (
                                    <span className="text-muted small">No sessions</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Logged Sessions History */}
                  <div className="card border-0 shadow-sm">
                    <div className="card-header bg-white fw-semibold">Recent Class & Lab Sessions</div>
                    <div className="card-body">
                      {attendanceData.sessions.length === 0 ? (
                        <div className="text-muted small">No attendance sessions logged yet.</div>
                      ) : (
                        <div className="list-group list-group-flush">
                          {attendanceData.sessions.map((sess) => (
                            <div
                              key={sess.id}
                              className="list-group-item px-0 d-flex justify-content-between align-items-center gap-2"
                            >
                              <div>
                                <span className="badge text-bg-secondary me-2">
                                  {sess.module?.code}
                                </span>
                                <span className="fw-semibold small">{sess.topic}</span>
                                <div className="small text-muted">
                                  {sess.session_date} • {sess.session_type.toUpperCase()} • Batch{' '}
                                  {sess.batch}
                                </div>
                              </div>
                              {!isStaff && statusBadge(sess.my_status)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Staff Roll-Call Logger */}
                {isStaff && (
                  <div className="col-xl-5">
                    <div className="card border-0 shadow-sm">
                      <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
                        <ClipboardList size={17} className="text-success" />
                        <span>Log Session Attendance</span>
                      </div>
                      <div className="card-body">
                        <form onSubmit={handleCreateAttendanceSession}>
                          <div className="mb-2">
                            <label className="form-label small">Module</label>
                            <select
                              className="form-select form-select-sm"
                              value={attModuleId}
                              onChange={(e) => setAttModuleId(e.target.value)}
                              required
                            >
                              {attendanceData.modules.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.code} — {m.title}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="row g-2 mb-2">
                            <div className="col-6">
                              <label className="form-label small">Date</label>
                              <input
                                type="date"
                                className="form-control form-control-sm"
                                value={attDate}
                                onChange={(e) => setAttDate(e.target.value)}
                                required
                              />
                            </div>
                            <div className="col-6">
                              <label className="form-label small">Session Type</label>
                              <select
                                className="form-select form-select-sm"
                                value={attType}
                                onChange={(e) => setAttType(e.target.value)}
                              >
                                <option value="lecture">Lecture</option>
                                <option value="tutorial">Tutorial</option>
                                <option value="lab">Lab</option>
                              </select>
                            </div>
                          </div>
                          <div className="row g-2 mb-2">
                            <div className="col-5">
                              <label className="form-label small">Batch</label>
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                value={attBatch}
                                onChange={(e) => setAttBatch(e.target.value)}
                                required
                              />
                            </div>
                            <div className="col-7">
                              <label className="form-label small">Session Topic</label>
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="e.g., Lab 03: SQL Joins"
                                value={attTopic}
                                onChange={(e) => setAttTopic(e.target.value)}
                                required
                              />
                            </div>
                          </div>

                          <div className="small fw-semibold mt-3 mb-2">
                            Student Roll Call ({attendanceData.students.length})
                          </div>
                          {attendanceData.students.length === 0 ? (
                            <div className="small text-muted mb-3">
                              No student accounts found.
                            </div>
                          ) : (
                            <div className="border rounded p-2 mb-3 bg-light" style={{ maxHeight: '260px', overflowY: 'auto' }}>
                              {attendanceData.students.map((st) => (
                                <div
                                  key={st.id}
                                  className="d-flex justify-content-between align-items-center py-1 border-bottom small"
                                >
                                  <div>
                                    <div className="fw-semibold">{st.name}</div>
                                    <div className="text-muted">
                                      {st.student_index || 'No Index'} • Batch {st.batch || '26.1'}
                                    </div>
                                  </div>
                                  <select
                                    className="form-select form-select-sm w-auto"
                                    value={studentStatuses[st.id] || 'present'}
                                    onChange={(e) =>
                                      setStudentStatuses((prev) => ({
                                        ...prev,
                                        [st.id]: e.target.value,
                                      }))
                                    }
                                  >
                                    <option value="present">Present</option>
                                    <option value="late">Late</option>
                                    <option value="absent">Absent</option>
                                  </select>
                                </div>
                              ))}
                            </div>
                          )}

                          <button
                            type="submit"
                            className="btn btn-success btn-sm w-100"
                            disabled={savingAttendance}
                          >
                            {savingAttendance ? 'Saving Attendance...' : 'Save Attendance Session'}
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
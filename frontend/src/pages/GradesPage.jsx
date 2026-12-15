import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CalendarClock, CheckCircle2, ClipboardCheck } from 'lucide-react';
import api from '../api/client';

export default function GradesPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/gradebook')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load gradebook.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-5 text-center text-muted">Loading gradebook...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return null;

  const { summary, upcoming_deadlines, assignments, quizzes } = data;

  const statusBadge = (status) => {
    switch (status) {
      case 'graded':
        return <span className="badge text-bg-success">Graded</span>;
      case 'submitted':
        return <span className="badge text-bg-primary">Submitted</span>;
      case 'overdue':
        return <span className="badge text-bg-danger">Overdue</span>;
      default:
        return <span className="badge text-bg-warning text-dark">Upcoming</span>;
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Gradebook & Upcoming Deadlines</h1>
        <p className="text-muted small mb-0">
          Track assignment marks, quiz scores, lecturer feedback, and upcoming coursework due dates.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Overall Score</div>
                <div className="h4 fw-bold mb-0">
                  {summary.overall_percentage !== null ? `${summary.overall_percentage}%` : '—'}
                </div>
              </div>
              <Award className="text-primary" size={28} />
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Upcoming Deadlines</div>
                <div className="h4 fw-bold mb-0">{summary.upcoming_count}</div>
              </div>
              <CalendarClock className="text-warning" size={28} />
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Graded Assignments</div>
                <div className="h4 fw-bold mb-0">{summary.graded_assignments_count}</div>
              </div>
              <CheckCircle2 className="text-success" size={28} />
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">Quizzes Completed</div>
                <div className="h4 fw-bold mb-0">{summary.quizzes_taken_count}</div>
              </div>
              <ClipboardCheck className="text-info" size={28} />
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Deadlines */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white fw-semibold">Upcoming Deadlines</div>
        <div className="card-body">
          {upcoming_deadlines.length === 0 ? (
            <div className="text-muted small">No upcoming assignment deadlines right now.</div>
          ) : (
            <div className="list-group list-group-flush">
              {upcoming_deadlines.map((item) => (
                <div
                  key={item.id}
                  className="list-group-item px-0 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2"
                >
                  <div>
                    <span className="badge text-bg-dark me-2">{item.module?.code}</span>
                    <span className="fw-semibold">{item.title}</span>
                    <div className="small text-muted mt-1">
                      Due: {item.due_date ? new Date(item.due_date).toLocaleString() : 'No due date'} •{' '}
                      {item.max_marks} Marks
                    </div>
                  </div>
                  <Link
                    to={`/modules/${item.module?.id}`}
                    className="btn btn-outline-primary btn-sm"
                  >
                    Go to Module
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Assignment Grades Table */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white fw-semibold">Assignment Marks & Feedback</div>
        <div className="card-body">
          {assignments.length === 0 ? (
            <div className="text-muted small">No assignments available yet.</div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Module</th>
                    <th>Assignment</th>
                    <th>Status</th>
                    <th>Score</th>
                    <th>Feedback</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <span className="badge text-bg-secondary">{row.module?.code}</span>
                      </td>
                      <td className="fw-medium">{row.title}</td>
                      <td>{statusBadge(row.status)}</td>
                      <td>
                        {row.marks_awarded !== null
                          ? `${row.marks_awarded} / ${row.max_marks}`
                          : `— / ${row.max_marks}`}
                      </td>
                      <td className="small text-muted">
                        {row.lecturer_feedback || 'No feedback yet'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quiz Attempts Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-semibold">Quiz Results</div>
        <div className="card-body">
          {quizzes.length === 0 ? (
            <div className="text-muted small">No quiz attempts recorded yet.</div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Module</th>
                    <th>Quiz</th>
                    <th>Score</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {quizzes.map((att) => (
                    <tr key={att.id}>
                      <td>
                        <span className="badge text-bg-info">{att.quiz?.module?.code}</span>
                      </td>
                      <td className="fw-medium">{att.quiz?.title}</td>
                      <td>
                        <strong>{att.score}</strong> / {att.total_marks}
                      </td>
                      <td className="small text-muted">
                        {new Date(att.submitted_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
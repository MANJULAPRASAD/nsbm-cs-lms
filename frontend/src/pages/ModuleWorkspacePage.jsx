import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  CheckCircle2,
  ExternalLink,
  FilePlus2,
  FolderPlus,
  MessageSquare,
  Pin,
  Plus,
  Send,
  Upload,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ModuleWorkspacePage() {
  const { id } = useParams();
  const { user, isStaff } = useAuth();

  const [moduleData, setModuleData] = useState(null);
  const [activeTab, setActiveTab] = useState('materials');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add Week form state
  const [weekNumber, setWeekNumber] = useState(2);
  const [topicTitle, setTopicTitle] = useState('');
  const [weekSummary, setWeekSummary] = useState('');

  // Upload Material form state
  const [targetWeekId, setTargetWeekId] = useState('');
  const [matTitle, setMatTitle] = useState('');
  const [matType, setMatType] = useState('pdf');
  const [matUrl, setMatUrl] = useState('');
  const [matFile, setMatFile] = useState(null);

  // Create Assignment form state
  const [asgTitle, setAsgTitle] = useState('');
  const [asgInstructions, setAsgInstructions] = useState('');
  const [asgDueDate, setAsgDueDate] = useState('');
  const [asgMaxMarks, setAsgMaxMarks] = useState(100);

  // Student Submission state (keyed by assignment id)
  const [subFiles, setSubFiles] = useState({});
  const [subNotes, setSubNotes] = useState({});

  // Lecturer Grading state (keyed by submission id)
  const [gradeInputs, setGradeInputs] = useState({});

  // Discussion Forum state
  const [discTitle, setDiscTitle] = useState('');
  const [discBody, setDiscBody] = useState('');
  const [replyInputs, setReplyInputs] = useState({});

  // Quiz Builder state (staff)
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDescription, setQuizDescription] = useState('');
  const [quizTimeLimit, setQuizTimeLimit] = useState(15);
  const [quizQuestions, setQuizQuestions] = useState([
    {
      question: '',
      options: ['', '', '', ''],
      correct_index: 0,
      points: 5,
    },
  ]);

  // Quiz Attempt state (keyed by quizId -> { [qIndex]: selectedOptionIndex })
  const [quizAnswers, setQuizAnswers] = useState({});

  const loadModule = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/modules/${id}`);
      setModuleData(data);
      if (data.weeks?.length > 0 && !targetWeekId) {
        setTargetWeekId(String(data.weeks[0].id));
        setWeekNumber(data.weeks.length + 1);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load module.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModule();
  }, [id]);

  const handleAddWeek = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/modules/${id}/weeks`, {
        week_number: Number(weekNumber),
        topic_title: topicTitle,
        summary: weekSummary,
      });
      setTopicTitle('');
      setWeekSummary('');
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not add week.');
    }
  };

  const handleUploadMaterial = async (e) => {
    e.preventDefault();
    if (!targetWeekId) return;
    const formData = new FormData();
    formData.append('title', matTitle);
    formData.append('type', matType);
    if (matUrl.trim()) formData.append('external_url', matUrl.trim());
    if (matFile) formData.append('file', matFile);

    try {
      await api.post(`/weeks/${targetWeekId}/materials`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMatTitle('');
      setMatUrl('');
      setMatFile(null);
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not upload material.');
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/modules/${id}/assignments`, {
        title: asgTitle,
        instructions: asgInstructions,
        due_date: asgDueDate,
        max_marks: Number(asgMaxMarks),
      });
      setAsgTitle('');
      setAsgInstructions('');
      setAsgDueDate('');
      setAsgMaxMarks(100);
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not create assignment.');
    }
  };

  const handleSubmitAssignment = async (e, assignmentId) => {
    e.preventDefault();
    const file = subFiles[assignmentId];
    if (!file) {
      alert('Please choose a file to submit.');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    if (subNotes[assignmentId]) {
      formData.append('student_note', subNotes[assignmentId]);
    }

    try {
      await api.post(`/assignments/${assignmentId}/submit`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert('Assignment submitted successfully.');
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Submission failed.');
    }
  };

  const handleGradeSubmission = async (e, submissionId) => {
    e.preventDefault();
    const current = gradeInputs[submissionId] || {};
    try {
      await api.patch(`/submissions/${submissionId}/grade`, {
        marks_awarded: Number(current.marks_awarded),
        lecturer_feedback: current.lecturer_feedback || '',
      });
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save grade.');
    }
  };

  // Discussion handlers
  const handleCreateDiscussion = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/modules/${id}/discussions`, {
        title: discTitle,
        body: discBody,
      });
      setDiscTitle('');
      setDiscBody('');
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not start discussion.');
    }
  };

  const handleCreateReply = async (e, discussionId) => {
    e.preventDefault();
    const text = (replyInputs[discussionId] || '').trim();
    if (!text) return;
    try {
      await api.post(`/discussions/${discussionId}/replies`, { body: text });
      setReplyInputs((prev) => ({ ...prev, [discussionId]: '' }));
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not post reply.');
    }
  };

  const handleToggleDiscussionStatus = async (discussion, field) => {
    try {
      await api.patch(`/discussions/${discussion.id}/status`, {
        [field]: !discussion[field],
      });
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update discussion status.');
    }
  };

  // Quiz builder & attempt handlers
  const addQuestionField = () => {
    setQuizQuestions((prev) => [
      ...prev,
      { question: '', options: ['', '', '', ''], correct_index: 0, points: 5 },
    ]);
  };

  const updateQuestionField = (qIdx, key, value) => {
    setQuizQuestions((prev) =>
      prev.map((q, i) => (i === qIdx ? { ...q, [key]: value } : q))
    );
  };

  const updateOptionField = (qIdx, optIdx, value) => {
    setQuizQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options];
        nextOpts[optIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/modules/${id}/quizzes`, {
        title: quizTitle,
        description: quizDescription,
        time_limit_minutes: Number(quizTimeLimit),
        questions: quizQuestions.map((q) => ({
          ...q,
          correct_index: Number(q.correct_index),
          points: Number(q.points),
        })),
      });
      setQuizTitle('');
      setQuizDescription('');
      setQuizTimeLimit(15);
      setQuizQuestions([{ question: '', options: ['', '', '', ''], correct_index: 0, points: 5 }]);
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not publish quiz.');
    }
  };

  const handleSubmitQuiz = async (e, quizId) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/quizzes/${quizId}/attempt`, {
        answers: quizAnswers[quizId] || {},
      });
      alert(`Quiz submitted! Your score: ${data.score} / ${data.total_marks}`);
      await loadModule();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not submit quiz.');
    }
  };

  const resolveFileUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://127.0.0.1:8000${path}`;
  };

  if (loading) return <div className="py-5 text-center text-muted">Loading module workspace...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!moduleData) return null;

  return (
    <div>
      <div className="mb-3">
        <Link
          to="/"
          className="btn btn-link text-decoration-none px-0 d-inline-flex align-items-center gap-1"
        >
          <ArrowLeft size={16} />
          <span>Back to All Modules</span>
        </Link>
      </div>

      {/* Module Header */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className="badge text-bg-dark fs-6">{moduleData.code}</span>
            <span className="badge text-bg-primary">Semester {moduleData.semester}</span>
            <span className="badge text-bg-light border text-dark">{moduleData.credits} Credits</span>
          </div>
          <h1 className="h4 fw-bold mb-2">{moduleData.title}</h1>
          <p className="text-muted mb-2">{moduleData.description}</p>
          <div className="small text-secondary">
            Lecturer: <strong>{moduleData.lecturer?.name || 'Assigned CS Faculty'}</strong>
          </div>
        </div>
      </div>

      {/* Workspace Tabs */}
      <ul className="nav nav-tabs mb-4 flex-wrap">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link fw-semibold ${activeTab === 'materials' ? 'active' : ''}`}
            onClick={() => setActiveTab('materials')}
          >
            Weekly Materials ({moduleData.weeks?.length || 0})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link fw-semibold ${activeTab === 'assignments' ? 'active' : ''}`}
            onClick={() => setActiveTab('assignments')}
          >
            Assignments ({moduleData.assignments?.length || 0})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link fw-semibold ${activeTab === 'discussions' ? 'active' : ''}`}
            onClick={() => setActiveTab('discussions')}
          >
            Discussion Forum ({moduleData.discussions?.length || 0})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link fw-semibold ${activeTab === 'quizzes' ? 'active' : ''}`}
            onClick={() => setActiveTab('quizzes')}
          >
            Quizzes ({moduleData.quizzes?.length || 0})
          </button>
        </li>
      </ul>

      {/* TAB 1: WEEKLY MATERIALS */}
      {activeTab === 'materials' && (
        <div className="row g-4">
          <div className={isStaff ? 'col-lg-8' : 'col-12'}>
            {moduleData.weeks?.map((week) => (
              <div key={week.id} className="card border-0 shadow-sm mb-3">
                <div className="card-header bg-white py-3">
                  <div className="fw-bold">{week.topic_title}</div>
                  {week.summary && <div className="small text-muted mt-1">{week.summary}</div>}
                </div>
                <div className="card-body">
                  {week.materials?.length === 0 ? (
                    <div className="text-muted small">No materials uploaded for this week yet.</div>
                  ) : (
                    <div className="list-group list-group-flush">
                      {week.materials.map((mat) => (
                        <div
                          key={mat.id}
                          className="list-group-item px-0 d-flex justify-content-between align-items-center gap-2"
                        >
                          <div>
                            <span className="badge text-bg-secondary me-2 text-uppercase">
                              {mat.type}
                            </span>
                            <span className="fw-medium">{mat.title}</span>
                          </div>
                          <div className="d-flex gap-2">
                            {mat.file_path && (
                              <a
                                href={resolveFileUrl(mat.file_path)}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                              >
                                <span>File</span>
                                <ExternalLink size={13} />
                              </a>
                            )}
                            {mat.external_url && (
                              <a
                                href={mat.external_url}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-outline-dark btn-sm d-inline-flex align-items-center gap-1"
                              >
                                <span>Link</span>
                                <ExternalLink size={13} />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {isStaff && (
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm mb-3">
                <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
                  <FolderPlus size={17} className="text-primary" />
                  <span>Add Module Week</span>
                </div>
                <div className="card-body">
                  <form onSubmit={handleAddWeek}>
                    <div className="mb-2">
                      <label className="form-label small">Week Number</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={weekNumber}
                        onChange={(e) => setWeekNumber(e.target.value)}
                        min="1"
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label small">Topic Title</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="e.g., Week 02: Control Structures"
                        value={topicTitle}
                        onChange={(e) => setTopicTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label small">Summary</label>
                      <textarea
                        className="form-control form-control-sm"
                        rows="2"
                        value={weekSummary}
                        onChange={(e) => setWeekSummary(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary btn-sm w-100">
                      Create Week
                    </button>
                  </form>
                </div>
              </div>

              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
                  <Upload size={17} className="text-success" />
                  <span>Upload Study Material</span>
                </div>
                <div className="card-body">
                  <form onSubmit={handleUploadMaterial}>
                    <div className="mb-2">
                      <label className="form-label small">Target Week</label>
                      <select
                        className="form-select form-select-sm"
                        value={targetWeekId}
                        onChange={(e) => setTargetWeekId(e.target.value)}
                        required
                      >
                        {moduleData.weeks?.map((w) => (
                          <option key={w.id} value={w.id}>
                            {w.topic_title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-2">
                      <label className="form-label small">Material Title</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="e.g., Lecture 02 Slides"
                        value={matTitle}
                        onChange={(e) => setMatTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label small">Type</label>
                      <select
                        className="form-select form-select-sm"
                        value={matType}
                        onChange={(e) => setMatType(e.target.value)}
                      >
                        <option value="pdf">PDF</option>
                        <option value="slides">Slides</option>
                        <option value="code">Code</option>
                        <option value="video_link">Video Link</option>
                      </select>
                    </div>
                    <div className="mb-2">
                      <label className="form-label small">File (PDF, ZIP, PPTX, etc.)</label>
                      <input
                        type="file"
                        className="form-control form-control-sm"
                        onChange={(e) => setMatFile(e.target.files?.[0] || null)}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label small">External URL (Optional)</label>
                      <input
                        type="url"
                        className="form-control form-control-sm"
                        placeholder="https://..."
                        value={matUrl}
                        onChange={(e) => setMatUrl(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="btn btn-success btn-sm w-100">
                      Upload Material
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ASSIGNMENTS & SUBMISSIONS */}
      {activeTab === 'assignments' && (
        <div className="row g-4">
          <div className={isStaff ? 'col-lg-8' : 'col-12'}>
            {moduleData.assignments?.length === 0 ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5 text-muted">
                  No assignments published for this module yet.
                </div>
              </div>
            ) : (
              moduleData.assignments.map((asg) => {
                const mySub = asg.submissions?.find((s) => s.student_id === user?.id);

                return (
                  <div key={asg.id} className="card border-0 shadow-sm mb-3">
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <h3 className="h6 fw-bold mb-0">{asg.title}</h3>
                        <span className="badge text-bg-warning text-dark">
                          Max: {asg.max_marks} Marks
                        </span>
                      </div>
                      <p className="small text-secondary mb-2">{asg.instructions}</p>
                      <div className="small text-muted mb-3">
                        Due: <strong>{new Date(asg.due_date).toLocaleString()}</strong>
                      </div>

                      {user?.role === 'student' && (
                        <div className="p-3 rounded bg-light border mb-3">
                          {mySub && (
                            <div className="alert alert-success py-2 small mb-2 d-flex justify-content-between align-items-center">
                              <span className="d-inline-flex align-items-center gap-1">
                                <CheckCircle2 size={15} />
                                Submitted ({new Date(mySub.submitted_at).toLocaleDateString()})
                              </span>
                              {mySub.marks_awarded !== null ? (
                                <strong>
                                  Grade: {mySub.marks_awarded} / {asg.max_marks}
                                </strong>
                              ) : (
                                <span>Pending Grading</span>
                              )}
                            </div>
                          )}
                          {mySub?.lecturer_feedback && (
                            <div className="small text-dark mb-2">
                              <strong>Feedback:</strong> {mySub.lecturer_feedback}
                            </div>
                          )}

                          <form onSubmit={(e) => handleSubmitAssignment(e, asg.id)}>
                            <div className="row g-2">
                              <div className="col-md-6">
                                <input
                                  type="file"
                                  className="form-control form-control-sm"
                                  onChange={(e) =>
                                    setSubFiles((prev) => ({
                                      ...prev,
                                      [asg.id]: e.target.files?.[0] || null,
                                    }))
                                  }
                                  required
                                />
                              </div>
                              <div className="col-md-4">
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  placeholder="Optional note..."
                                  value={subNotes[asg.id] || ''}
                                  onChange={(e) =>
                                    setSubNotes((prev) => ({ ...prev, [asg.id]: e.target.value }))
                                  }
                                />
                              </div>
                              <div className="col-md-2">
                                <button type="submit" className="btn btn-primary btn-sm w-100">
                                  {mySub ? 'Resubmit' : 'Submit'}
                                </button>
                              </div>
                            </div>
                          </form>
                        </div>
                      )}

                      {isStaff && (
                        <div className="mt-3 pt-3 border-top">
                          <div className="small fw-semibold mb-2">
                            Student Submissions ({asg.submissions?.length || 0})
                          </div>
                          {asg.submissions?.length === 0 ? (
                            <div className="small text-muted">No submissions yet.</div>
                          ) : (
                            <div className="table-responsive">
                              <table className="table table-sm align-middle mb-0">
                                <thead>
                                  <tr>
                                    <th>Student</th>
                                    <th>File</th>
                                    <th>Grade</th>
                                    <th>Action</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {asg.submissions.map((sub) => {
                                    const gState = gradeInputs[sub.id] || {
                                      marks_awarded: sub.marks_awarded ?? '',
                                      lecturer_feedback: sub.lecturer_feedback ?? '',
                                    };
                                    return (
                                      <tr key={sub.id}>
                                        <td className="small">
                                          <div className="fw-semibold">{sub.student?.name}</div>
                                          <div className="text-muted">
                                            {sub.student?.student_index}
                                          </div>
                                        </td>
                                        <td>
                                          <a
                                            href={resolveFileUrl(sub.file_path)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-outline-secondary btn-sm"
                                          >
                                            View File
                                          </a>
                                        </td>
                                        <td>
                                          <form
                                            id={`grade-${sub.id}`}
                                            onSubmit={(e) => handleGradeSubmission(e, sub.id)}
                                            className="d-flex gap-1"
                                          >
                                            <input
                                              type="number"
                                              className="form-control form-control-sm"
                                              style={{ width: '75px' }}
                                              min="0"
                                              max={asg.max_marks}
                                              placeholder="Marks"
                                              value={gState.marks_awarded}
                                              onChange={(e) =>
                                                setGradeInputs((prev) => ({
                                                  ...prev,
                                                  [sub.id]: {
                                                    ...gState,
                                                    marks_awarded: e.target.value,
                                                  },
                                                }))
                                              }
                                              required
                                            />
                                            <input
                                              type="text"
                                              className="form-control form-control-sm"
                                              placeholder="Feedback"
                                              value={gState.lecturer_feedback}
                                              onChange={(e) =>
                                                setGradeInputs((prev) => ({
                                                  ...prev,
                                                  [sub.id]: {
                                                    ...gState,
                                                    lecturer_feedback: e.target.value,
                                                  },
                                                }))
                                              }
                                            />
                                          </form>
                                        </td>
                                        <td>
                                          <button
                                            type="submit"
                                            form={`grade-${sub.id}`}
                                            className="btn btn-success btn-sm"
                                          >
                                            Save
                                          </button>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {isStaff && (
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
                  <FilePlus2 size={17} className="text-primary" />
                  <span>Create Assignment</span>
                </div>
                <div className="card-body">
                  <form onSubmit={handleCreateAssignment}>
                    <div className="mb-2">
                      <label className="form-label small">Title</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="e.g., Lab Assignment 01"
                        value={asgTitle}
                        onChange={(e) => setAsgTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label small">Instructions</label>
                      <textarea
                        className="form-control form-control-sm"
                        rows="3"
                        value={asgInstructions}
                        onChange={(e) => setAsgInstructions(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label small">Due Date & Time</label>
                      <input
                        type="datetime-local"
                        className="form-control form-control-sm"
                        value={asgDueDate}
                        onChange={(e) => setAsgDueDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label small">Max Marks</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={asgMaxMarks}
                        onChange={(e) => setAsgMaxMarks(e.target.value)}
                        min="1"
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary btn-sm w-100">
                      Publish Assignment
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DISCUSSION FORUM */}
      {activeTab === 'discussions' && (
        <div className="row g-4">
          <div className="col-lg-8">
            {moduleData.discussions?.length === 0 ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5 text-muted">
                  No forum threads yet. Start a question or discussion on the right.
                </div>
              </div>
            ) : (
              moduleData.discussions.map((thread) => (
                <div key={thread.id} className="card border-0 shadow-sm mb-3">
                  <div className="card-body p-4">
                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                      <div className="d-flex flex-wrap align-items-center gap-2">
                        {thread.is_pinned && (
                          <span className="badge text-bg-warning text-dark d-inline-flex align-items-center gap-1">
                            <Pin size={12} /> Pinned
                          </span>
                        )}
                        {thread.is_resolved && (
                          <span className="badge text-bg-success d-inline-flex align-items-center gap-1">
                            <CheckCircle size={12} /> Resolved
                          </span>
                        )}
                        <h3 className="h6 fw-bold mb-0">{thread.title}</h3>
                      </div>

                      <div className="d-flex gap-1">
                        {isStaff && (
                          <button
                            type="button"
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => handleToggleDiscussionStatus(thread, 'is_pinned')}
                          >
                            {thread.is_pinned ? 'Unpin' : 'Pin'}
                          </button>
                        )}
                        {(isStaff || thread.user_id === user?.id) && (
                          <button
                            type="button"
                            className="btn btn-outline-success btn-sm"
                            onClick={() => handleToggleDiscussionStatus(thread, 'is_resolved')}
                          >
                            {thread.is_resolved ? 'Reopen' : 'Mark Resolved'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="small text-muted mb-2">
                      Posted by <strong>{thread.author?.name}</strong> ({thread.author?.role})
                    </div>
                    <p className="small text-dark mb-3">{thread.body}</p>

                    {/* Replies */}
                    <div className="bg-light rounded p-3 border mb-3">
                      <div className="small fw-semibold mb-2">
                        Replies ({thread.replies?.length || 0})
                      </div>
                      {thread.replies?.length === 0 ? (
                        <div className="small text-muted">No replies yet.</div>
                      ) : (
                        <div className="d-flex flex-column gap-2">
                          {thread.replies.map((rep) => (
                            <div key={rep.id} className="bg-white p-2 rounded border small">
                              <div className="d-flex justify-content-between mb-1">
                                <strong>{rep.author?.name}</strong>
                                <span className="badge text-bg-light border text-dark text-uppercase">
                                  {rep.author?.role}
                                </span>
                              </div>
                              <div className="text-secondary">{rep.body}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <form onSubmit={(e) => handleCreateReply(e, thread.id)} className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Write a helpful reply..."
                        value={replyInputs[thread.id] || ''}
                        onChange={(e) =>
                          setReplyInputs((prev) => ({ ...prev, [thread.id]: e.target.value }))
                        }
                        required
                      />
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1"
                      >
                        <Send size={13} />
                        <span>Reply</span>
                      </button>
                    </form>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="col-lg-4">
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
                <MessageSquare size={17} className="text-primary" />
                <span>Start New Thread</span>
              </div>
              <div className="card-body">
                <form onSubmit={handleCreateDiscussion}>
                  <div className="mb-2">
                    <label className="form-label small">Topic / Question</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g., Clarification on Lab 01 Big-O analysis"
                      value={discTitle}
                      onChange={(e) => setDiscTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small">Details</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows="4"
                      placeholder="Share your question or study note..."
                      value={discBody}
                      onChange={(e) => setDiscBody(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-dark btn-sm w-100">
                    Post Discussion
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: QUIZZES */}
      {activeTab === 'quizzes' && (
        <div className="row g-4">
          <div className={isStaff ? 'col-lg-7' : 'col-12'}>
            {moduleData.quizzes?.length === 0 ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5 text-muted">
                  No quizzes published for this module yet.
                </div>
              </div>
            ) : (
              moduleData.quizzes.map((quiz) => {
                const myAttempt = quiz.attempts?.find((a) => a.student_id === user?.id);
                const selectedMap = quizAnswers[quiz.id] || {};

                return (
                  <div key={quiz.id} className="card border-0 shadow-sm mb-3">
                    <div className="card-body p-4">
                      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                        <div>
                          <h3 className="h6 fw-bold mb-1">{quiz.title}</h3>
                          {quiz.description && (
                            <p className="small text-muted mb-0">{quiz.description}</p>
                          )}
                        </div>
                        <span className="badge text-bg-info">
                          {quiz.time_limit_minutes} Min • {quiz.questions?.length || 0} Questions
                        </span>
                      </div>

                      {myAttempt && (
                        <div className="alert alert-success py-2 small my-3">
                          Completed — Score: <strong>{myAttempt.score}</strong> /{' '}
                          <strong>{myAttempt.total_marks}</strong>
                        </div>
                      )}

                      {user?.role === 'student' && (
                        <form onSubmit={(e) => handleSubmitQuiz(e, quiz.id)} className="mt-3">
                          {(quiz.questions || []).map((q, qIdx) => (
                            <div key={qIdx} className="p-3 rounded bg-light border mb-3">
                              <div className="fw-semibold small mb-2">
                                Q{qIdx + 1}. {q.question}{' '}
                                <span className="text-muted">({q.points} pts)</span>
                              </div>
                              <div className="d-flex flex-column gap-1">
                                {(q.options || []).map((opt, optIdx) => (
                                  <label key={optIdx} className="form-check small mb-0">
                                    <input
                                      type="radio"
                                      className="form-check-input"
                                      name={`quiz-${quiz.id}-q-${qIdx}`}
                                      checked={Number(selectedMap[qIdx]) === optIdx}
                                      onChange={() =>
                                        setQuizAnswers((prev) => ({
                                          ...prev,
                                          [quiz.id]: {
                                            ...(prev[quiz.id] || {}),
                                            [qIdx]: optIdx,
                                          },
                                        }))
                                      }
                                      required
                                    />
                                    <span className="form-check-label">{opt}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}
                          <button type="submit" className="btn btn-primary btn-sm">
                            {myAttempt ? 'Retake & Update Score' : 'Submit Quiz'}
                          </button>
                        </form>
                      )}

                      {isStaff && quiz.attempts?.length > 0 && (
                        <div className="mt-3 pt-3 border-top">
                          <div className="small fw-semibold mb-2">
                            Student Attempts ({quiz.attempts.length})
                          </div>
                          <div className="table-responsive">
                            <table className="table table-sm mb-0">
                              <thead>
                                <tr>
                                  <th>Student</th>
                                  <th>Score</th>
                                </tr>
                              </thead>
                              <tbody>
                                {quiz.attempts.map((att) => (
                                  <tr key={att.id}>
                                    <td className="small">
                                      {att.student?.name} ({att.student?.student_index})
                                    </td>
                                    <td className="small fw-semibold">
                                      {att.score} / {att.total_marks}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {isStaff && (
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white fw-semibold">Create MCQ Quiz</div>
                <div className="card-body">
                  <form onSubmit={handleCreateQuiz}>
                    <div className="mb-2">
                      <label className="form-label small">Quiz Title</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="e.g., Week 02 Complexity Check"
                        value={quizTitle}
                        onChange={(e) => setQuizTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-2">
                      <label className="form-label small">Description</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Optional instructions"
                        value={quizDescription}
                        onChange={(e) => setQuizDescription(e.target.value)}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label small">Time Limit (Minutes)</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        min="1"
                        max="180"
                        value={quizTimeLimit}
                        onChange={(e) => setQuizTimeLimit(e.target.value)}
                        required
                      />
                    </div>

                    {quizQuestions.map((q, qIdx) => (
                      <div key={qIdx} className="p-3 rounded bg-light border mb-3">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="small fw-bold">Question {qIdx + 1}</span>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            style={{ width: '80px' }}
                            min="1"
                            value={q.points}
                            onChange={(e) => updateQuestionField(qIdx, 'points', e.target.value)}
                            title="Points"
                            required
                          />
                        </div>
                        <input
                          type="text"
                          className="form-control form-control-sm mb-2"
                          placeholder="Enter question prompt..."
                          value={q.question}
                          onChange={(e) => updateQuestionField(qIdx, 'question', e.target.value)}
                          required
                        />
                        {q.options.map((opt, optIdx) => (
                          <input
                            key={optIdx}
                            type="text"
                            className="form-control form-control-sm mb-1"
                            placeholder={`Option ${optIdx + 1}`}
                            value={opt}
                            onChange={(e) => updateOptionField(qIdx, optIdx, e.target.value)}
                            required
                          />
                        ))}
                        <div className="mt-2">
                          <label className="form-label small mb-1">Correct Answer</label>
                          <select
                            className="form-select form-select-sm"
                            value={q.correct_index}
                            onChange={(e) =>
                              updateQuestionField(qIdx, 'correct_index', e.target.value)
                            }
                          >
                            <option value={0}>Option 1</option>
                            <option value={1}>Option 2</option>
                            <option value={2}>Option 3</option>
                            <option value={3}>Option 4</option>
                          </select>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm w-100 mb-2 d-inline-flex align-items-center justify-content-center gap-1"
                      onClick={addQuestionField}
                    >
                      <Plus size={14} />
                      <span>Add Another Question</span>
                    </button>
                    <button type="submit" className="btn btn-dark btn-sm w-100">
                      Publish Quiz
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
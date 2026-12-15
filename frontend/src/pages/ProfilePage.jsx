import { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  Code2,
  ExternalLink,
  GraduationCap,
  KeyRound,
  Mail,
  Phone,
  Save,
  User,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user: authUser, updateUser } = useAuth();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Editable profile fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');

  // Password update fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  const resolveAvatarUrl = (path) => {
    if (!path || typeof path !== 'string') return null;
    const trimmed = path.trim();
    if (trimmed.startsWith('file://') || /^[a-zA-Z]:\\/.test(trimmed)) {
      return null;
    }
    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('blob:')
    ) {
      return trimmed;
    }
    const normalized = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    return `http://127.0.0.1:8000${normalized}`;
  };

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/profile');
      const u = data.user;
      setProfile(u);
      setStats(data.stats);
      setName(u.name || '');
      setPhone(u.phone || '');
      setBio(u.bio || '');
      setGithubUrl(u.github_url || '');
      setLinkedinUrl(u.linkedin_url || '');
      setEmergencyContact(u.emergency_contact || '');
      setAvatarPreview(resolveAvatarUrl(u.avatar_path) || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccess('');
    setError('');

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('phone', phone.trim());
    formData.append('bio', bio.trim());
    formData.append('github_url', githubUrl.trim());
    formData.append('linkedin_url', linkedinUrl.trim());
    formData.append('emergency_contact', emergencyContact.trim());
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    try {
      const { data } = await api.post('/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(data.user);
      if (typeof updateUser === 'function') {
        updateUser(data.user);
      }
      setAvatarPreview(resolveAvatarUrl(data.user?.avatar_path) || '');
      setAvatarFile(null);
      setProfileSuccess(data.message || 'Profile saved successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordMessage({ type: '', text: '' });

    try {
      const { data } = await api.put('/profile/password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage({ type: 'success', text: data.message });
    } catch (err) {
      setPasswordMessage({
        type: 'danger',
        text: err.response?.data?.message || 'Could not update password.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) return <div className="py-5 text-center text-muted">Loading student profile...</div>;
  if (error && !profile) return <div className="alert alert-danger">{error}</div>;

  const displayUser = profile || authUser;
  const initials = (displayUser?.name || 'ST')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Student Profile & Academic Record</h1>
        <p className="text-muted small mb-0">
          Manage your NSBM academic identity, contact information, portfolio links, and security settings.
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {profileSuccess && (
        <div className="alert alert-success d-flex align-items-center gap-2 py-2">
          <CheckCircle2 size={17} />
          <span>{profileSuccess}</span>
        </div>
      )}

      <div className="row g-4">
        {/* LEFT COLUMN: IDENTITY CARD & ACADEMIC METRICS */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body text-center p-4">
              <div className="position-relative d-inline-block mb-3">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={displayUser?.name}
                    className="rounded-circle object-fit-cover border shadow-sm"
                    style={{ width: '104px', height: '104px' }}
                  />
                ) : (
                  <div
                    className="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center fw-bold fs-3 border shadow-sm"
                    style={{ width: '104px', height: '104px' }}
                  >
                    {initials}
                  </div>
                )}
                <label
                  htmlFor="avatar-upload"
                  className="btn btn-primary btn-sm rounded-circle position-absolute bottom-0 end-0 p-2 shadow"
                  title="Change profile photo"
                  style={{ cursor: 'pointer' }}
                >
                  <Camera size={14} />
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="d-none"
                  onChange={handleAvatarChange}
                />
              </div>

              <h2 className="h5 fw-bold mb-1">{displayUser?.name}</h2>
              <div className="mb-2">
                <span className="badge text-bg-success text-uppercase me-1">
                  {displayUser?.role}
                </span>
                {displayUser?.student_index && (
                  <span className="badge text-bg-dark">{displayUser.student_index}</span>
                )}
              </div>

              <div className="small text-muted mb-3">
                BSc (Hons) in Computer Science • Year 1
                {displayUser?.batch ? ` • Batch ${displayUser.batch}` : ''}
              </div>

              {displayUser?.bio && (
                <p className="small text-secondary bg-light rounded p-2 border mb-3">
                  {displayUser.bio}
                </p>
              )}

              <div className="text-start small border-top pt-3 d-flex flex-column gap-2">
                <div className="d-flex align-items-center gap-2 text-muted">
                  <Mail size={15} className="text-primary flex-shrink-0" />
                  <span className="text-truncate">{displayUser?.email}</span>
                </div>
                <div className="d-flex align-items-center gap-2 text-muted">
                  <Phone size={15} className="text-success flex-shrink-0" />
                  <span>{displayUser?.phone || 'No phone added'}</span>
                </div>
                <div className="d-flex align-items-center gap-2 text-muted">
                  <GraduationCap size={15} className="text-dark flex-shrink-0" />
                  <span>NSBM Green University (CS101–CS111)</span>
                </div>
              </div>

              {(displayUser?.github_url || displayUser?.linkedin_url) && (
                <div className="d-flex justify-content-center gap-2 mt-3 pt-3 border-top">
                  {displayUser.github_url && (
                    <a
                      href={displayUser.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-dark btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <Code2 size={14} />
                      <span>GitHub</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                  {displayUser.linkedin_url && (
                    <a
                      href={displayUser.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <Briefcase size={14} />
                      <span>LinkedIn</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Live Academic Snapshot */}
          {stats && (
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
                <Award size={17} className="text-warning" />
                <span>Academic Snapshot</span>
              </div>
              <div className="card-body">
                <div className="d-flex justify-content-between py-2 border-bottom small">
                  <span className="text-muted">Overall Coursework Grade</span>
                  <span className="fw-bold">
                    {stats.overall_grade !== null ? `${stats.overall_grade}%` : '—'}
                  </span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom small">
                  <span className="text-muted">Overall Attendance</span>
                  <span className="fw-bold">
                    {stats.attendance_percentage !== null
                      ? `${stats.attendance_percentage}%`
                      : '—'}
                  </span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom small">
                  <span className="text-muted">Graded Assignments</span>
                  <span className="fw-bold">
                    {stats.graded_assignments} / {stats.total_assignments}
                  </span>
                </div>
                <div className="d-flex justify-content-between pt-2 small">
                  <span className="text-muted">Quizzes Completed</span>
                  <span className="fw-bold">{stats.quizzes_completed}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: EDIT DETAILS & CHANGE PASSWORD */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
              <User size={17} className="text-primary" />
              <span>Personal & Academic Details</span>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSaveProfile}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">University Email</label>
                    <input
                      type="email"
                      className="form-control form-control-sm bg-light"
                      value={displayUser?.email || ''}
                      disabled
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Student Index Number</label>
                    <input
                      type="text"
                      className="form-control form-control-sm bg-light"
                      value={displayUser?.student_index || 'Staff / N/A'}
                      disabled
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Batch & Program</label>
                    <input
                      type="text"
                      className="form-control form-control-sm bg-light"
                      value={`Batch ${displayUser?.batch || '26.1'} — BSc (Hons) Computer Science`}
                      disabled
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Mobile Number</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="+94 7X XXX XXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Emergency Contact</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Parent / Guardian Name & Phone"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">GitHub Profile URL</label>
                    <input
                      type="url"
                      className="form-control form-control-sm"
                      placeholder="https://github.com/username"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">LinkedIn Profile URL</label>
                    <input
                      type="url"
                      className="form-control form-control-sm"
                      placeholder="https://linkedin.com/in/username"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">About / Academic Bio</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows="3"
                      placeholder="Write a short bio, technical interests, or Year 1 study goals..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mt-4 d-flex justify-content-end">
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm d-inline-flex align-items-center gap-1 px-3"
                    disabled={savingProfile}
                  >
                    <Save size={15} />
                    <span>{savingProfile ? 'Saving Changes...' : 'Save Profile'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Security / Password Card */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold d-flex align-items-center gap-2">
              <KeyRound size={17} className="text-danger" />
              <span>Change Account Password</span>
            </div>
            <div className="card-body p-4">
              {passwordMessage.text && (
                <div className={`alert alert-${passwordMessage.type} py-2 small`}>
                  {passwordMessage.text}
                </div>
              )}

              <form onSubmit={handleUpdatePassword}>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Current Password</label>
                    <input
                      type="password"
                      className="form-control form-control-sm"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">New Password</label>
                    <input
                      type="password"
                      className="form-control form-control-sm"
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Confirm New Password</label>
                    <input
                      type="password"
                      className="form-control form-control-sm"
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mt-3 d-flex justify-content-end">
                  <button
                    type="submit"
                    className="btn btn-dark btn-sm px-3"
                    disabled={savingPassword}
                  >
                    {savingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const roleBadge = () => {
    if (user?.role === 'admin') {
      return (
        <span className="badge text-bg-dark d-inline-flex align-items-center gap-1">
          <ShieldCheck size={14} /> Admin
        </span>
      );
    }
    if (user?.role === 'lecturer') {
      return (
        <span className="badge text-bg-primary d-inline-flex align-items-center gap-1">
          <UserCheck size={14} /> Lecturer
        </span>
      );
    }
    return (
      <span className="badge text-bg-success d-inline-flex align-items-center gap-1">
        <GraduationCap size={14} /> Student {user?.student_index ? `• ${user.student_index}` : ''}
      </span>
    );
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      {/* Top Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm">
        <div className="container-fluid px-3 px-lg-4">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-light btn-sm d-lg-none"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation"
            >
              {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <Link className="navbar-brand fw-semibold d-flex align-items-center gap-2 m-0" to="/">
              <BookOpen size={20} className="text-success" />
              <span>E-Learn LMS</span>
              <span className="badge bg-secondary fw-normal d-none d-sm-inline">BSc (Hons) CS </span>
            </Link>
          </div>

          <div className="d-flex align-items-center gap-3">
            <Link to="/profile" className="text-end d-none d-md-block text-decoration-none">
              <div className="text-white small fw-semibold">{user?.name}</div>
              <div>{roleBadge()}</div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline-light btn-sm d-inline-flex align-items-center gap-1"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="container-fluid flex-grow-1">
        <div className="row h-100">
          {/* Sidebar */}
          <aside
            className={`col-lg-3 col-xl-2 bg-white border-end p-3 ${
              sidebarOpen ? 'd-block' : 'd-none d-lg-block'
            }`}
          >
            <div className="d-lg-none mb-3 pb-2 border-bottom">
              <div className="fw-semibold small">{user?.name}</div>
              <div className="mt-1">{roleBadge()}</div>
            </div>

            <div className="text-uppercase text-muted fw-semibold small mb-2 px-2">
              Navigation
            </div>
            <ul className="nav nav-pills flex-column gap-1">
              <li className="nav-item">
                <NavLink
                  to="/"
                  end
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `nav-link d-flex align-items-center gap-2 ${isActive ? 'active' : 'text-dark'}`
                  }
                >
                  <LayoutDashboard size={17} />
                  <span>Dashboard & Modules</span>
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/grades"
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `nav-link d-flex align-items-center gap-2 ${isActive ? 'active' : 'text-dark'}`
                  }
                >
                  <GraduationCap size={17} />
                  <span>Grades & Deadlines</span>
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/schedule"
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `nav-link d-flex align-items-center gap-2 ${isActive ? 'active' : 'text-dark'}`
                  }
                >
                  <CalendarCheck size={17} />
                  <span>Timetable & Attendance</span>
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/profile"
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `nav-link d-flex align-items-center gap-2 ${isActive ? 'active' : 'text-dark'}`
                  }
                >
                  <User size={17} />
                  <span>My Profile</span>
                </NavLink>
              </li>
            </ul>

            <div className="mt-4 p-3 rounded-3 bg-light border small">
              <div className="fw-semibold text-dark mb-1">Academic Track</div>
              <div className="text-muted">11 Core Year 1 Modules</div>
              <div className="text-muted">Semesters 1 & 2 (CS101–CS111)</div>
              {user?.batch && <div className="text-muted mt-1">Batch: {user.batch}</div>}
            </div>
          </aside>

          {/* Main Content */}
          <main className="col-lg-9 col-xl-10 p-3 p-lg-4">{children}</main>
        </div>
      </div>
    </div>
  );
}
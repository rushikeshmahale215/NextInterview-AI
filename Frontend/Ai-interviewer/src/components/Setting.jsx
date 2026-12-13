
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Video, FileText, BarChart2, Settings,
  BrainCircuit, LogOut, User, Lock, Mic, Bell,
  Palette, Trash2, Save, Eye, EyeOff, CheckCircle, AlertTriangle
} from 'lucide-react';
import { onAuthStateChanged, signOut, updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate, useLocation } from 'react-router-dom';
import './Setting.css';
 
const SECTIONS = [
  { id: 'profile',      label: 'Profile',               icon: <User size={18} /> },
  { id: 'password',     label: 'Account & Password',     icon: <Lock size={18} /> },
  { id: 'interview',    label: 'Interview Preferences',  icon: <Mic size={18} /> },
  { id: 'notifications',label: 'Notifications',          icon: <Bell size={18} /> },
  { id: 'appearance',   label: 'Appearance',             icon: <Palette size={18} /> },
  { id: 'danger',       label: 'Danger Zone',            icon: <Trash2 size={18} /> },
];
 
const ACCENT_COLORS = [
  { label: 'Indigo',  value: '#6366f1' },
  { label: 'Violet',  value: '#8b5cf6' },
  { label: 'Sky',     value: '#0ea5e9' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Rose',    value: '#f43f5e' },
  { label: 'Amber',   value: '#f59e0b' },
];
 
const DEFAULT_PREFS = {
  defaultTitle: 'Frontend Developer Mock',
  defaultInstructions: 'Focus on React hooks and performance.',
  listeningLanguage: 'en-US',
  answeringLanguage: 'en-US',
};
 
const DEFAULT_NOTIFS = {
  interviewReminders: true,
  weeklyReport: true,
  tips: false,
};
 
// ── Toast helper ──────────────────────────────────────────────
const Toast = ({ toast }) => (
  <AnimatePresence>
    {toast && (
      <motion.div
        className={`settings-toast ${toast.type}`}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30 }}
      >
        {toast.type === 'success'
          ? <CheckCircle size={16} />
          : <AlertTriangle size={16} />}
        {toast.message}
      </motion.div>
    )}
  </AnimatePresence>
);
 
// ── Shared sub-components ───────────────────────────────────────
// IMPORTANT: these must live OUTSIDE the Setting component.
// Defining them inside Setting() creates a brand-new component
// type on every render, which makes React unmount/remount the
// <input> elements on every keystroke — that's what was causing
// the cursor/focus to jump away while typing.
const SectionHeader = ({ title, subtitle }) => (
  <div className="settings-section-header">
    <h2 className="settings-section-title">{title}</h2>
    {subtitle && <p className="settings-section-subtitle">{subtitle}</p>}
  </div>
);
 
const Field = ({ label, hint, children }) => (
  <div className="settings-field">
    <label className="settings-label">{label}</label>
    {hint && <p className="settings-hint">{hint}</p>}
    {children}
  </div>
);
 
const Toggle = ({ checked, onChange }) => (
  <button
    className={`settings-toggle ${checked ? 'on' : ''}`}
    onClick={() => onChange(!checked)}
    aria-pressed={checked}
  >
    <span className="settings-toggle-thumb" />
  </button>
);
 
// ── Main Component ────────────────────────────────────────────
const Setting = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('profile');
  const [user, setUser]   = useState(null);
  const [toast, setToast] = useState(null);
 
  // Profile
  const [displayName, setDisplayName] = useState('');
  const [avatarLetter, setAvatarLetter] = useState('R');
 
  // Password
  const [currentPassword, setCurrentPassword]     = useState('');
  const [newPassword, setNewPassword]             = useState('');
  const [confirmPassword, setConfirmPassword]     = useState('');
  const [showCurrent, setShowCurrent]             = useState(false);
  const [showNew, setShowNew]                     = useState(false);
  const [showConfirm, setShowConfirm]             = useState(false);
 
  // Interview prefs
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
 
  // Notifications
  const [notifs, setNotifs] = useState(DEFAULT_NOTIFS);
 
  // Appearance
  const [theme, setTheme]           = useState('dark');
  const [accentColor, setAccentColor] = useState('#6366f1');
 
  // ── Load from localStorage on mount ──
  useEffect(() => {
    const savedPrefs   = localStorage.getItem('settings_prefs');
    const savedNotifs  = localStorage.getItem('settings_notifs');
    const savedTheme   = localStorage.getItem('settings_theme');
    const savedAccent  = localStorage.getItem('settings_accent');
 
    if (savedPrefs)  setPrefs(JSON.parse(savedPrefs));
    if (savedNotifs) setNotifs(JSON.parse(savedNotifs));
    if (savedTheme)  setTheme(savedTheme);
    if (savedAccent) {
      setAccentColor(savedAccent);
      document.documentElement.style.setProperty('--accent-color', savedAccent);
    }
  }, []);
 
  // ── Firebase Auth ──
  useEffect(() => {
    try {
      const unsub = onAuthStateChanged(auth, (u) => {
        if (u) {
          setUser(u);
          setDisplayName(u.displayName || '');
          setAvatarLetter((u.displayName || u.email || 'R')[0].toUpperCase());
        }
      });
      return () => unsub();
    } catch (e) {
      console.log('Firebase not configured', e);
    }
  }, []);
 
  // ── Apply accent color whenever it changes ──
  useEffect(() => {
    document.documentElement.style.setProperty('--accent-color', accentColor);
  }, [accentColor]);
 
  // ── Apply theme ──
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
 
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };
 
  // ── Sidebar helpers ──
  const sidebarVariants = {
    open:   { width: '260px', transition: { duration: 0.3, ease: 'easeInOut' } },
    closed: { width: '80px',  transition: { duration: 0.3, ease: 'easeInOut' } },
  };
 
  const navItems = [
    { name: 'Home',            icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { name: 'Mock Interviews', icon: <Video size={20} />,           path: '/interview' },
    { name: 'Settings',        icon: <Settings size={20} />,        path: '/settings' },
  ];
 
  const handleLogout = async () => {
    try { await signOut(auth); navigate('/login'); }
    catch (e) { console.log(e); }
  };
 
  // ── Save handlers ──
  const saveProfile = async () => {
    try {
      if (user) await updateProfile(user, { displayName });
      setAvatarLetter((displayName || 'R')[0].toUpperCase());
      showToast('Profile updated successfully.');
    } catch (e) {
      showToast('Failed to update profile.', 'error');
    }
  };
 
  const savePassword = async () => {
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      showToast('Password updated successfully.');
    } catch (e) {
      showToast('Re-authentication failed. Check your current password.', 'error');
    }
  };
 
  const savePrefs = () => {
    localStorage.setItem('settings_prefs', JSON.stringify(prefs));
    showToast('Interview preferences saved.');
  };
 
  const saveNotifs = () => {
    localStorage.setItem('settings_notifs', JSON.stringify(notifs));
    showToast('Notification preferences saved.');
  };
 
  const saveAppearance = () => {
    localStorage.setItem('settings_theme', theme);
    localStorage.setItem('settings_accent', accentColor);
    showToast('Appearance settings saved.');
  };
 
  const clearInterviewHistory = () => {
    if (!window.confirm('Delete all saved interviews? This cannot be undone.')) return;
    localStorage.removeItem('interviews');
    showToast('Interview history cleared.');
  };
 
  const deleteAccount = async () => {
    if (!window.confirm('Permanently delete your account and all data? This cannot be undone.')) return;
    try {
      await user.delete();
      navigate('/login');
    } catch (e) {
      showToast('Please re-login before deleting your account.', 'error');
    }
  };
 
  // ── Section renderers ──
  const renderProfile = () => (
    <div className="settings-section">
      <SectionHeader
        title="Profile"
        subtitle="Your public identity inside NextInterview AI."
      />
      <div className="settings-avatar-row">
        <div className="settings-avatar">{avatarLetter}</div>
        <div>
          <p className="settings-avatar-name">{displayName || 'Your Name'}</p>
          <p className="settings-avatar-email">{user?.email || 'you@example.com'}</p>
        </div>
      </div>
      <Field label="Display Name" hint="Shown on the dashboard welcome card and your avatar.">
        <input
          className="settings-input"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Enter your name"
        />
      </Field>
      <Field label="Email">
        <input
          className="settings-input"
          value={user?.email || ''}
          disabled
          title="Email cannot be changed here."
        />
        <p className="settings-hint" style={{ marginTop: '0.4rem' }}>
          Email is managed through Firebase and cannot be changed here.
        </p>
      </Field>
      <button className="settings-save-btn" onClick={saveProfile}>
        <Save size={16} /> Save Profile
      </button>
    </div>
  );
 
  const renderPassword = () => (
    <div className="settings-section">
      <SectionHeader
        title="Account & Password"
        subtitle="Change your login password. You'll need your current password to confirm."
      />
      <Field label="Current Password">
        <div className="settings-password-field">
          <input
            className="settings-input"
            type={showCurrent ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
          />
          <button className="settings-eye" onClick={() => setShowCurrent(!showCurrent)}>
            {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </Field>
      <Field label="New Password" hint="Minimum 6 characters.">
        <div className="settings-password-field">
          <input
            className="settings-input"
            type={showNew ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
          />
          <button className="settings-eye" onClick={() => setShowNew(!showNew)}>
            {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </Field>
      <Field label="Confirm New Password">
        <div className="settings-password-field">
          <input
            className="settings-input"
            type={showConfirm ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password"
          />
          <button className="settings-eye" onClick={() => setShowConfirm(!showConfirm)}>
            {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </Field>
      <button className="settings-save-btn" onClick={savePassword}>
        <Save size={16} /> Update Password
      </button>
    </div>
  );
 
  const renderInterview = () => (
    <div className="settings-section">
      <SectionHeader
        title="Interview Preferences"
        subtitle="These defaults are pre-filled every time you start a new interview."
      />
      <Field label="Default Interview Title">
        <input
          className="settings-input"
          value={prefs.defaultTitle}
          onChange={(e) => setPrefs({ ...prefs, defaultTitle: e.target.value })}
          placeholder="e.g. Frontend Developer Mock"
        />
      </Field>
      <Field label="Default Custom Instructions" hint="Tell the AI what to focus on by default.">
        <textarea
          className="settings-input settings-textarea"
          value={prefs.defaultInstructions}
          onChange={(e) => setPrefs({ ...prefs, defaultInstructions: e.target.value })}
          placeholder="e.g. Focus on React hooks and system design."
        />
      </Field>
      <div className="settings-row">
        <Field label="Listening Language">
          <select
            className="settings-input settings-select"
            value={prefs.listeningLanguage}
            onChange={(e) => setPrefs({ ...prefs, listeningLanguage: e.target.value })}
          >
            <option value="en-US">English (US)</option>
            <option value="en-GB">English (UK)</option>
          </select>
        </Field>
        <Field label="Answering Language">
          <select
            className="settings-input settings-select"
            value={prefs.answeringLanguage}
            onChange={(e) => setPrefs({ ...prefs, answeringLanguage: e.target.value })}
          >
            <option value="en-US">English (US)</option>
            <option value="en-GB">English (UK)</option>
          </select>
        </Field>
      </div>
      <button className="settings-save-btn" onClick={savePrefs}>
        <Save size={16} /> Save Preferences
      </button>
    </div>
  );
 
  const renderNotifications = () => (
    <div className="settings-section">
      <SectionHeader
        title="Notifications"
        subtitle="Control what NextInterview AI sends you."
      />
      {[
        { key: 'interviewReminders', label: 'Interview Reminders',   hint: 'Remind you to keep practicing if you havent done one this week.' },
        { key: 'weeklyReport',       label: 'Weekly Performance Report', hint: 'A summary of your scores and skill progress every Monday.' },
        { key: 'tips',               label: 'Interview Tips',        hint: 'Occasional tips on answering technical and behavioral questions.' },
      ].map(({ key, label, hint }) => (
        <div key={key} className="settings-notif-row">
          <div>
            <p className="settings-label" style={{ marginBottom: '0.2rem' }}>{label}</p>
            <p className="settings-hint">{hint}</p>
          </div>
          <Toggle
            checked={notifs[key]}
            onChange={(val) => setNotifs({ ...notifs, [key]: val })}
          />
        </div>
      ))}
      <button className="settings-save-btn" onClick={saveNotifs}>
        <Save size={16} /> Save Notifications
      </button>
    </div>
  );
 
  const renderAppearance = () => (
    <div className="settings-section">
      <SectionHeader
        title="Appearance"
        subtitle="Personalise how NextInterview AI looks on your screen."
      />
      <Field label="Theme">
        <div className="settings-theme-row">
          {['dark', 'light'].map((t) => (
            <button
              key={t}
              className={`settings-theme-btn ${theme === t ? 'active' : ''}`}
              onClick={() => setTheme(t)}
            >
              {t === 'dark' ? '🌙 Dark' : '☀️ Light'}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Accent Colour" hint="Applied across buttons, charts, and active states.">
        <div className="settings-accent-row">
          {ACCENT_COLORS.map(({ label, value }) => (
            <button
              key={value}
              className={`settings-accent-swatch ${accentColor === value ? 'active' : ''}`}
              style={{ background: value }}
              onClick={() => setAccentColor(value)}
              title={label}
            />
          ))}
        </div>
        <p className="settings-hint" style={{ marginTop: '0.5rem' }}>
          Selected: <strong>{ACCENT_COLORS.find(c => c.value === accentColor)?.label}</strong>
          &nbsp;<span style={{ color: accentColor }}>■</span>
        </p>
      </Field>
      <button className="settings-save-btn" onClick={saveAppearance}>
        <Save size={16} /> Save Appearance
      </button>
    </div>
  );
 
  const renderDanger = () => (
    <div className="settings-section">
      <SectionHeader
        title="Danger Zone"
        subtitle="These actions are permanent and cannot be reversed."
      />
      <div className="settings-danger-card">
        <div>
          <p className="settings-label">Clear Interview History</p>
          <p className="settings-hint">
            Removes all saved interviews from this device. Charts and history on the dashboard will reset.
          </p>
        </div>
        <button className="settings-danger-btn" onClick={clearInterviewHistory}>
          <Trash2 size={15} /> Clear History
        </button>
      </div>
      <div className="settings-danger-card">
        <div>
          <p className="settings-label">Delete Account</p>
          <p className="settings-hint">
            Permanently deletes your Firebase account. You will be logged out immediately.
          </p>
        </div>
        <button className="settings-danger-btn" onClick={deleteAccount}>
          <Trash2 size={15} /> Delete Account
        </button>
      </div>
    </div>
  );
 
  const RENDERERS = {
    profile:       renderProfile,
    password:      renderPassword,
    interview:     renderInterview,
    notifications: renderNotifications,
    appearance:    renderAppearance,
    danger:        renderDanger,
  };
 
  return (
    <div className="app-container">
 
      {/* Sidebar — identical structure to Dashboard */}
      <motion.aside
        className="sidebar"
        variants={sidebarVariants}
        initial="open"
        animate={isSidebarOpen ? 'open' : 'closed'}
        style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
      >
        <div className="sidebar-header" style={{ justifyContent: isSidebarOpen ? 'space-between' : 'center', padding: '1.5rem' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
            onClick={() => setSidebarOpen(!isSidebarOpen)}
          >
            <BrainCircuit size={28} color="var(--accent-color)" />
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  style={{ color: 'var(--text-primary)', fontWeight: 'bold', fontSize: '1.25rem' }}
                >
                  NextInterview
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
 
        <div className="sidebar-nav" style={{ padding: '0 1rem' }}>
          {navItems.map((item) => (
            <div
              key={item.name}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              style={{
                justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                padding: isSidebarOpen ? '0.75rem 1rem' : '0.75rem 0',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center' }}>{item.icon}</span>
              <AnimatePresence>
                {isSidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    style={{ whiteSpace: 'nowrap', marginLeft: '0.75rem' }}
                  >
                    {item.name}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
 
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              className="pro-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <h3>Upgrade to Pro</h3>
              <p>Get unlimited mock interviews</p>
              <button className="btn-primary" style={{ padding: '0.5rem', fontSize: '0.875rem' }}>
                Upgrade Now
              </button>
            </motion.div>
          )}
        </AnimatePresence>
 
        <button
          className="btn-danger"
          onClick={handleLogout}
          style={{
            width: isSidebarOpen ? 'calc(100% - 3rem)' : 'calc(100% - 1rem)',
            margin: isSidebarOpen ? 'auto 1.5rem 1.5rem' : 'auto 0.5rem 1.5rem',
          }}
        >
          <LogOut size={18} />
          {isSidebarOpen && <span>Logout</span>}
        </button>
      </motion.aside>
 
      {/* Main Settings Layout */}
      <main className="main-content" style={{ padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
 
        {/* Settings Nav */}
        <div className="settings-nav-panel panel">
          <p className="settings-nav-heading">Settings</p>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className={`settings-nav-item ${activeSection === s.id ? 'active' : ''} ${s.id === 'danger' ? 'danger' : ''}`}
              onClick={() => setActiveSection(s.id)}
            >
              {s.icon}
              <span>{s.label}</span>
            </button>
          ))}
        </div>
 
        {/* Active Section Panel */}
        <motion.div
          key={activeSection}
          className="panel settings-main-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {RENDERERS[activeSection]?.()}
        </motion.div>
 
      </main>
 
      {/* Toast */}
      <Toast toast={toast} />
    </div>
  );
};
 
export default Setting;
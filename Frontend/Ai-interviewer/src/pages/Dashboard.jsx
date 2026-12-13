import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Video,
  Settings,
  History,
  BrainCircuit,
  LogOut,
  X,
  Download,
  Copy,
  Check,
  MessageSquare,
  Trash2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate, useLocation } from 'react-router-dom';
import './Dashboard.css';

const SKILL_KEYWORDS = {
  React: ['react', 'hooks', 'jsx', 'frontend', 'component'],
  Algorithms: ['algorithm', 'dsa', 'leetcode', 'data structure'],
  'System Design': ['system design', 'architecture', 'scalability', 'distributed'],
  Communication: ['communication', 'behavioral', 'soft skill'],
  'Problem Solving': ['problem solving', 'logic', 'reasoning'],
  JavaScript: ['javascript', 'js', 'node', 'typescript'],
};

const LANGUAGE_LABELS = {
  'en-US': 'English (US)',
  'en-GB': 'English (UK)',
};

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  const [recentInterviews, setRecentInterviews] = useState([]);

  // Selected interview modal & copy state
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [copied, setCopied] = useState(false);

  // Performance Trend range toggle: "week" | "month"
  const [perfRange, setPerfRange] = useState('week');

  // Skills panel toggle: "skills" | "language"
  const [radarView, setRadarView] = useState('skills');

  // Firebase Auth
  useEffect(() => {
    try {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
      });
      return () => unsubscribe();
    } catch (e) {
      console.log('Firebase auth not configured yet', e);
    }
  }, [navigate]);

  // Load saved interviews
  useEffect(() => {
    const saved = localStorage.getItem('interviews');
    if (saved) {
      setRecentInterviews(JSON.parse(saved));
    }
  }, []);

  // Format transcript into readable text
  const formatTranscriptText = (interview) => {
    const header = [
      `Interview: ${interview.title}`,
      `Date: ${interview.date}`,
      `Level: ${interview.experienceLevel || 'Not specified'}`,
      `Score: ${interview.score}/10`,
      '----------------------------------------',
      '',
    ].join('\n');

    const body = (interview.transcript || [])
      .map(
        (msg) =>
          `${msg.role === 'user' ? 'Candidate' : 'AI Interviewer'}: ${msg.content}`
      )
      .join('\n\n');

    return header + body;
  };

  // Download transcript as a .txt file
  const handleDownloadTranscript = (interview) => {
    const content = formatTranscriptText(interview);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeTitle = (interview.title || 'interview')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    link.href = url;
    link.download = `${safeTitle}-transcript-${interview.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Copy transcript to clipboard
  const handleCopyTranscript = async (interview) => {
    try {
      await navigator.clipboard.writeText(formatTranscriptText(interview));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy transcript:', err);
    }
  };

  const handleDeleteInterview = (e, id) => {
  e.stopPropagation(); // Prevents opening the transcript modal when clicking Delete

  const confirmed = window.confirm(
    'Are you sure you want to delete this interview record? This cannot be undone.'
  );
  if (!confirmed) return;

  const updated = recentInterviews.filter((iv) => iv.id !== id);
  setRecentInterviews(updated);
  localStorage.setItem('interviews', JSON.stringify(updated));

  // Close modal if this interview was currently open
  if (selectedInterview?.id === id) {
    setSelectedInterview(null);
  }
};

  const getInterviewDate = (iv) => {
    if (iv.dateISO) {
      const d = new Date(iv.dateISO);
      if (!isNaN(d.getTime())) return d;
    }
    const d = new Date(iv.date);
    return isNaN(d.getTime()) ? null : d;
  };

  const performanceData = useMemo(() => {
    if (!recentInterviews || recentInterviews.length === 0) return [];

    const withDates = recentInterviews
      .map((iv) => {
        const d = getInterviewDate(iv);
        return d ? { ...iv, dateObj: d } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.dateObj - b.dateObj);

    if (withDates.length === 0) return [];

    if (perfRange === 'week') {
      const now = new Date();
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(now.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const dayBuckets = [];
      const buckets = {};
      for (let i = 0; i < 7; i++) {
        const d = new Date(sevenDaysAgo);
        d.setDate(sevenDaysAgo.getDate() + i);
        const key = d.toDateString();
        const label = d.toLocaleDateString('en-US', { weekday: 'short' });
        dayBuckets.push({ key, label });
        buckets[key] = [];
      }

      withDates.forEach((iv) => {
        if (iv.dateObj >= sevenDaysAgo) {
          const key = iv.dateObj.toDateString();
          if (buckets[key]) buckets[key].push(iv.score);
        }
      });

      return dayBuckets.map(({ key, label }) => {
        const scores = buckets[key];
        const avg = scores.length
          ? scores.reduce((sum, s) => sum + s, 0) / scores.length
          : 0;
        return { name: label, score: Math.round(avg * 10) / 10 };
      });
    } else {
      const now = new Date();
      const months = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
          key: `${d.getFullYear()}-${d.getMonth()}`,
          label: d.toLocaleDateString('en-US', { month: 'short' }),
        });
      }

      const buckets = {};
      months.forEach((m) => (buckets[m.key] = []));

      withDates.forEach((iv) => {
        const key = `${iv.dateObj.getFullYear()}-${iv.dateObj.getMonth()}`;
        if (buckets[key]) buckets[key].push(iv.score);
      });

      return months.map(({ key, label }) => {
        const scores = buckets[key];
        const avg = scores.length
          ? scores.reduce((sum, s) => sum + s, 0) / scores.length
          : 0;
        return { name: label, score: Math.round(avg * 10) / 10 };
      });
    }
  }, [recentInterviews, perfRange]);

  const skillsRadarData = useMemo(() => {
    if (!recentInterviews || recentInterviews.length === 0) {
      return Object.keys(SKILL_KEYWORDS).map((subject) => ({
        subject,
        A: 0,
        fullMark: 100,
      }));
    }

    const buckets = {};
    Object.keys(SKILL_KEYWORDS).forEach((skill) => (buckets[skill] = []));

    recentInterviews.forEach((iv) => {
      const haystack = `${iv.title || ''}`.toLowerCase();
      Object.entries(SKILL_KEYWORDS).forEach(([skill, keywords]) => {
        if (keywords.some((kw) => haystack.includes(kw))) {
          buckets[skill].push(iv.score);
        }
      });
    });

    return Object.entries(buckets).map(([subject, scores]) => {
      const avg = scores.length
        ? scores.reduce((sum, s) => sum + s, 0) / scores.length
        : 0;
      return { subject, A: Math.round(avg * 10), fullMark: 100 };
    });
  }, [recentInterviews]);

  const languageRadarData = useMemo(() => {
    if (!recentInterviews || recentInterviews.length === 0) {
      return Object.values(LANGUAGE_LABELS).map((subject) => ({
        subject,
        A: 0,
        fullMark: 100,
      }));
    }

    const buckets = {};
    Object.keys(LANGUAGE_LABELS).forEach((lang) => (buckets[lang] = []));

    recentInterviews.forEach((iv) => {
      const lang = iv.answeringLanguage || 'en-US';
      if (buckets[lang]) buckets[lang].push(iv.score);
    });

    return Object.entries(buckets).map(([lang, scores]) => {
      const avg = scores.length
        ? scores.reduce((sum, s) => sum + s, 0) / scores.length
        : 0;
      return {
        subject: LANGUAGE_LABELS[lang],
        A: Math.round(avg * 10),
        fullMark: 100,
      };
    });
  }, [recentInterviews]);

  const activeRadarData =
    radarView === 'skills' ? skillsRadarData : languageRadarData;

  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.log(error);
    }
  };

  const sidebarVariants = {
    open: { width: '260px', transition: { duration: 0.3, ease: 'easeInOut' } },
    closed: { width: '80px', transition: { duration: 0.3, ease: 'easeInOut' } },
  };

  const navItems = [
    { name: 'Home', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { name: 'Mock Interviews', icon: <Video size={20} />, path: '/interview' },
    { name: 'Settings', icon: <Settings size={20} />, path: '/settings' },
  ];

  return (
    <div className="app-container">
      {/* Sidebar */}
      <motion.aside
        className="sidebar"
        variants={sidebarVariants}
        initial="open"
        animate={isSidebarOpen ? 'open' : 'closed'}
        style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
      >
        <div
          className="sidebar-header"
          style={{
            justifyContent: isSidebarOpen ? 'space-between' : 'center',
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              cursor: 'pointer',
            }}
            onClick={toggleSidebar}
          >
            <BrainCircuit size={28} color="var(--accent-color)" />
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  style={{
                    color: 'var(--text-primary)',
                    fontWeight: 'bold',
                    fontSize: '1.25rem',
                  }}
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
              className={`nav-item ${
                location.pathname === item.path ? 'active' : ''
              }`}
              onClick={() => navigate(item.path)}
              style={{
                justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                padding: isSidebarOpen ? '0.75rem 1rem' : '0.75rem 0',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center' }}>
                {item.icon}
              </span>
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

        <button
          className="btn-danger"
          onClick={handleLogout}
          style={{
            marginTop: 'auto',
            marginBottom: '1.5rem',
            width: isSidebarOpen ? 'calc(100% - 3rem)' : 'calc(100% - 1rem)',
            margin: isSidebarOpen ? 'auto 1.5rem 1.5rem' : 'auto 0.5rem 1.5rem',
          }}
        >
          <LogOut size={18} />
          {isSidebarOpen && <span>Logout</span>}
        </button>
      </motion.aside>

      {/* Main Content */}
      <main className="main-content" style={{ padding: '2rem' }}>
        {/* Welcome Hero Card */}
        <div className="hero-card">
          <h1 className="hero-title">
            Welcome back,{' '}
            {user?.displayName || user?.email?.split('@')[0] || 'User'} 👋
          </h1>
          <p className="hero-subtitle">
            Practice AI-powered mock interviews, improve your technical skills,
            and track your performance with real-time analytics.
          </p>
        </div>

        {/* Charts */}
        <motion.div
          className="grid-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Performance Chart */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">Performance Trend</div>
              <select
                className="input-field"
                style={{ width: 'auto', padding: '0.25rem 0.5rem' }}
                value={perfRange}
                onChange={(e) => setPerfRange(e.target.value)}
              >
                <option value="week">This Week</option>
                <option value="month">This Month</option>
              </select>
            </div>
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <AreaChart
                  data={performanceData}
                  margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--accent-color)"
                        stopOpacity={0.8}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--accent-color)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="name"
                    stroke="var(--text-secondary)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--text-secondary)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 10]}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'var(--panel-bg)',
                      borderColor: 'var(--border-color)',
                      borderRadius: '0.5rem',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="var(--accent-color)"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorScore)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Skills / Language Radar */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                {radarView === 'skills'
                  ? 'Skills Progress'
                  : 'Language Performance'}
              </div>
              <select
                className="input-field"
                style={{ width: 'auto', padding: '0.25rem 0.5rem' }}
                value={radarView}
                onChange={(e) => setRadarView(e.target.value)}
              >
                <option value="skills">By Skill</option>
                <option value="language">By Language</option>
              </select>
            </div>
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer>
                <RadarChart
                  cx="50%"
                  cy="50%"
                  outerRadius="70%"
                  data={activeRadarData}
                >
                  <PolarGrid stroke="var(--border-color)" />
                  <PolarAngleAxis
                    dataKey="subject"
                    stroke="var(--text-secondary)"
                    fontSize={10}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={false}
                    axisLine={false}
                  />
                  <Radar
                    name="Performance"
                    dataKey="A"
                    stroke="var(--accent-color)"
                    strokeWidth={2}
                    fill="var(--accent-color)"
                    fillOpacity={0.5}
                  />
                  <RechartsTooltip
                    contentStyle={{
                      backgroundColor: 'var(--panel-bg)',
                      borderColor: 'var(--border-color)',
                      borderRadius: '0.5rem',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* Recent Interviews */}
        <motion.div
          className="panel"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="panel-header">
            <div className="panel-title">
              <History size={20} style={{ marginRight: '0.5rem' }} />
              Recent Interviews
            </div>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
              Click any card to view &amp; save transcript
            </span>
          </div>

          <div className="grid-3">
            {recentInterviews.length === 0 ? (
              <div
                style={{
                  color: '#aaa',
                  textAlign: 'center',
                  width: '100%',
                  padding: '30px',
                }}
              >
                No interviews completed yet.
              </div>
            ) : (
              recentInterviews.map((interview) => {
                let status = 'Needs Improvement';
                let statusClass = 'good';

                if (interview.score >= 9) {
                  status = 'Outstanding';
                  statusClass = 'outstanding';
                } else if (interview.score >= 7) {
                  status = 'Excellent';
                  statusClass = 'excellent';
                } else if (interview.score >= 5) {
                  status = 'Good';
                  statusClass = 'good';
                }

                return (
                  <motion.div
  key={interview.id}
  className="interview-card"
  whileHover={{ scale: 1.03 }}
  onClick={() => {
    setCopied(false);
    setSelectedInterview(interview);
  }}
  style={{ cursor: 'pointer' }}
>
  <div className="interview-info">
    <h4>{interview.title}</h4>
    <p>{interview.date}</p>
    <div className="interview-meta">
      <span className={`badge ${statusClass}`}>{status}</span>
      <span className="msg-count">
        <MessageSquare size={12} />
        {interview.transcript?.length || 0} msgs
      </span>
    </div>
  </div>

  <div className="interview-actions">
    <div className="interview-score">
      <div
        className="score"
        style={{ fontSize: '1.6rem', fontWeight: '700' }}
      >
        {interview.score}
        <span style={{ fontSize: '0.8rem', color: '#888' }}>/10</span>
      </div>
    </div>

    <button
      type="button"
      className="btn-delete-card"
      title="Delete interview"
      onClick={(e) => handleDeleteInterview(e, interview.id)}
    >
      <Trash2 size={16} />
    </button>
  </div>
</motion.div>
                );
              })
            )}
          </div>
        </motion.div>
      </main>

      {/* Transcript Modal */}
      <AnimatePresence>
        {selectedInterview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedInterview(null)}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(5, 7, 12, 0.78)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              zIndex: 1000,
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '720px',
                maxHeight: '85vh',
                backgroundColor: '#131722',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '20px',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)',
              }}
            >
              {/* Modal Header */}
              <div
                style={{
                  padding: '20px 24px',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                    {selectedInterview.title}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                      marginTop: '4px',
                    }}
                  >
                    {selectedInterview.date}
                    {selectedInterview.experienceLevel
                      ? ` • ${selectedInterview.experienceLevel}`
                      : ''}{' '}
                    • Score: {selectedInterview.score}/10
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => handleCopyTranscript(selectedInterview)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      background: '#1c2233',
                      color: '#f8fafc',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {copied ? <Check size={15} color="#10b981" /> : <Copy size={15} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadTranscript(selectedInterview)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #7c5cff, #9b82ff)',
                      color: '#fff',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <Download size={15} />
                    <span>Save Transcript (.txt)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedInterview(null)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      padding: '6px',
                      display: 'flex',
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Modal Body: Transcript Messages */}
              <div
                style={{
                  padding: '22px 24px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                {!selectedInterview.transcript ||
                selectedInterview.transcript.length === 0 ? (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>
                    No transcript messages recorded for this session.
                  </p>
                ) : (
                  selectedInterview.transcript.map((msg, i) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignSelf: isUser ? 'flex-end' : 'flex-start',
                          alignItems: isUser ? 'flex-end' : 'flex-start',
                          maxWidth: '85%',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '0.73rem',
                            fontWeight: 600,
                            color: 'var(--text-secondary)',
                            marginBottom: '4px',
                          }}
                        >
                          {isUser ? 'You' : 'AI Interviewer'}
                        </span>
                        <div
                          style={{
                            padding: '12px 16px',
                            borderRadius: '14px',
                            fontSize: '0.9rem',
                            lineHeight: 1.6,
                            background: isUser
                              ? '#272f45'
                              : 'rgba(124, 92, 255, 0.14)',
                            border: isUser
                              ? '1px solid rgba(255, 255, 255, 0.08)'
                              : '1px solid rgba(124, 92, 255, 0.28)',
                          }}
                        >
                          {msg.content}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
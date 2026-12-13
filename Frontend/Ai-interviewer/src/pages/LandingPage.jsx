import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import {
  BrainCircuit,
  Mic,
  Sparkles,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Layers,
  FileText,
  Mail,
  Phone,
  Play,
} from 'lucide-react';
import './landing.css';

const LandingPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Track auth state cleanly without leaking listeners on button clicks
  useEffect(() => {
    try {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
      });
      return () => unsubscribe();
    } catch (e) {
      console.log('Firebase auth not configured yet', e);
    }
  }, []);

  const handleStartPractice = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  const features = [
    {
      icon: <Mic size={22} />,
      title: 'Live Voice Interviews',
      description:
        'Speak naturally in English (US/UK) with real-time speech-to-text transcription and realistic AI follow-up questions.',
    },
    {
      icon: <Sparkles size={22} />,
      title: 'Real-Time AI Coach',
      description:
        'Get instant, structured professional answer suggestions after every response so you know how a top candidate answers.',
    },
    {
      icon: <Layers size={22} />,
      title: 'Role & Level Tailored',
      description:
        'Paste any job description and choose Beginner, Intermediate, or Advanced difficulty to match your exact target role.',
    },
    {
      icon: <BarChart3 size={22} />,
      title: 'Analytics & Transcripts',
      description:
        'Track your 0–10 performance trends across skills and download full interview transcripts anytime from your dashboard.',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Configure Your Target Role',
      detail: 'Enter your job title, paste the job description, and pick your experience level.',
    },
    {
      num: '02',
      title: 'Practice with Voice AI',
      detail: 'Answer live questions via microphone while the AI listens, scores, and adapts.',
    },
    {
      num: '03',
      title: 'Review & Improve',
      detail: 'Compare your answers against AI Coach suggestions and save your session transcript.',
    },
  ];

  return (
    <div className="landing-container">
      {/* Navbar */}
      <header className="landing-navbar">
        <div className="nav-left" onClick={() => navigate('/')}>
          <div className="logo-icon-wrap">
            <BrainCircuit size={26} color="var(--accent-light)" />
          </div>
          <span className="logo-text">NextInterview AI</span>
        </div>

        <div className="nav-right">
          <div className="contact-pill">
            <span>
              <Mail size={13} /> support@nextinterview.ai
            </span>
            <span className="divider-dot">•</span>
            <span>
              <Phone size={13} /> +91 93564 50372
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="btn-nav-secondary"
          >
            Contact Us
          </button>

          <button
            type="button"
            onClick={() => navigate(user ? '/dashboard' : '/login')}
            className="btn-nav-primary"
          >
            {user ? 'Dashboard' : 'Login'}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={14} />
            <span>AI-Powered Mock Interview &amp; Coaching Platform</span>
          </div>

          <h1 className="hero-heading">
            Ace Your Next Interview with{' '}
            <span className="gradient-text">Real-Time AI Practice</span>
          </h1>

          <p className="hero-description">
            Practice realistic technical and HR voice interviews tailored to
            your exact job description. Receive instant scoring, professional
            sample answers, and detailed progress analytics.
          </p>

          <div className="hero-cta-group">
            <button
              type="button"
              className="btn-hero-primary"
              onClick={handleStartPractice}
            >
              <Play size={17} fill="currentColor" />
              <span>{user ? 'Go to Dashboard' : 'Start Practicing Free'}</span>
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="btn-hero-secondary"
              onClick={() => navigate('/contact')}
            >
              Talk to Our Team
            </button>
          </div>

          <div className="hero-trust-row">
            <span>
              <CheckCircle2 size={15} color="var(--success)" /> Custom Job
              Descriptions
            </span>
            <span>
              <CheckCircle2 size={15} color="var(--success)" /> Instant 0–10
              Scoring
            </span>
            <span>
              <CheckCircle2 size={15} color="var(--success)" /> Exportable
              Transcripts
            </span>
          </div>
        </div>

        {/* Live Product Preview Card */}
        <div className="hero-preview-card">
          <div className="preview-header">
            <div className="preview-dots">
              <span />
              <span />
              <span />
            </div>
            <span className="preview-badge">Live Mock Session • Intermediate</span>
          </div>

          <div className="preview-body">
            <div className="preview-msg ai">
              <span className="preview-sender">AI Interviewer</span>
              <p>
                How do you prevent unnecessary re-renders in a large React
                application?
              </p>
            </div>

            <div className="preview-msg user">
              <span className="preview-sender">You (Voice Transcript)</span>
              <p>
                I profile components first, then apply React.memo, useCallback,
                and colocate state closer to where it is used.
              </p>
            </div>

            <div className="preview-coach-box">
              <div className="preview-coach-top">
                <span>
                  <Sparkles size={13} /> AI Coach Suggestion
                </span>
                <span className="preview-score">Score: 9.0 / 10</span>
              </div>
              <p>
                Strong answer. Mentioning React DevTools Profiler before
                memoization shows practical production experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="features-section">
        <div className="section-header">
          <h2 className="section-title">Everything You Need to Get Hired</h2>
          <p className="section-subtitle">
            Built to simulate real interview pressure while giving you
            actionable coaching after every answer.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feat, idx) => (
            <div key={idx} className="feature-card">
              <div className="feature-icon">{feat.icon}</div>
              <h3>{feat.title}</h3>
              <p>{feat.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="steps-section">
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">
            Go from job description to interview-ready in three simple steps.
          </p>
        </div>

        <div className="steps-grid">
          {steps.map((step) => (
            <div key={step.num} className="step-card">
              <span className="step-number">{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="cta-banner">
        <div className="cta-banner-inner">
          <div>
            <h2>Ready to test your interview skills?</h2>
            <p>
              Start a personalized AI mock interview now and track your growth
              on your dashboard.
            </p>
          </div>
          <button
            type="button"
            className="btn-hero-primary"
            onClick={handleStartPractice}
          >
            <span>Launch Mock Interview</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-left">
          <BrainCircuit size={20} color="var(--accent-light)" />
          <span>NextInterview AI</span>
        </div>
        <p>© {new Date().getFullYear()} NextInterview AI. All rights reserved.</p>
        <div className="footer-links">
          <span onClick={() => navigate('/contact')}>Contact</span>
          <span onClick={() => navigate('/login')}>Login</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
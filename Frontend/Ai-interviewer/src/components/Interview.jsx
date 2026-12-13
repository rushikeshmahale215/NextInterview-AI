import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Square,
  Mic,
  Globe,
  Sparkles,
  Briefcase,
  Layers,
  Award,
  Check,
  Loader2,
  Radio,
} from 'lucide-react';
import './Interview.css';

const InterviewPage = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState([
    {
      role: 'model',
      content: "Great! Let's begin. Could you please introduce yourself?",
    },
  ]);

  // Updated Interview Settings State
  const [title, setTitle] = useState('Frontend Developer Mock');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');
  const [jobDescription, setJobDescription] = useState(
    'Looking for a React developer experienced with modern hooks, state management, component architecture, and web performance optimization.'
  );

  const [score, setScore] = useState(8);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [autoReply, setAutoReply] = useState(true);
  const [professionalAnswer, setProfessionalAnswer] = useState(
    'Your professional AI answer will appear here after you respond to the interview question.'
  );

  // Controlled language state
  const [listeningLanguage, setListeningLanguage] = useState('en-US');
  const [answeringLanguage, setAnsweringLanguage] = useState('en-US');

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const transcriptBoxRef = useRef(null);
  const recordingStartTimeRef = useRef(null);

  // Auto-scroll to bottom of transcript
  useEffect(() => {
    if (transcriptBoxRef.current) {
      transcriptBoxRef.current.scrollTop =
        transcriptBoxRef.current.scrollHeight;
    }
  }, [transcript, isProcessing]);

  // Tab switch warning
  useEffect(() => {
    const handleVisibility = () => {
      if (interviewStarted && document.hidden) {
        alert('You switched tabs. Please return to the interview.');
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibility);
  }, [interviewStarted]);

  // Before unload warning
  useEffect(() => {
    const beforeUnload = (e) => {
      if (interviewStarted) {
        e.preventDefault();
        e.returnValue = 'Interview is running.';
      }
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [interviewStarted]);

  const handleStart = () => {
    const ok = window.confirm(
      `Interview Rules\n\n- Do not close this tab.\n- Do not switch browser tabs.\n- Press OK to begin interview.`
    );
    if (!ok) return;

    if (isRecording) {
      setInterviewStarted(true);
      return;
    }
    setInterviewStarted(true);
    startRecording();
  };

  const stopInterview = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording'
    ) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream
        .getTracks()
        .forEach((track) => track.stop());
    }
    setIsRecording(false);
    setInterviewStarted(false);
    saveInterview();
    alert('Interview saved successfully!');
  };

  const saveInterview = () => {
    const interview = {
      id: Date.now(),
      title,
      experienceLevel,
      jobDescription,
      score,
      date: new Date().toLocaleString(),
      dateISO: new Date().toISOString(),
      answeringLanguage,
      transcript,
    };
    const old = JSON.parse(localStorage.getItem('interviews')) || [];
    old.unshift(interview);
    localStorage.setItem('interviews', JSON.stringify(old));
  };

  const getSupportedMimeType = () => {
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
    ];
    for (const type of candidates) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    return '';
  };

  const startRecording = async () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording'
    ) {
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 1,
          sampleRate: 48000,
        },
      });

      const mimeType = getSupportedMimeType();
      const mediaRecorder = new MediaRecorder(stream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: 128000,
      });

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      recordingStartTimeRef.current = Date.now();

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || 'audio/webm',
        });

        const durationSec = recordingStartTimeRef.current
          ? ((Date.now() - recordingStartTimeRef.current) / 1000).toFixed(1)
          : 'unknown';
        console.log(
          `Recording duration: ${durationSec}s, blob size: ${audioBlob.size} bytes`
        );

        if (audioBlob.size < 3000) {
          alert(
            'No speech detected in that recording (it came through nearly silent). ' +
              "Check that the correct microphone is selected and isn't muted, " +
              'then try recording again and speak for at least 2-3 seconds.'
          );
          return;
        }

        await processAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Microphone access is required to start the interview.');
    }
  };

  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording'
    ) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream
        .getTracks()
        .forEach((track) => track.stop());
      setIsRecording(false);
    }
  };

  const processAudio = async (audioBlob) => {
    setIsProcessing(true);
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    formData.append('language', listeningLanguage);

    try {
      const transcribeRes = await fetch(
        'http://localhost:8000/api/transcribe',
        {
          method: 'POST',
          body: formData,
        }
      );
      if (!transcribeRes.ok) throw new Error('Transcription failed');

      const transcribeData = await transcribeRes.json();
      const userText = transcribeData.text;

      const updatedTranscript = [
        ...transcript,
        { role: 'user', content: userText },
      ];
      setTranscript(updatedTranscript);

      const chatRes = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedTranscript,
          interview_title: title,
          experience_level: experienceLevel,
          job_description: jobDescription,
          // Backward compatibility if backend still reads custom_instructions
          custom_instructions: `Experience Level: ${experienceLevel}. Job Description: ${jobDescription}`,
          current_score: score,
        }),
      });
      if (!chatRes.ok) throw new Error('Gemini Error');

      const chatData = await chatRes.json();
      setScore(chatData.score);

      if (autoReply) {
        setProfessionalAnswer(chatData.professional_answer);
      }

      if (chatData.next_question) {
        setTranscript((prev) => [
          ...prev,
          { role: 'model', content: chatData.next_question },
        ]);
      }
    } catch (err) {
      console.error(err);
      alert('Unable to process interview.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="interview-page">
      {/* Top Bar */}
      <header className="topbar">
        <div className="brand-group">
          <div className="brand-title">NextInterview AI</div>
          <span className={`status-pill ${interviewStarted ? 'live' : ''}`}>
            <span className="status-dot" />
            {interviewStarted ? 'Session Live' : 'Ready'}
          </span>
        </div>

        <div className="user-profile">
          <div className="user-info">
            <div className="user-name">rushikeshmahale21</div>
            <div className="user-email">rushikeshmahale21@gmail.com</div>
          </div>
          <div className="avatar">R</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="page-content">
        <div className="grid-3">
          {/* Transcript Panel */}
          <section className="panel transcript-panel">
            <div className="panel-header">
              <div className="panel-title-group">
                <div className="panel-title">Live Transcript</div>
                <span className="badge-subtle">{experienceLevel}</span>
              </div>
              {isRecording && (
                <div className="rec-badge">
                  <Radio size={14} className="pulse-icon" />
                  <span>Recording</span>
                </div>
              )}
            </div>

            <div className="transcript-box" ref={transcriptBoxRef}>
              {transcript.map((msg, idx) => (
                <div
                  key={idx}
                  className={`message-wrapper ${
                    msg.role === 'user' ? 'user-wrapper' : 'ai-wrapper'
                  }`}
                >
                  <div className="message-sender">
                    {msg.role === 'user' ? 'You' : 'AI Interviewer'}
                  </div>
                  <div
                    className={`message ${msg.role === 'user' ? 'user' : 'ai'}`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {isProcessing && (
                <div className="processing-banner">
                  <Loader2 size={16} className="spin-icon" />
                  <span>Analyzing your response...</span>
                </div>
              )}

              {!isRecording && !interviewStarted && transcript.length <= 1 && (
                <div className="empty-hint">
                  Configure your role on the right and click{' '}
                  <strong>Start Interview</strong> below to begin.
                </div>
              )}
            </div>
          </section>

          {/* AI Assistant */}
          <section className="panel assistant-panel">
            <div className="panel-header">
              <div className="panel-title-group">
                <Sparkles size={17} color="var(--accent-light)" />
                <div className="panel-title">AI Coach</div>
              </div>

              <div className="toggle-switch">
                <span className="toggle-label">Auto-reply</span>
                <button
                  type="button"
                  className={`toggle-btn ${!autoReply ? 'off' : ''}`}
                  onClick={() => setAutoReply(!autoReply)}
                >
                  {autoReply && <Check size={13} strokeWidth={3} />}
                  <span>{autoReply ? 'On' : 'Off'}</span>
                </button>
              </div>
            </div>

            <div className="assistant-content">
              <div className="suggestion-box">
                <div className="suggestion-title">
                  Suggested Professional Answer
                </div>
                <p className="suggestion-text">{professionalAnswer}</p>
                {!autoReply && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setAutoReply(true)}
                  >
                    Enable Auto-Reply Suggestions
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Settings */}
          <section className="panel settings-panel">
            <div className="panel-header">
              <div className="panel-title">Interview Setup</div>
            </div>

            <div className="settings-content">
              <div className="input-group">
                <label className="input-label">
                  <Briefcase size={14} />
                  <span>Interview Role / Title</span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Frontend Developer Mock"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label className="input-label">
                  <Layers size={14} />
                  <span>Experience Level</span>
                </label>
                <select
                  className="input-field select-field"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                >
                  <option value="Beginner">Beginner (0–1 Years)</option>
                  <option value="Intermediate">Intermediate (2–4 Years)</option>
                  <option value="Advanced">Advanced (5+ Years / Senior)</option>
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">
                  <span>Job Description</span>
                </label>
                <textarea
                  className="input-field"
                  placeholder="Paste the job description or key skills required for this role..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>

              <div className="score-card">
                <div className="score-card-header">
                  <span className="input-label" style={{ marginBottom: 0 }}>
                    <Award size={14} />
                    <span>Candidate Score</span>
                  </span>
                  <span className="score-percentage">
                    {Math.round((score / 10) * 100)}%
                  </span>
                </div>
                <div className="score-display">
                  {score}
                  <span> / 10</span>
                </div>
                <div className="score-bar">
                  <div
                    className="score-fill"
                    style={{ width: `${(score / 10) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer-toolbar">
        <div className="language-selectors">
          <div className="lang-select">
            <div className="lang-icon-box">
              <Globe size={16} color="var(--accent-light)" />
            </div>
            <label>
              Listening Language
              <select
                value={listeningLanguage}
                onChange={(e) => setListeningLanguage(e.target.value)}
              >
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
              </select>
            </label>
          </div>

          <div className="lang-select">
            <div className="lang-icon-box">
              <Mic size={16} color="var(--accent-light)" />
            </div>
            <label>
              Answering Language
              <select
                value={answeringLanguage}
                onChange={(e) => setAnsweringLanguage(e.target.value)}
              >
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="action-buttons">
          <button
            type="button"
            className={`btn-record ${isRecording ? 'recording' : ''}`}
            disabled={isProcessing}
            onClick={isRecording ? stopRecording : startRecording}
          >
            {isRecording ? (
              <>
                <Square size={16} fill="currentColor" />
                <span>Stop Recording</span>
              </>
            ) : (
              <>
                <Mic size={17} />
                <span>Start Recording</span>
              </>
            )}
          </button>

          <button
            type="button"
            className={`btn-primary ${interviewStarted ? 'btn-danger' : ''}`}
            onClick={interviewStarted ? stopInterview : handleStart}
          >
            {interviewStarted ? (
              <>
                <Square size={16} fill="currentColor" />
                <span>End & Save Interview</span>
              </>
            ) : (
              <>
                <Play size={16} fill="currentColor" />
                <span>Start Interview</span>
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default InterviewPage;
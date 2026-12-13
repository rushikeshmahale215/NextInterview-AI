import "./contact.css";

const Contact = () => {
  return (
    <div className="contact-page">

      {/* Header */}
      <div className="contact-header">
        <h1>Contact NextInterview AI</h1>
        <p>
          Your AI-powered interview preparation partner.
        </p>
      </div>

      {/* Main Card */}
      <div className="contact-card">

        <h2>About NextInterview AI</h2>

        <p>
          NextInterview AI is an intelligent mock interview platform
          designed to help students and professionals prepare for
          technical and HR interviews with confidence.
        </p>

        <p>
          Practice real-time AI interviews, improve communication skills,
          and receive instant feedback to boost your performance.
        </p>

        {/* Contact Info */}
        <div className="info-section">

          <div className="info-box">
            <h3>📧 Email</h3>
            <p>support@nextinterview.ai</p>
          </div>

          <div className="info-box">
            <h3>📞 Contact</h3>
            <p>+91 93564 50372</p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Contact;
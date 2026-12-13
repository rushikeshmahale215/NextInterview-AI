import "./Signup.css";
import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { auth } from "../firebase"; 
import { useNavigate } from "react-router-dom";

const Signup = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullname, setFullname] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Client-side validation
  const validateForm = () => {
    if (!email || !password || !confirmPassword) {
      setError("All fields are required.");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      return false;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return false;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {

  e.preventDefault();

  setError("");
  setSuccess("");

  if (!validateForm()) return;

  setLoading(true);

  try {

    // CREATE USER
    const userCredential =
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

    const user = userCredential.user;

    // SAVE FULL NAME
    await updateProfile(user, {
      displayName: fullname,
    });

    console.log("Registered user:", user);

    setSuccess("Signup successful!");

    // CLEAR FIELDS
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setFullname("");

    // REDIRECT
    setTimeout(() => {
      navigate("/dashboard");
    }, 1000);

  } catch (err) {

    switch (err.code) {

      case "auth/email-already-in-use":
        setError("This email is already registered.");
        break;

      case "auth/invalid-email":
        setError("Invalid email format.");
        break;

      case "auth/weak-password":
        setError("Password is too weak.");
        break;

      default:
        setError(err.message);

    }

  } finally {

    setLoading(false);

  }

};

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h2>Create Account</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}

        <form className="signup-form" onSubmit={handleSubmit}>
          <h5 style={{textAlign:"left"}}>Full Name</h5>
          <input type="text" placeholder="Full Name" value={fullname} onChange={(e) => setFullname(e.target.value)} />
          <h5 style={{textAlign:"left"}}>Email address</h5>
          <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
          <h5 style={{textAlign:"left"}}>Password</h5>
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <h5 style={{textAlign:"left"}}>Confirm Password</h5>
          <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />

          <button type="submit" disabled={loading} >
            {loading ? "Signing Up..." : "Sign Up"}
          </button>
        </form>

        <p className="login-text">
          Already have an account? <span onClick={() => navigate("/login")}>Login</span>
        </p>
      </div>
    </div>
  );
};

export default Signup;

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/authContext";
import { authApi } from "../api/authApi";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  //const fromLocation = location.state?.from;
  // const from = fromLocation
  //   ? `${fromLocation.pathname}${fromLocation.search ?? ""}`
  //   : "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const data = await login(username, password);
      //setSession(data.accessToken.token, username);
      const from = location.state?.from?.pathname || "/browse";
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      //setSubmitting(false);
    } finally {
      setSubmitting (false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Username"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      <button type="submit">Log in</button>
      {error && <p role="alert">{error}</p>}
    </form>
    // <form onSubmit={handleSubmit} className="login-form">
    //   <h1>Log in</h1>
    //   {error && (
    //     <p role="alert" className="error">
    //       {error}
    //     </p>
    //   )}
    //   <label>
    //     Username
    //     <input
    //       value={username}
    //       onChange={(e) => setUsername(e.target.value)}
    //       required
    //     />
    //   </label>
    //   <label>
    //     Password
    //     <input
    //       type="password"
    //       value={password}
    //       onChange={(e) => setPassword(e.target.value)}
    //       required
    //     />
    //   </label>
    //   <button type="submit" disabled={submitting}>
    //     Log in
    //   </button>
    // </form>
  );
}

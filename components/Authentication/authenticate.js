import React, { useState } from "react";
import { signIn } from "next-auth/react";
import LoginWithButton from "./loginwith";

export default function Authentication({ onClose, mode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const isSignup = mode === "SIGNUP";

  const handleSignup = async () => {
    const formData = { email, password };
    setLoading(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Signup failed");
      }
      console.log("Signup successful:", result);
      onClose();
    } catch (error) {
      setError(`${error.message}`);
      console.error("Error during signup:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignin = async () => {
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (result.error) {
        throw new Error(result.error);
      }
      console.log("Signin successful:", result);
      onClose();
    } catch (error) {
      setError(`${error.message}`);
      console.error("Error during signin:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }
    if (!email.includes("@")) {
      setError("Enter a valid Email");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long`,");
      return;
    }
    setError(null);
    if (isSignup) {
      await handleSignup();
    } else {
      await handleSignin();
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div>
        <div>
          <div>
            <h3>{isSignup ? "Create an account" : "Sign in"}</h3>
            <span onClick={onClose}>&times;</span>
          </div>
          <p>
            {isSignup
              ? "Sign up using your email address below to get started."
              : "Sign in to access your account."}
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            id="email"
            name="email"
            required
            placeholder="Email or phone number"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
          <input
            type="password"
            id="password"
            name="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Loading..." : isSignup ? "Create account" : "Sign in"}
          </button>
          {error && <div>{error}</div>}
        </form>
        {isSignup && (
          <>
            <div>or</div>
            <div>
              <LoginWithButton
                imgpath="./google.svg"
                text="Continue with Google"
                provider="google"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { auth } from "@/lib/firebase";
import { getDatabase, ref, get } from "firebase/database";
import {
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [tab, setTab] = useState("email"); // email | phone
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    phone: "+91",
    otp: "",
  });
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  // Generic input handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Email Login
  const handleEmailLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      await userCredential.user.reload();

      if (!userCredential.user.emailVerified) {
        setError("Please verify your email before login.");
        await sendEmailVerification(userCredential.user);
        await signOut(auth);
        return;
      }

      // Check if user has set up PIN
      const db = getDatabase();
      const hasPin = await get(ref(db, `users/${userCredential.user.uid}/hasPin`));
      
      setMessage("Login successful ✅ Redirecting...");
      
      if (!hasPin.exists()) {
        // User hasn't set up PIN yet
        router.push("/setpin");
      } else {
        // User has PIN, go to verification
        router.push("/verifypin");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // Send Phone OTP
  const sendOTP = async () => {
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(
          auth,
          "recaptcha-container",
          { size: "invisible" }
        );
      }

      const result = await signInWithPhoneNumber(
        auth,
        formData.phone,
        window.recaptchaVerifier
      );
      setConfirmationResult(result);
      setMessage("OTP sent to your phone!");
    } catch (err) {
      setError(err.message);
    }
  };

  // Verify OTP
  const verifyOTP = async () => {
    try {
      await confirmationResult.confirm(formData.otp);
      setMessage("Phone verified ✅ Redirecting...");
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch (err) {
      setError("Invalid OTP");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
        <div className="flex mb-4">
          <button
            className={`flex-1 py-2 ${
              tab === "email" ? "bg-blue-600 text-white" : "bg-gray-200"
            }`}
            onClick={() => setTab("email")}
          >
            Email Login
          </button>
          <button
            className={`flex-1 py-2 ${
              tab === "phone" ? "bg-blue-600 text-white" : "bg-gray-200"
            }`}
            onClick={() => setTab("phone")}
          >
            Phone OTP
          </button>
        </div>

        {error && <p className="text-red-500">{error}</p>}
        {message && <p className="text-green-600">{message}</p>}

        {tab === "email" ? (
          <>
            <input
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 mb-3"
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 mb-3"
            />
            <button
              onClick={handleEmailLogin}
              className="w-full bg-blue-600 text-white py-2 rounded"
            >
              Login
            </button>
          </>
        ) : (
          <>
            <input
              name="phone"
              placeholder="Phone (+91XXXXXXXXXX)"
              value={formData.phone}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 mb-3"
            />

            {!confirmationResult ? (
              <button
                onClick={sendOTP}
                className="w-full bg-blue-600 text-white py-2 rounded"
              >
                Send OTP
              </button>
            ) : (
              <>
                <input
                  name="otp"
                  placeholder="Enter OTP"
                  value={formData.otp}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2 mb-3"
                />
                <button
                  onClick={verifyOTP}
                  className="w-full bg-green-600 text-white py-2 rounded"
                >
                  Verify OTP
                </button>
              </>
            )}
            <div id="recaptcha-container"></div>
          </>
        )}

        <p className="mt-4 text-center">
          Dont have an account?{" "}
          <Link href="/signup" className="text-blue-600 font-medium">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

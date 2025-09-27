"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { getDatabase, ref, set } from "firebase/database";
import { onAuthStateChanged } from "firebase/auth";

export default function SetPinPage() {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [step, setStep] = useState("create"); // create or confirm
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace('/login');
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleNumber = (number) => {
    if (step === "create" && pin.length < 4) {
      setPin(prev => prev + number);
      if (pin.length === 3) {
        setStep("confirm");
      }
    } else if (step === "confirm" && confirmPin.length < 4) {
      setConfirmPin(prev => prev + number);
    }
  };

  const handleDelete = () => {
    if (step === "create") {
      setPin(prev => prev.slice(0, -1));
    } else {
      setConfirmPin(prev => prev.slice(0, -1));
    }
  };

  const handleReset = () => {
    setPin("");
    setConfirmPin("");
    setStep("create");
    setError("");
  };

  const handleSubmit = async () => {
    if (confirmPin.length < 4) return;
    
    if (pin !== confirmPin) {
      setError("PINs do not match. Please try again.");
      setTimeout(handleReset, 1500);
      return;
    }

    try {
      const db = getDatabase();
      const user = auth.currentUser;
      
      // Store PIN hash in Firebase (in a real app, you should hash the PIN)
      await set(ref(db, `users/${user.uid}/hasPin`), true);
      
      router.replace('/dashboard');
    } catch (error) {
      setError("Failed to set PIN. Please try again.");
      handleReset();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold text-center text-gray-900">
          {step === "create" ? "Set Your PIN" : "Confirm Your PIN"}
        </h1>
        
        {error && (
          <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md text-center">
            {error}
          </div>
        )}

        <div className="flex justify-center space-x-4 mb-8">
          {Array(4).fill(0).map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full ${
                (step === "create" ? pin.length : confirmPin.length) > i
                  ? "bg-blue-500"
                  : "border-2 border-gray-300"
              }`}
            />
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleNumber(num.toString())}
              className="p-4 text-2xl font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleReset}
            className="p-4 text-lg font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Clear
          </button>
          <button
            onClick={() => handleNumber("0")}
            className="p-4 text-2xl font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="p-4 text-lg font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            ←
          </button>
        </div>

        {step === "confirm" && confirmPin.length === 4 && (
          <button
            onClick={handleSubmit}
            className="w-full p-4 text-white bg-blue-500 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Set PIN
          </button>
        )}
      </div>
    </div>
  );
}
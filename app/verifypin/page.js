"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { getDatabase, ref, get } from "firebase/database";
import { onAuthStateChanged } from "firebase/auth";

export default function VerifyPinPage() {
  const [pin, setPin] = useState("");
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
    if (pin.length < 4) {
      const newPin = pin + number;
      setPin(newPin);
      
      if (newPin.length === 4) {
        verifyPin(newPin);
      }
    }
  };

  const verifyPin = async (enteredPin) => {
    try {
      const db = getDatabase();
      const user = auth.currentUser;
      
      // In a real app, you would verify the PIN hash
      const hasPin = await get(ref(db, `users/${user.uid}/hasPin`));
      
      if (hasPin.exists()) {
        // In a real app, you would compare PIN hashes
        router.replace('/dashboard');
      } else {
        setError("Invalid PIN. Please try again.");
        setPin("");
      }
    } catch (error) {
      setError("Failed to verify PIN. Please try again.");
      setPin("");
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  const handleReset = () => {
    setPin("");
    setError("");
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
          Enter Your PIN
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
                pin.length > i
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
      </div>
    </div>
  );
}
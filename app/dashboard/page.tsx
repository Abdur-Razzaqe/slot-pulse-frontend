"use client";

import React, { useState, useEffect } from "react";
import {
  Activity,
  Play,
  ShieldAlert,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export default function Dashboard() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [center, setCenter] = useState("Dhaka");
  const [botState, setBotState] = useState("IDLE");
  const [botMessage, setBotMessage] = useState("Engine is ready");

  const startAutomation = async (e: React.FormEvent) => {
    e.preventDefault();
    setBotState("STARTING");

    try {
      await fetch("http://localhost:5000/api/start-bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password, center }),
      });
    } catch (err) {
      setBotState("FAILED");
      setBotMessage("Failed to connect to backend engine");
    }
  };

  // Live status polling from backend
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch("http://localhost:5000/api/status");
        const data = await res.json();
        setBotState(data.state);
        setBotMessage(data.message);
      } catch (err) {
        // Backend off থাকলে সাইলেন্ট থাকবে
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">SlotPulse</h1>
              <p className="text-xs text-slate-400">
                Silent Slot Automation Panel
              </p>
            </div>
          </div>
          <span className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            Engine Online
          </span>
        </header>

        {/* Profile Controls */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
          <h2 className="text-base font-semibold mb-4 text-slate-300">
            Target Profile Setup
          </h2>
          <form
            onSubmit={startAutomation}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <input
              type="text"
              placeholder="IVAC Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all"
              required
            />
            <input
              type="password"
              placeholder="IVAC Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all"
              required
            />
            <button
              type="submit"
              disabled={
                botState !== "IDLE" &&
                botState !== "FAILED" &&
                botState !== "OTP_STAGE"
              }
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl px-4 py-3 text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              Launch Automation
            </button>
          </form>
        </div>

        {/* Live Task Monitor */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-base font-semibold mb-4 text-slate-300">
            Live Automation Task
          </h2>
          <div className="flex items-center justify-between bg-slate-950 border border-slate-800/80 p-5 rounded-xl">
            <div className="space-y-1">
              <p className="font-mono text-sm text-indigo-300">
                {phone || "017XXXXXXXX"}
              </p>
              <p className="text-xs text-slate-500">Center: {center}</p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {botState}
                </p>
                <p className="text-xs text-slate-500">{botMessage}</p>
              </div>

              {botState === "NAVIGATING" ||
              botState === "FILLING_DATA" ||
              botState === "WAITING_CAPTCHA" ? (
                <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
              ) : botState === "OTP_STAGE" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : botState === "FAILED" ? (
                <ShieldAlert className="w-5 h-5 text-rose-400" />
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

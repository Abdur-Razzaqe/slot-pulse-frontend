"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Activity,
  Play,
  ShieldAlert,
  CheckCircle2,
  Loader2,
  Upload,
  Lock,
  Users,
  LogOut,
  UserCheck,
  FileText,
  Phone,
  Trash2,
  Plus,
  Layers,
  KeyRound,
  Send,
  Terminal,
  Sparkles,
  Cpu,
  Clock,
  CheckCircle,
  Shield,
  Ban,
  Eye,
} from "lucide-react";
import { io, Socket } from "socket.io-client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Mock DB for Users & Admin Track Record
const INITIAL_USERS_DB = [
  {
    id: "1",
    username: "admin",
    password: "adminpassword",
    role: "ADMIN",
    name: "Master Admin",
    lastLogin: "Just Now",
    totalBookings: 14,
    activeSlots: 2,
    status: "ACTIVE",
  },
  {
    id: "2",
    username: "user1",
    password: "userpassword",
    role: "USER",
    name: "Abdur Razzaqe",
    lastLogin: "10 mins ago",
    totalBookings: 8,
    activeSlots: 1,
    status: "ACTIVE",
  },
  {
    id: "3",
    username: "user2",
    password: "userpassword",
    role: "USER",
    name: "Tanvir Hossain",
    lastLogin: "2 hours ago",
    totalBookings: 3,
    activeSlots: 0,
    status: "INACTIVE",
  },
];

interface ApplicantData {
  id: string;
  applicantName: string;
  fileNumber: string;
  file: File | null;
  proxyIp?: string;
}

interface SetGroup {
  setId: string;
  phone: string;
  password: string;
  applicants: ApplicantData[];
}

interface SessionInfo {
  sessionId: string;
  applicantName: string;
  fileNumber: string;
  phone: string;
  status: string;
}

interface LogEntry {
  timestamp: string;
  message: string;
  level: "info" | "warn" | "error" | "success";
}

export default function Home() {
  const [currentUser, setCurrentUser] = useState<{
    username: string;
    role: string;
    name: string;
  } | null>(null);

  // Users List for Admin Control
  const [userList, setUserList] = useState(INITIAL_USERS_DB);

  // Login Form States
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");

  // Dynamic Sets State
  const [sets, setSets] = useState<SetGroup[]>([
    {
      setId: "set_1",
      phone: "",
      password: "",
      applicants: [
        { id: "1", applicantName: "", fileNumber: "", file: null, proxyIp: "" },
      ],
    },
  ]);

  const [isParsing, setIsParsing] = useState<boolean>(false);

  // Real-time Engine States
  const [activeSessions, setActiveSessions] = useState<SessionInfo[]>([]);
  const [otpInputs, setOtpInputs] = useState<{ [key: string]: string }>({});
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [botState, setBotState] = useState("IDLE");
  const [botMessage, setBotMessage] = useState("System ready");

  const logContainerRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  // Auto-login & Session Persist
  useEffect(() => {
    const savedUser = localStorage.getItem("slotpulse_user");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (err) {
        localStorage.removeItem("slotpulse_user");
      }
    }
  }, []);

  // Auto-scroll Logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Socket.io Real-Time Connection
  useEffect(() => {
    if (!currentUser) return;

    const socket = io(API_BASE_URL, { transports: ["websocket", "polling"] });
    socketRef.current = socket;

    socket.on("engine-status", (data: { state: string; message: string }) => {
      setBotState(data.state);
      setBotMessage(data.message);
    });

    socket.on("bot-log", (log: LogEntry) => {
      setLogs((prev) => [...prev, log]);
    });

    socket.on("active-sessions", (sessions: SessionInfo[]) => {
      setActiveSessions(sessions);
    });

    return () => {
      socket.disconnect();
    };
  }, [currentUser]);

  // Handlers
  const toggleUserStatus = (userId: string) => {
    setUserList((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return { ...u, status: u.status === "ACTIVE" ? "BLOCKED" : "ACTIVE" };
        }
        return u;
      }),
    );
  };

  const addSetGroup = () => {
    setSets((prev) => [
      ...prev,
      {
        setId: `set_${Date.now()}`,
        phone: "",
        password: "",
        applicants: [
          {
            id: Date.now().toString(),
            applicantName: "",
            fileNumber: "",
            file: null,
            proxyIp: "",
          },
        ],
      },
    ]);
  };

  const removeSetGroup = (setIndex: number) => {
    if (sets.length > 1) {
      setSets((prev) => prev.filter((_, i) => i !== setIndex));
    }
  };

  const handleSetAuthChange = (
    setIndex: number,
    field: "phone" | "password",
    value: string,
  ) => {
    setSets((prev) =>
      prev.map((set, idx) =>
        idx === setIndex ? { ...set, [field]: value } : set,
      ),
    );
  };

  const addApplicantToSet = (setIndex: number) => {
    if (sets[setIndex].applicants.length < 4) {
      setSets((prev) =>
        prev.map((set, idx) => {
          if (idx !== setIndex) return set;
          return {
            ...set,
            applicants: [
              ...set.applicants,
              {
                id: Date.now().toString(),
                applicantName: "",
                fileNumber: "",
                file: null,
                proxyIp: "",
              },
            ],
          };
        }),
      );
    }
  };

  const removeApplicantFromSet = (setIndex: number, appIndex: number) => {
    if (sets[setIndex].applicants.length > 1) {
      setSets((prev) =>
        prev.map((set, idx) => {
          if (idx !== setIndex) return set;
          return {
            ...set,
            applicants: set.applicants.filter((_, aIdx) => aIdx !== appIndex),
          };
        }),
      );
    }
  };

  const handleApplicantChange = <K extends keyof ApplicantData>(
    setIndex: number,
    appIndex: number,
    field: K,
    value: ApplicantData[K],
  ) => {
    setSets((prev) =>
      prev.map((set, sIdx) => {
        if (sIdx !== setIndex) return set;
        const newApplicants = set.applicants.map((app, aIdx) => {
          if (aIdx !== appIndex) return app;
          return { ...app, [field]: value };
        });
        return { ...set, applicants: newApplicants };
      }),
    );
  };

  const handlePdfUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setIndex: number,
    appIndex: number,
  ) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    handleApplicantChange(setIndex, appIndex, "file", selectedFile);

    if (selectedFile.type === "application/pdf") {
      setIsParsing(true);
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

        const arrayBuffer = await selectedFile.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          fullText +=
            textContent.items.map((item: any) => item.str).join(" ") + " ";
        }

        let extractedFileNo = "";
        let extractedPhone = "";
        let extractedName = "";

        const fileNoMatch =
          fullText.match(
            /(?:Application\s*Id|Webfile\s*No|File\s*No)[:\s]*([A-Z0-9]{12,15})/i,
          ) || fullText.match(/BGD[A-Z0-9]+/i);
        if (fileNoMatch && fileNoMatch[1]) extractedFileNo = fileNoMatch[1];
        else if (fileNoMatch) extractedFileNo = fileNoMatch[0];

        const phoneMatch = fullText.match(
          /(?:Mobile\/Cell\s*No|Mobile\s*No|Phone\s*No)?\s*(?:88)?(01[3-9]\d{8})/i,
        );
        if (phoneMatch && phoneMatch[1]) extractedPhone = phoneMatch[1];

        const surnameMatch = fullText.match(
          /Surname\s*\([^)]*\)\s*([A-Za-z]+)/i,
        );
        const givenNameMatch = fullText.match(
          /Given Name\s*\([^)]*\)\s*([A-Za-z\s]+?)(?=\s+Previous|\s+Gender|\s+Date)/i,
        );

        if (givenNameMatch && surnameMatch) {
          extractedName = `${givenNameMatch[1].trim()} ${surnameMatch[1].trim()}`;
        }

        if (extractedName)
          handleApplicantChange(
            setIndex,
            appIndex,
            "applicantName",
            extractedName,
          );
        if (extractedFileNo)
          handleApplicantChange(
            setIndex,
            appIndex,
            "fileNumber",
            extractedFileNo,
          );
        if (appIndex === 0 && extractedPhone && !sets[setIndex].phone) {
          handleSetAuthChange(setIndex, "phone", extractedPhone);
        }
      } catch (error) {
        console.error("Error parsing PDF:", error);
      } finally {
        setIsParsing(false);
      }
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = userList.find(
      (u) => u.username === loginUser && u.password === loginPass,
    );
    if (foundUser) {
      if (foundUser.status === "BLOCKED") {
        alert("Your account is blocked by Master Admin!");
        return;
      }
      const userData = {
        username: foundUser.username,
        role: foundUser.role,
        name: foundUser.name,
      };
      setCurrentUser(userData);
      localStorage.setItem("slotpulse_user", JSON.stringify(userData));
    } else {
      alert("Invalid Username or Password!");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("slotpulse_user");
    setCurrentUser(null);
    setLoginUser("");
    setLoginPass("");
  };

  const startAutomation = async (e: React.FormEvent) => {
    e.preventDefault();
    setBotState("STARTING");
    setLogs([]);

    const formData = new FormData();
    const setsPayload = sets.map((s) => ({
      phone: s.phone,
      password: s.password,
      applicants: s.applicants.map((a) => ({
        applicantName: a.applicantName,
        fileNumber: a.fileNumber,
        proxyIp: a.proxyIp || "",
      })),
    }));

    formData.append("sets", JSON.stringify(setsPayload));
    sets.forEach((s) => {
      s.applicants.forEach((a) => {
        if (a.file) formData.append("documents", a.file);
      });
    });

    try {
      await fetch(`${API_BASE_URL}/api/start-bot`, {
        method: "POST",
        body: formData,
      });
    } catch (err) {
      setBotState("FAILED");
      setBotMessage("Engine connection failed");
    }
  };

  const handleOtpSubmit = async (sessionId: string) => {
    const otp = otpInputs[sessionId];
    if (!otp) return alert("Enter OTP first");

    try {
      await fetch(`${API_BASE_URL}/api/submit-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, otp }),
      });
    } catch (err) {
      alert("Error submitting OTP");
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#090D16] text-slate-100 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))]" />
        <form
          onSubmit={handleLogin}
          className="relative z-10 bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-8 rounded-3xl w-full max-w-md space-y-5 shadow-2xl"
        >
          <div className="flex flex-col items-center gap-2 mb-2">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
              <Cpu className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              SlotPulse Automation
            </h1>
            <p className="text-xs text-slate-400">
              Enter your credentials to access control panel
            </p>
          </div>

          <div className="space-y-3">
            <input
              type="text"
              placeholder="Username"
              value={loginUser}
              onChange={(e) => setLoginUser(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-500"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-all placeholder:text-slate-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/20"
          >
            Sign In to Console
          </button>
        </form>
      </div>
    );
  }

  const totalFilesCount = sets.reduce((sum, s) => sum + s.applicants.length, 0);

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 p-4 md:p-8 font-sans selection:bg-indigo-500/30">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Header Navigation */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 md:px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight">
                  SlotPulse Control Engine
                </h1>
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-mono">
                  {currentUser.role === "ADMIN" ? "ADMIN CONSOLE" : "OPERATOR"}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Logged as:{" "}
                <span className="text-slate-200 font-medium">
                  {currentUser.name}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-300 font-mono text-[11px]">
                {botState}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all border border-transparent hover:border-rose-500/20"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* ADMIN EXCLUSIVE CONTROL PANEL */}
        {currentUser.role === "ADMIN" && (
          <div className="bg-slate-900/40 border border-indigo-500/30 rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm">
                <Shield className="w-4 h-4" />
                <span>Master Admin: User & Booking Control Center</span>
              </div>
              <span className="text-xs text-slate-400">
                Total Users:{" "}
                <strong className="text-slate-200">{userList.length}</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3">User</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Last Active Login</th>
                    <th className="py-2.5 px-3">Active Tasks</th>
                    <th className="py-2.5 px-3">Total Slots Booked</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {userList.map((u) => (
                    <tr
                      key={u.id}
                      className="hover:bg-slate-950/40 transition-colors"
                    >
                      <td className="py-3 px-3 font-medium font-sans text-slate-200">
                        {u.name} ({u.username})
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] ${u.role === "ADMIN" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : "bg-slate-800 text-slate-300"}`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400">
                        {u.lastLogin}
                      </td>
                      <td className="py-3 px-3 text-indigo-400 font-semibold">
                        {u.activeSlots} Set(s)
                      </td>
                      <td className="py-3 px-3 text-emerald-400 font-bold">
                        {u.totalBookings} Slots
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] ${u.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {u.role !== "ADMIN" && (
                          <button
                            onClick={() => toggleUserStatus(u.id)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-sans font-medium transition-all ${u.status === "ACTIVE" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20" : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"}`}
                          >
                            {u.status === "ACTIVE" ? "Block Access" : "Unblock"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Form Setup (2 Cols Wide) */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={startAutomation} className="space-y-6">
              <div className="flex justify-between items-center bg-slate-900/40 p-4 rounded-2xl border border-slate-800/80">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  <h2 className="text-sm font-semibold text-slate-200">
                    Set Configurations
                  </h2>
                </div>
                {isParsing && (
                  <div className="flex items-center gap-2 text-xs text-indigo-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Parsing PDF...</span>
                  </div>
                )}
              </div>

              {sets.map((setGroup, sIndex) => (
                <div
                  key={setGroup.setId}
                  className="bg-slate-900/30 border border-slate-800 rounded-2xl p-5 space-y-4 relative group hover:border-slate-700 transition-all"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-semibold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20">
                      SET #{sIndex + 1}
                    </span>
                    {sets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSetGroup(sIndex)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Primary Mobile Number"
                      value={setGroup.phone}
                      onChange={(e) =>
                        handleSetAuthChange(sIndex, "phone", e.target.value)
                      }
                      className="bg-slate-950/80 border border-slate-800/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none transition-all"
                      required
                    />
                    <input
                      type="password"
                      placeholder="IVAC Password"
                      value={setGroup.password}
                      onChange={(e) =>
                        handleSetAuthChange(sIndex, "password", e.target.value)
                      }
                      className="bg-slate-950/80 border border-slate-800/80 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-3 pt-2">
                    {setGroup.applicants.map((app, aIndex) => (
                      <div
                        key={app.id}
                        className="bg-slate-950/40 border border-slate-800/60 rounded-xl p-3.5 space-y-3"
                      >
                        <div className="flex justify-between items-center text-[11px] text-slate-400">
                          <span>Applicant #{aIndex + 1}</span>
                          {setGroup.applicants.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeApplicantFromSet(sIndex, aIndex)
                              }
                              className="text-rose-400/80 hover:text-rose-400"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="border border-dashed border-slate-800 hover:border-indigo-500/40 rounded-xl p-2.5 text-center bg-slate-900/20">
                          <input
                            type="file"
                            id={`file-${sIndex}-${aIndex}`}
                            accept=".pdf"
                            className="hidden"
                            onChange={(e) => handlePdfUpload(e, sIndex, aIndex)}
                          />
                          <label
                            htmlFor={`file-${sIndex}-${aIndex}`}
                            className="cursor-pointer flex items-center justify-center gap-2 text-xs text-slate-400 hover:text-slate-200"
                          >
                            <Upload className="w-3.5 h-3.5 text-indigo-400" />
                            <span className="truncate">
                              {app.file ? app.file.name : "Upload Document PDF"}
                            </span>
                          </label>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            placeholder="Applicant Name"
                            value={app.applicantName}
                            onChange={(e) =>
                              handleApplicantChange(
                                sIndex,
                                aIndex,
                                "applicantName",
                                e.target.value,
                              )
                            }
                            className="bg-slate-950 border border-slate-800/80 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs focus:outline-none"
                            required
                          />
                          <input
                            type="text"
                            placeholder="File Number"
                            value={app.fileNumber}
                            onChange={(e) =>
                              handleApplicantChange(
                                sIndex,
                                aIndex,
                                "fileNumber",
                                e.target.value,
                              )
                            }
                            className="bg-slate-950 border border-slate-800/80 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs focus:outline-none"
                            required
                          />
                          <input
                            type="text"
                            placeholder="Proxy IP (Optional)"
                            value={app.proxyIp || ""}
                            onChange={(e) =>
                              handleApplicantChange(
                                sIndex,
                                aIndex,
                                "proxyIp",
                                e.target.value,
                              )
                            }
                            className="bg-slate-950 border border-slate-800/80 focus:border-indigo-500 rounded-lg px-3 py-2 text-xs focus:outline-none"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {setGroup.applicants.length < 4 && (
                    <button
                      type="button"
                      onClick={() => addApplicantToSet(sIndex)}
                      className="w-full py-2 border border-dashed border-slate-800 hover:border-slate-700 text-slate-400 rounded-xl text-xs flex items-center justify-center gap-1 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Applicant to Set
                    </button>
                  )}
                </div>
              ))}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={addSetGroup}
                  className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all"
                >
                  <Plus className="w-4 h-4" /> Add Set Group
                </button>

                <button
                  type="submit"
                  disabled={botState !== "IDLE" && botState !== "FAILED"}
                  className="flex-[2] bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl py-3 text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Launch Engine ({sets.length} Set / {totalFilesCount} Files)
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Console Terminal & Live OTP Dispatcher */}
          <div className="space-y-6">
            {/* OTP Dispatcher Panel */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
                <KeyRound className="w-4 h-4" />
                <span>Live OTP Dispatcher</span>
              </div>

              {activeSessions.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-4 text-center">
                  No active OTP requests pending...
                </p>
              ) : (
                <div className="space-y-3">
                  {activeSessions.map((session) => (
                    <div
                      key={session.sessionId}
                      className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-2"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-slate-200">
                            {session.applicantName}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {session.phone}
                          </p>
                        </div>
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono">
                          {session.status}
                        </span>
                      </div>

                      {session.status === "WAITING_FOR_OTP" && (
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            placeholder="OTP Code"
                            value={otpInputs[session.sessionId] || ""}
                            onChange={(e) =>
                              setOtpInputs({
                                ...otpInputs,
                                [session.sessionId]: e.target.value,
                              })
                            }
                            className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs w-full focus:outline-none focus:border-indigo-500 font-mono"
                          />
                          <button
                            onClick={() => handleOtpSubmit(session.sessionId)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                          >
                            <Send className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Realtime Terminal Console */}
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-slate-300 text-xs font-semibold">
                <Terminal className="w-4 h-4 text-indigo-400" />
                <span>Execution Logs</span>
              </div>

              <div
                ref={logContainerRef}
                className="bg-slate-950 border border-slate-800/80 rounded-xl p-3.5 h-64 overflow-y-auto font-mono text-[11px] space-y-1.5 leading-relaxed"
              >
                {logs.length === 0 ? (
                  <p className="text-slate-600 italic">
                    Logs will stream here in real-time...
                  </p>
                ) : (
                  logs.map((log, index) => (
                    <div key={index} className="flex gap-2 items-start">
                      <span className="text-slate-600 shrink-0">
                        [{log.timestamp.split("T")[1]?.slice(0, 8)}]
                      </span>
                      <span
                        className={
                          log.level === "error"
                            ? "text-rose-400"
                            : log.level === "warn"
                              ? "text-amber-400"
                              : log.level === "success"
                                ? "text-emerald-400"
                                : "text-slate-300"
                        }
                      >
                        {log.message}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

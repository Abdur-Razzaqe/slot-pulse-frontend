import { io } from "socket.io-client";

// URL-এ ws:// লেখার দরকার নেই, সরাসরি http:// ব্যবহার করুন
const socket = io("http://localhost:5000", {
  transports: ["websocket", "polling"],
});

socket.on("connect", () => {
  console.log("Connected with Socket ID:", socket.id);
});

socket.on("connect_error", (err) => {
  console.error("Connection Error:", err.message);
});

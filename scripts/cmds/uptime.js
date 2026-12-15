const os = require("os");
const fs = require("fs");
const path = require("path");
const { createCanvas } = require("canvas");
const GIFEncoder = require("gifencoder");

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

module.exports = {
  config: {
    name: "up",
    aliases: ["uptime", "upt"],
    version: "2.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      en: "Animated Control System Dashboard"
    },
    longDescription: {
      en: "Generates a live animated neon GIF dashboard with system stats, network activity, and uptime."
    },
    category: "system",
    guide: {
      en: "{pn}"
    }
  },

  onStart: async function ({ message, api, event, usersData, threadsData }) {
    const startTime = Date.now();
    let filePath = null;

    try {
      if (event?.messageID) {
        api.setMessageReaction("⏳", event.messageID, () => {}, true);
      }

      // Fetch live database counts safely
      const [allUsers, allThreads] = await Promise.all([
        usersData?.getAll().catch(() => []) || [],
        threadsData?.getAll().catch(() => []) || []
      ]);

      const userCount = allUsers.length || 0;
      const groupCount = allThreads.length || 0;

      // System metrics
      const upSec = process.uptime();
      const d = Math.floor(upSec / 86400);
      const h = Math.floor((upSec % 86400) / 3600);
      const m = Math.floor((upSec % 3600) / 60);

      const totalMem = os.totalmem();
      const usedMem = totalMem - os.freemem();
      const ramPct = Math.round((usedMem / totalMem) * 100);
      const memText = `${(usedMem / 1073741824).toFixed(2)}/${(totalMem / 1073741824).toFixed(2)} GB`;

      const cpus = os.cpus() || [];
      const loadAvg = os.loadavg()[0] || 0;
      const cpuPct = Math.min(99, Math.max(1, Math.round((loadAvg / Math.max(1, cpus.length)) * 100)));

      const ping = Math.max(1, Date.now() - startTime);
      const sysTime = new Date().toLocaleTimeString("en-GB", {
        timeZone: "Asia/Dhaka",
        hour12: false
      });

      // Canvas & GIF setup (16:9 widescreen matching reference)
      const W = 800;
      const H = 450;
      const FRAMES = 16;

      filePath = path.join(__dirname, `rysamir_up_${Date.now()}.gif`);
      const canvas = createCanvas(W, H);
      const ctx = canvas.getContext("2d");

      const encoder = new GIFEncoder(W, H);
      const stream = encoder.createReadStream().pipe(fs.createWriteStream(filePath));
      const done = new Promise((resolve, reject) => {
        stream.on("finish", resolve);
        stream.on("error", reject);
      });

      encoder.start();
      encoder.setRepeat(0);
      encoder.setDelay(90);
      encoder.setQuality(20);

      // Fixed network node coordinates for middle card
      const baseNodes = [, [395, 145], [465, 155], [485, 185],
, [435, 195], [415, 225], [345, 235],
, [385, 265], [495, 255]
      ];
      const edges = [, [1, 2], [2, 3], [0, 4], [1, 5], [2, 5],
, [4, 7], [5, 6], [6, 8], [7, 9], [6, 9], [8, 10], [3, 10]
      ];

      const drawText = (text, x, y, size, color, align = "left", weight = "bold") => {
        ctx.fillStyle = color;
        ctx.font = `${weight} ${size}px sans-serif`;
        ctx.textAlign = align;
        ctx.fillText(text, x, y);
      };

      const drawCard = (x, y, w, h, strokeColor) => {
        ctx.save();
        ctx.shadowColor = strokeColor;
        ctx.shadowBlur = 10;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.5;
        ctx.fillStyle = "rgba(10, 18, 36, 0.88)";
        roundRect(ctx, x, y, w, h, 14);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };

      for (let f = 0; f < FRAMES; f++) {
        const phase = (f / FRAMES) * Math.PI * 2;

        // Background
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#050914");
        bg.addColorStop(1, "#0b132b");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Outer neon frame
        ctx.save();
        ctx.strokeStyle = "#1e3a8a";
        ctx.lineWidth = 2;
        roundRect(ctx, 6, 6, W - 12, H - 12, 18);
        ctx.stroke();
        ctx.restore();

        // ── TOP HEADER ──
        ctx.save();
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(30, 26, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        drawText("R", 30, 31, 13, "#22d3ee", "center");

        drawText("RY SAMIR", 50, 24, 15, "#ffffff");
        drawText("CONTROL SYSTEM", 50, 36, 8, "#64748b");

        const navItems = ["DASHBOARD", "ANALYTICS", "SYSTEMS", "NETWORK"];
        navItems.forEach((item, idx) => {
          const nx = 245 + idx * 92;
          drawText(item, nx, 28, 10, idx === 0 ? "#22d3ee" : "#94a3b8", "center");
          if (idx === 0) {
            ctx.fillStyle = "#22d3ee";
            ctx.fillRect(nx - 28, 34, 56, 2);
          }
        });

        drawText("ONLINE", 730, 23, 11, "#22d3ee", "right");
        drawText("NODE ACTIVE", 730, 34, 8, "#64748b", "right");
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(758, 26, 13, 0, Math.PI * 2);
        ctx.stroke();
        drawText(String(groupCount % 99 || 7), 758, 30, 11, "#cbd5e1", "center");

        // ── CARD 1: SYSTEM OVERVIEW ──
        drawCard(16, 48, 242, 318, "#0ea5e9");
        drawText("SYSTEM OVERVIEW", 28, 70, 13, "#f8fafc");
        drawText("Real-time system diagnostics", 28, 84, 9, "#64748b", "left", "normal");

        // Animated Uptime Ring
        const cx1 = 137, cy1 = 165, r1 = 54;
        ctx.strokeStyle = "#162642";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx1, cy1, r1, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(cx1, cy1, r1, phase, phase + Math.PI * 1.35);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx1, cy1, r1 + 9, -phase, -phase + Math.PI * 0.8);
        ctx.stroke();

        drawText("BOT UPTIME", cx1, cy1 - 15, 8, "#94a3b8", "center");
        drawText(`${d}D ${h}H`, cx1, cy1 + 7, 19, "#ffffff", "center");
        drawText("ACTIVE", cx1, cy1 + 23, 9, "#22d3ee", "center");

        // 3 Mini Metric Boxes (RAM, CPU, PING)
        const miniBoxes = [
          { label: "RAM", val: `${ramPct}%`, col: "#22d3ee" },
          { label: "CPU", val: `${cpuPct}%`, col: "#a855f7" },
          { label: "PING", val: `${ping}ms`, col: "#38bdf8" }
        ];
        miniBoxes.forEach((b, idx) => {
          const bx = 28 + idx * 75;
          const by = 242;
          ctx.strokeStyle = b.col;
          ctx.lineWidth = 1;
          roundRect(ctx, bx, by, 68, 42, 7);
          ctx.stroke();
          drawText(b.label, bx + 8, by + 15, 8, "#94a3b8");
          drawText(b.val, bx + 8, by + 33, 13, "#f8fafc");
        });

        // Resource Monitor Bars
        drawText("RESOURCE MONITOR", 28, 303, 9, "#22d3ee");
        drawText("MEMORY", 28, 320, 8, "#cbd5e1");
        drawText(memText, 245, 320, 8, "#cbd5e1", "right");
        ctx.fillStyle = "#1e293b";
        roundRect(ctx, 28, 325, 217, 6, 3);
        ctx.fill();
        ctx.fillStyle = "#22d3ee";
        roundRect(ctx, 28, 325, Math.max(10, (217 * ramPct) / 100), 6, 3);
        ctx.fill();

        drawText("PROCESSOR", 28, 346, 8, "#cbd5e1");
        drawText(`${cpuPct}%`, 245, 346, 8, "#cbd5e1", "right");
        ctx.fillStyle = "#1e293b";
        roundRect(ctx, 28, 351, 217, 6, 3);
        ctx.fill();
        ctx.fillStyle = "#a855f7";
        roundRect(ctx, 28, 351, Math.max(10, (217 * cpuPct) / 100), 6, 3);
        ctx.fill();

        // ── CARD 2: GLOBAL NETWORK ──
        drawCard(268, 48, 280, 318, "#22d3ee");
        drawText("GLOBAL NETWORK", 280, 70, 13, "#f8fafc");
        drawText("Bot connectivity & system activity", 280, 84, 9, "#64748b", "left", "normal");

        // Animated Node Mesh
        const animatedNodes = baseNodes.map(([nx, ny], idx) => [
          nx + Math.cos(phase + idx) * 3,
          ny + Math.sin(phase + idx * 1.3) * 3
        ]);

        ctx.lineWidth = 1;
        edges.forEach(([a, b], idx) => {
          ctx.strokeStyle = idx % 2 === 0 ? "rgba(34, 211, 238, 0.45)" : "rgba(168, 85, 247, 0.45)";
          ctx.beginPath();
          ctx.moveTo(animatedNodes[a][0], animatedNodes[a][1]);
          ctx.lineTo(animatedNodes[b][0], animatedNodes[b][1]);
          ctx.stroke();
        });

        animatedNodes.forEach(([nx, ny], idx) => {
          const isCyan = idx % 2 === 0;
          ctx.fillStyle = "#091124";
          ctx.strokeStyle = isCyan ? "#22d3ee" : "#a855f7";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(nx, ny, idx % 3 === 0 ? 5 : 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // Users / Groups / Ping Row
        drawText("USERS", 285, 303, 8, "#94a3b8");
        drawText(String(userCount), 285, 323, 16, "#22d3ee");

        drawText("GROUPS", 365, 303, 8, "#94a3b8");
        drawText(String(groupCount), 365, 323, 16, "#a855f7");

        drawText("PING", 450, 303, 8, "#94a3b8");
        drawText(`${ping}ms`, 450, 323, 16, "#38bdf8");

        // Animated Network Activity Wave
        drawText("NETWORK ACTIVITY", 285, 342, 8, "#22d3ee");
        ctx.save();
        ctx.strokeStyle = "#a855f7";

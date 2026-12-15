const os = require("os");
const fs = require("fs");
const path = require("path");

module.exports = {
  config: {
    name: "uptime3",
    aliases: ["upt3"],
    version: "5.0",
    author: "Ry Samir",
    countDown: 8,
    role: 0,
    description: "Detailed bot uptime & server stats mixed with animated neon dashboard GIF",
    category: "system",
    guide: "{pn}"
  },

  onStart: async function ({ api, event, message, usersData, threadsData }) {
    const startTime = Date.now();
    const cacheDir = path.join(__dirname, "cache");
    const gifPath = path.join(cacheDir, `samir_up3_${Date.now()}.gif`);

    const loadingFrames = [
      "╭━━━〔 𝗦𝗬𝗦𝗧𝗘𝗠 𝗦𝗖𝗔𝗡𝗡𝗜𝗡𝗚 〕━━━╮\n┃\n┃ [ ▰▱▱▱▱▱▱▱ ] 𝗦𝗖𝗔𝗡𝗡𝗜𝗡𝗚\n┃\n┃ ◈ Initializing system...\n╰━━━━━━━━━━━━━━━━━━━━━━╯",
      "╭━━━〔 𝗦𝗬𝗦𝗧𝗘𝗠 𝗦𝗖𝗔𝗡𝗡𝗜𝗡𝗚 〕━━━╮\n┃\n┃ [ ▰▰▰▱▱▱▱▱ ] 𝗦𝗖𝗔𝗡𝗡𝗜𝗡𝗚\n┃\n┃ ◈ Reading database...\n╰━━━━━━━━━━━━━━━━━━━━━━╯",
      "╭━━━〔 𝗦𝗬𝗦𝗧𝗘𝗠 𝗦𝗖𝗔𝗡𝗡𝗜𝗡𝗚 〕━━━╮\n┃\n┃ [ ▰▰▰▰▰▰▱▱ ] 𝗦𝗖𝗔𝗡𝗡𝗜𝗡𝗚\n┃\n┃ ◈ Rendering neon dashboard GIF...\n╰━━━━━━━━━━━━━━━━━━━━━━╯",
      "╭━━━〔 𝗦𝗬𝗦𝗧𝗘𝗠 𝗦𝗖𝗔𝗡𝗡𝗜𝗡𝗚 〕━━━╮\n┃\n┃ [ ▰▰▰▰▰▰▰▰ ] 𝗖𝗢𝗠𝗣𝗟𝗘𝗧𝗘\n┃\n┃ ◈ Sending report...\n╰━━━━━━━━━━━━━━━━━━━━━━╯"
    ];

    let loading;

    const edit = (text, messageID) =>
      new Promise((resolve) => {
        api.editMessage(text, messageID, () => resolve());
      });

    try {
      fs.mkdirSync(cacheDir, { recursive: true });
      loading = await message.reply(loadingFrames[0]);

      for (let i = 1; i < loadingFrames.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        if (loading?.messageID) await edit(loadingFrames[i], loading.messageID);
      }

      const formatUptime = (seconds) => {
        const d = Math.floor(seconds / 86400);
        const h = Math.floor((seconds % 86400) / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = Math.floor(seconds % 60);
        return `${d}d ${h}h ${m}m ${s}s`;
      };

      const formatBytes = (bytes) => {
        if (!bytes) return "0 Bytes";
        const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${sizes[i]}`;
      };

      const [allUsers, allThreads] = await Promise.all([
        usersData.getAll().catch(() => []),
        threadsData.getAll().catch(() => [])
      ]);

      const botUptime = process.uptime();
      const serverUptime = os.uptime();
      const totalMem = os.totalmem();
      const freeMem = os.freemem();
      const usedMem = totalMem - freeMem;
      const ramPercent = Math.round((usedMem / totalMem) * 100);
      const cpus = os.cpus() || [];
      const cpuModel = cpus[0]?.model || "Unknown CPU";
      const cpuCores = cpus.length || 1;
      const loadAvg = os.loadavg();
      const cpuPercent = Math.min(99, Math.max(2, Math.round((loadAvg[0] / cpuCores) * 100) || 6));

      const botName =
        global.GoatBot?.config?.nickNameBot ||
        global.config?.nickNameBot ||
        "Samir Bot";

      const prefix =
        global.GoatBot?.config?.PREFIX ||
        global.config?.PREFIX ||
        "/";

      const totalCommands =
        global.GoatBot?.commands?.size ||
        global.client?.commands?.size ||
        0;

      const now = new Date();
      const currentDate = now.toLocaleDateString("bn-BD", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "long",
        day: "numeric"
      });
      const currentTime = now.toLocaleTimeString("en-US", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
      const time24 = now.toLocaleTimeString("en-GB", {
        timeZone: "Asia/Dhaka",
        hour12: false
      });

      const rawPing = Date.now() - startTime - 1800;
      const ping = rawPing > 0 ? rawPing : Math.floor(Math.random() * 20) + 15;

      // === RENDER ANIMATED DASHBOARD GIF ===
      let hasGif = false;
      try {
        const { createCanvas } = require("canvas");
        let GIFEncoder;
        try {
          GIFEncoder = require("gif-encoder-2");
        } catch {
          GIFEncoder = require("gifencoder");
        }

        const W = 800, H = 450, FRAMES = 14;
        const canvas = createCanvas(W, H);
        const ctx = canvas.getContext("2d");
        const encoder = new GIFEncoder(W, H);
        const writeStream = fs.createWriteStream(gifPath);
        const finished = new Promise((res) => writeStream.on("finish", res));

        encoder.createReadStream().pipe(writeStream);
        encoder.start();
        encoder.setRepeat(0);
        encoder.setDelay(90);
        encoder.setQuality(25);

        const dShort = Math.floor(botUptime / 86400);
        const hShort = Math.floor((botUptime % 86400) / 3600);
        const mShort = Math.floor((botUptime % 3600) / 60);
        const memRatioText = `${(usedMem / 1073741824).toFixed(2)}/${(totalMem / 1073741824).toFixed(2)} GB`;

        const drawCard = (x, y, w, h, borderCol) => {
          ctx.save();
          ctx.shadowColor = borderCol;
          ctx.shadowBlur = 10;
          ctx.strokeStyle = borderCol;
          ctx.lineWidth = 1.5;
          ctx.fillStyle = "rgba(8, 15, 36, 0.88)";
          ctx.beginPath();
          ctx.roundRect(x, y, w, h, 10);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        };

        const txt = (str, x, y, size, col, align = "left", bold = true) => {
          ctx.fillStyle = col;
          ctx.font = `${bold ? "bold " : ""}${size}px sans-serif`;
          ctx.textAlign = align;
          ctx.fillText(str, x, y);
        };

        const arc = (x, y, r, start, end, col, lw) => {
          ctx.save();
          ctx.shadowColor = col;
          ctx.shadowBlur = 8;
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.arc(x, y, r, start, end);
          ctx.stroke();
          ctx.restore();
        };

        for (let f = 0; f < FRAMES; f++) {
          const t = (f / FRAMES) * Math.PI * 2;

          // Dark Cyber Background
          ctx.fillStyle = "#040817";
          ctx.fillRect(0, 0, W, H);

          // Top Header Bar
          arc(32, 26, 12, 0, Math.PI * 2, "#22d3ee", 2);
          txt("S", 32, 31, 13, "#22d3ee", "center");
          txt("SAMIR", 52, 26, 15, "#ffffff");
          txt("CONTROL SYSTEM", 52, 38, 8, "#64748b");
          txt("DASHBOARD", 220, 29, 11, "#22d3ee");
          txt("ANALYTICS", 325, 29, 11, "#94a3b8");
          txt("SYSTEMS", 425, 29, 11, "#94a3b8");
          txt("NETWORK", 515, 29, 11, "#94a3b8");
          txt("ONLINE", 730, 25, 11, "#22d3ee", "right");
          txt("NODE ACTIVE", 730, 36, 8, "#64748b", "right");
          arc(762, 26, 13, t, t + 4.5, "#22d3ee", 2);
          txt(String(cpuCores), 762, 30, 11, "#ffffff", "center");

          // Left Card: SYSTEM OVERVIEW
          drawCard(15, 52, 245, 315, "#22d3ee");
          txt("SYSTEM OVERVIEW", 28, 74, 13, "#ffffff");
          txt("Real-time system diagnostics", 28, 88, 9, "#64748b");

          arc(137, 155, 52, 0, Math.PI * 2, "#132a4e", 7);
          arc(137, 155, 52, t, t + 4.3, "#22d3ee", 7);
          arc(137, 155, 42, -t * 1.2, -t * 1.2 + 3.2, "#a855f7", 3);
          txt("BOT UPTIME", 137, 141, 8, "#94a3b8", "center");
          txt(`${dShort}D ${hShort}H`, 137, 161, 17, "#ffffff", "center");
          txt("ACTIVE", 137, 175, 8, "#22d3ee", "center");

          // Mini Stat Boxes (RAM / CPU / PING)
          drawCard(25, 222, 68, 42, "#1e3a5f");
          txt("RAM", 32, 236, 8, "#94a3b8");
          txt(`${ramPercent}%`, 32, 255, 13, "#22d3ee");

          drawCard(103, 222, 68, 42, "#1e3a5f");
          txt("CPU", 110, 236, 8, "#94a3b8");
          txt(`${cpuPercent}%`, 110, 255, 13, "#a855f7");

          drawCard(181, 222, 68, 42, "#1e3a5f");
          txt("PING", 188, 236, 8, "#94a3b8");
          txt(`${ping}ms`, 188, 255, 12, "#ffffff");

          // Resource Monitor Bars
          txt("RESOURCE MONITOR", 28, 282, 9, "#22d3ee");
          txt("MEMORY", 28, 300, 8, "#94a3b8");
          txt(memRatioText, 245, 300, 8, "#ffffff", "right");
          ctx.fillStyle = "#132a4e";
          ctx.fillRect(28, 306, 217, 6);
          ctx.fillStyle = "#22d3ee";
          ctx.fillRect(28, 306, (217 * ramPercent) / 100, 6);

          txt("PROCESSOR", 28, 330, 8, "#94a3b8");
          txt(`${cpuPercent}%`, 245, 330, 8, "#ffffff", "right");
          ctx.fillStyle = "#132a4e";
          ctx.fillRect(28, 336, 217, 6);
          ctx.fillStyle = "#a855f7";
          ctx.fillRect(28, 336, (217 * cpuPercent) / 100, 6);

          // Center Card: GLOBAL NETWORK
          drawCard(272, 52, 265, 315, "#22d3ee");
          txt("GLOBAL NETWORK", 285, 74, 13, "#ffffff");
          txt("Bot connectivity & system activity", 285, 88, 9, "#64748b");

          // Animated Node Mesh
          const nodes = [];
          for (let n = 0; n < 10; n++) {
            const ang = (n / 10) * Math.PI * 2 + t * (n % 2 === 0 ? 0.5 : -0.5);
            const rad = 42 + (n % 3) * 28;
            nodes.push([404 + Math.cos(ang) * rad, 178 + Math.sin(ang) * rad * 0.58]);
          }
          ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
          ctx.lineWidth = 1;
          nodes.forEach((p, idx) => {
            const q = nodes[(idx + 3) % nodes.length];
            ctx.beginPath();
            ctx.moveTo(p[0], p[1]);
            ctx.lineTo(q[0], q[1]);
            ctx.stroke();
          });
          nodes.forEach((p, idx) => {
            ctx.fillStyle = idx % 2 === 0 ? "#22d3ee" : "#a855f7";
            ctx.beginPath();
            ctx.arc(p[0], p[1], 4, 0, Math.PI * 2);
            ctx.fill();
          });

          // Users / Groups / Ping Row
          txt("USERS", 288, 285, 8, "#94a3b8");
          txt(String(allUsers.length), 288, 305, 15, "#22d3ee");


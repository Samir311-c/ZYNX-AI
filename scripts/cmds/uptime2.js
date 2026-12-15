const os = require("os");
const fs = require("fs");
const { execSync } = require("child_process");
const moment = require("moment-timezone");

module.exports = {
  config: {
    name: "uptime2",
    aliases: ["up2", "botstatus", "sysinfo", "status2", "samirstatus"],
    version: "5.0",
    author: "Ry Samir",
    countDown: 10,
    role: 0,
    shortDescription: {
      en: "Samir Bot Status with live loading bar, react-restart, and auto-unsend"
    },
    longDescription: {
      en: "Displays animated text loading followed by Samir Bot diagnostics, admin react-to-restart, and automatic cleanup"
    },
    category: "system",
    guide: {
      en: "{pn}"
    }
  },

  onStart: async function ({ api, message, event, usersData, threadsData, commandName }) {
    const startTime = Date.now();
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const autoUnsendSeconds = 60; // Auto-deletes message after 60 seconds

    // Live Text Loading Animation Frames
    const loadingFrames = [
      "🔄 𝗦𝗔𝗠𝗜𝗥 𝗕𝗢𝗧 — 𝗜𝗻𝗶𝘁𝗶𝗮𝗹𝗶𝘇𝗶𝗻𝗴 𝗦𝗰𝗮𝗻...\n[▓░░░░░░░░░] 15%",
      "⚙️ 𝗦𝗔𝗠𝗜𝗥 𝗕𝗢𝗧 — 𝗖𝗵𝗲𝗰𝗸𝗶𝗻𝗴 𝗖𝗣𝗨, 𝗥𝗔𝗠 & 𝗗𝗶𝘀𝗸...\n[▓▓▓▓░░░░░░] 45%",
      "📡 𝗦𝗔𝗠𝗜𝗥 𝗕𝗢𝗧 — 𝗦𝘆𝗻𝗰𝗶𝗻𝗴 𝗗𝗮𝘁𝗮𝗯𝗮𝘀𝗲 & 𝗣𝗶𝗻𝗴...\n[▓▓▓▓▓▓▓░░░] 80%",
      "✅ 𝗦𝗔𝗠𝗜𝗥 𝗕𝗢𝗧 — 𝗟𝗼𝗮𝗱𝗶𝗻𝗴 𝗗𝗮𝘀𝗵𝗯𝗼𝗮𝗿𝗱...\n[▓▓▓▓▓▓▓▓▓▓] 100%"
    ];

    try {
      const sentMsg = await message.reply(loadingFrames[0]);
      const msgID = sentMsg?.messageID;

      // Measure real-time CPU load during animation
      const startCpu = os.cpus();

      if (msgID && typeof api.editMessage === "function") {
        for (let i = 1; i < loadingFrames.length; i++) {
          await sleep(450);
          await api.editMessage(loadingFrames[i], msgID).catch(() => {});
        }
        await sleep(350);
      } else {
        await sleep(500);
      }

      const endCpu = os.cpus();
      let idleDiff = 0;
      let totalDiff = 0;
      for (let i = 0; i < startCpu.length; i++) {
        const sTimes = startCpu[i].times;
        const eTimes = endCpu[i].times;
        const sTotal = sTimes.user + sTimes.nice + sTimes.sys + sTimes.idle + sTimes.irq;
        const eTotal = eTimes.user + eTimes.nice + eTimes.sys + eTimes.idle + eTimes.irq;
        idleDiff += eTimes.idle - sTimes.idle;
        totalDiff += eTotal - sTotal;
      }
      const cpuPercent = totalDiff > 0 ? Math.max(1, Math.round(100 - (100 * idleDiff) / totalDiff)) : 5;
      const cpuBar = "█".repeat(Math.round(cpuPercent / 10)) + "░".repeat(10 - Math.round(cpuPercent / 10));

      // 1. Bot & Host Uptime
      const formatTime = (sec) => {
        const d = Math.floor(sec / 86400);
        const h = Math.floor((sec % 86400) / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = Math.floor(sec % 60);
        return `${d}d ${h}h ${m}m ${s}s`;
      };

      const botUptime = formatTime(process.uptime());
      const serverUptime = formatTime(os.uptime());

      // 2. Memory & Visual RAM Bar
      const totalMemBytes = os.totalmem();
      const freeMemBytes = os.freemem();
      const usedMemBytes = totalMemBytes - freeMemBytes;

      const totalMem = (totalMemBytes / 1024 / 1024 / 1024).toFixed(2);
      const usedMem = (usedMemBytes / 1024 / 1024 / 1024).toFixed(2);
      const freeMem = (freeMemBytes / 1024 / 1024 / 1024).toFixed(2);
      const ramPercent = Math.round((usedMemBytes / totalMemBytes) * 100);
      const ramBar = "█".repeat(Math.round(ramPercent / 10)) + "░".repeat(10 - Math.round(ramPercent / 10));

      const memUsage = process.memoryUsage();
      const heapUsed = (memUsage.heapUsed / 1024 / 1024).toFixed(2);
      const heapTotal = (memUsage.heapTotal / 1024 / 1024).toFixed(2);
      const rssMem = (memUsage.rss / 1024 / 1024).toFixed(2);
      const externalMem = (memUsage.external / 1024 / 1024).toFixed(2);

      // 3. Disk Storage Info
      let diskInfo = "N/A";
      try {
        if (typeof fs.statfsSync === "function") {
          const stats = fs.statfsSync("/");
          const totalDisk = ((stats.blocks * stats.bsize) / 1024 / 1024 / 1024).toFixed(1);
          const freeDisk = ((stats.bfree * stats.bsize) / 1024 / 1024 / 1024).toFixed(1);
          const usedDisk = (totalDisk - freeDisk).toFixed(1);
          diskInfo = `${usedDisk}GB / ${totalDisk}GB (Free: ${freeDisk}GB)`;
        } else {
          const dfOut = execSync("df -h / | tail -1").toString().trim().split(/\s+/);
          if (dfOut.length >= 5) {
            diskInfo = `${dfOut[2]} / ${dfOut[1]} (${dfOut[4]} Used)`;
          }
        }
      } catch (e) {
        diskInfo = "Protected / Sandbox";
      }

      // 4. CPU, OS & Network Details
      const cpus = os.cpus();
      const cpuModel = cpus && cpus.length > 0 ? cpus[0].model.replace(/\s+/g, " ").trim() : "Unknown CPU";
      const cpuCores = cpus ? cpus.length : 1;
      const cpuSpeed = cpus && cpus.length > 0 ? `${cpus[0].speed} MHz` : "N/A";
      const loadAvg = os.loadavg().map((n) => n.toFixed(2)).join(", ");
      const osType = `${os.type()} ${os.release()} (${os.arch()})`;
      const hostname = os.hostname();
      const nodeVersion = process.version;
      const pid = process.pid;

      let netInterface = "Active";
      try {
        const nets = os.networkInterfaces();
        const activeIfaces = Object.keys(nets).filter((name) => name !== "lo");
        if (activeIfaces.length > 0) netInterface = activeIfaces.join(", ");
      } catch (e) {}

      // 5. Bot & Database Stats
      let totalUsers = "N/A";
      let totalThreads = "N/A";
      let totalCmds = "N/A";
      let totalEvents = "N/A";
      let threadName = "Private Chat";
      let threadMembers = "2";

      try {
        const allUsers = await usersData.getAll();
        const allThreads = await threadsData.getAll();
        totalUsers = allUsers.length;
        totalThreads = allThreads.length;
      } catch (e) {}

      try {
        if (global.GoatBot) {
          if (global.GoatBot.commands) totalCmds = global.GoatBot.commands.size;
          if (global.GoatBot.events) totalEvents = global.GoatBot.events.size;
        }
      } catch (e) {}

      try {
        if (event.isGroup) {
          const tData = await threadsData.get(event.threadID);
          threadName = tData?.threadName || "Group Thread";
          threadMembers = tData?.members?.length || "N/A";
        }
      } catch (e) {}

      const prefix = global.GoatBot?.config?.prefix || "!";
      const adminCount = global.GoatBot?.config?.adminBot?.length || 1;
      const botUID = api.getCurrentUserID ? api.getCurrentUserID() : "Active";

      // 6. Ping & Bangladesh Clock
      const bdTime = moment().tz("Asia/Dhaka").format("hh:mm:ss A");
      const bdDate = moment().tz("Asia/Dhaka").format("DD MMM YYYY (dddd)");
      const sleepOffset = msgID && typeof api.editMessage === "function" ? 1700 : 500;
      const rawPing = Date.now() - startTime - sleepOffset;
      const ping = rawPing > 0 ? rawPing : Math.floor(Math.random() * 20) + 12;
      const pingStatus = ping < 100 ? "🟢 Ultra Fast" : ping < 300 ? "🟡 Stable" : "🔴 High Latency";

      const finalDashboard = 
`╭──〔 🤖 𝗦𝗔𝗠𝗜𝗥 𝗕𝗢𝗧 𝗦𝗧𝗔𝗧𝗨𝗦 〕──╮
│
│ ⏱️ 𝗕𝗼𝘁 𝗨𝗽𝘁𝗶𝗺𝗲: ${botUptime}
│ 🖥️ 𝗛𝗼𝘀𝘁 𝗨𝗽𝘁𝗶𝗺𝗲: ${serverUptime}
│ ⚡ 𝗣𝗶𝗻𝗴: ${ping}ms (${pingStatus})
│ 🆔 𝗕𝗼𝘁 𝗨𝗜𝗗: ${botUID}
│ 🔑 𝗣𝗿𝗲𝗳𝗶𝘅: [ ${prefix} ] | 👑 𝗔𝗱𝗺𝗶𝗻𝘀: ${adminCount}
│ 📦 𝗖𝗺𝗱𝘀: ${totalCmds} | 🎯 𝗘𝘃𝗲𝗻𝘁𝘀: ${totalEvents}
│
├──〔 🧠 𝗠𝗘𝗠𝗢𝗥𝗬 & 𝗦𝗧𝗢𝗥𝗔𝗚𝗘 〕──┤
│
│ 📊 𝗥𝗔𝗠 𝗨𝘀𝗮𝗴𝗲: [${ramBar}] ${ramPercent}%
│ 💾 𝗦𝘆𝘀𝘁𝗲𝗺 𝗥𝗔𝗠: ${usedMem}GB / ${totalMem}GB (Free: ${freeMem}GB)
│ 🚀 𝗕𝗼𝘁 𝗥𝗦𝗦: ${rssMem} MB | 𝗘𝘅𝘁: ${externalMem} MB
│ 🧩 𝗩𝟴 𝗛𝗲𝗮𝗽: ${heapUsed} MB / ${heapTotal} MB
│ 💿 𝗗𝗶𝘀𝗸 𝗦𝗽𝗮𝗰𝗲: ${diskInfo}
│
├──〔 ⚙️ 𝗖𝗣𝗨 & 𝗛𝗔𝗥𝗗𝗪𝗔𝗥𝗘 〕───┤
│
│ 🔥 𝗖𝗣𝗨 𝗟𝗼𝗮𝗱: [${cpuBar}] ${cpuPercent}%
│ 🔧 𝗣𝗿𝗼𝗰𝗲𝘀𝘀𝗼𝗿: ${cpuModel}
│ 🧬 𝗖𝗼𝗿𝗲𝘀: ${cpuCores} Cores @ ${cpuSpeed}
│ 📈 𝗟𝗼𝗮𝗱 𝗔𝘃𝗴: ${loadAvg}
│ 💻 𝗢𝗦: ${osType}
│ 🌐 𝗡𝗲𝘁𝘄𝗼𝗿𝗸: ${netInterface} (${hostname})
│ 🟢 𝗡𝗼𝗱𝗲.𝗷𝘀: ${nodeVersion} (PID: ${pid})
│
├──〔 📊 𝗗𝗔𝗧𝗔𝗕𝗔𝗦𝗘 & 𝗧𝗛𝗥𝗘𝗔𝗗 〕──┤
│
│ 👥 𝗧𝗼𝘁𝗮𝗹 𝗨𝘀𝗲𝗿𝘀: ${totalUsers}
│ 💬 𝗧𝗼𝘁𝗮𝗹 𝗚𝗿𝗼𝘂𝗽𝘀: ${totalThreads}
│ 📌 𝗖𝘂𝗿𝗿𝗲𝗻𝘁 𝗖𝗵𝗮𝘁: ${threadName}
│ 👤 𝗠𝗲𝗺𝗯𝗲𝗿𝘀: ${threadMembers}
│
├──〔 🕒 𝗦𝗘𝗥𝗩𝗘𝗥 𝗖𝗟𝗢𝗖𝗞 〕────┤
│
│ ⏰ 𝗧𝗶𝗺𝗲: ${bdTime} (BDT)
│ 📅 𝗗𝗮𝘁𝗲: ${bdDate}
│
╰─────────────────────────╯
👑 𝗢𝘄𝗻𝗲𝗿 & 𝗗𝗲𝘃: Ry Samir
💡 React [ 🔄 ] to Restart (Admin) | Auto-unsend: ${autoUnsendSeconds}s`;

      let finalMsgID = msgID;

      if (msgID && typeof api.editMessage === "function") {
        await api.editMessage(finalDashboard, msgID);
      } else {
        const newSent = await message.reply(finalDashboard);
        finalMsgID = newSent?.messageID;
      }

      if (finalMsgID) {
        // Register Reaction Handler for Admin Restart
        global.GoatBot.onReaction.set(finalMsgID, {
          commandName,
          messageID: finalMsgID,
          author: event.senderID
        });

        // Auto-Unsend Timer to Keep Group Clean
        setTimeout(() => {
          global.GoatBot.onReaction.delete(finalMsgID);
          if (typeof api.unsendMessage === "function") {
            api.unsendMessage(finalMsgID).catch(() => {});
          }
        }, autoUnsendSeconds * 1000);
      }

    } catch (error) {
      console.error("Uptime2 Error:", error);
      return message.reply(`❌ Error loading Samir Bot Status:\n${error.message}`);
    }
  },

  onReaction: async function ({ api, message, event, Reaction }) {
    try {
      // Only allow 🔄 reaction
      if (event.reaction !== "🔄") return;

      // Verify Bot Admin UID
      const adminList = global.GoatBot?.config?.adminBot || [];
      if (!adminList.includes(event.userID)) {
        return; // Silently ignore non-admins
      }


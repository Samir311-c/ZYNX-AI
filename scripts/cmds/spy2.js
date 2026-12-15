const fs = require("fs");
const path = require("path");
const axios = require("axios");

module.exports = {
  config: {
    name: "spy2",
    aliases: ["dossier", "userinfo2", "whois2"],
    version: "2.0",
    author: "Ry Samir",
    countDown: 6,
    role: 0,
    shortDescription: {
      en: "Inspect user profile with an animated cyber Spy Dossier GIF"
    },
    longDescription: {
      en: "Fetches Facebook user info, group role, bot economy stats, and renders an animated neon Spy Dossier GIF"
    },
    category: "info",
    guide: {
      en: "{pn} [@mention / reply / UID]"
    }
  },

  onStart: async function ({ api, event, args, message, usersData, threadsData }) {
    const cacheDir = path.join(__dirname, "cache");
    const outGifPath = path.join(cacheDir, `spy2_${Date.now()}.gif`);
    const outPngPath = path.join(cacheDir, `spy2_${Date.now()}.png`);

    try {
      fs.mkdirSync(cacheDir, { recursive: true });

      // 1. Determine Target UID (Reply > Mention > UID argument > Sender)
      let targetID = event.senderID;
      if (event.messageReply?.senderID) {
        targetID = event.messageReply.senderID;
      } else if (Object.keys(event.mentions || {}).length > 0) {
        targetID = Object.keys(event.mentions)[0];
      } else if (args[0] && /^\d+$/.test(args[0])) {
        targetID = args[0];
      }

      const loadingMsg = await message.reply("🕵️‍♂️ 𝗦𝗰𝗮𝗻𝗻𝗶𝗻𝗴 𝘁𝗮𝗿𝗴𝗲𝘁 𝗽𝗿𝗼𝗳𝗶𝗹𝗲 & 𝗿𝗲𝗻𝗱𝗲𝗿𝗶𝗻𝗴 𝗱𝗼𝘀𝘀𝗶𝗲𝗿...");

      // 2. Fetch User Info from Facebook API & Bot Database
      const [fbInfoMap, userData, threadData] = await Promise.all([
        new Promise((resolve) => {
          api.getUserInfo(targetID, (err, ret) => resolve(err ? {} : ret || {}));
        }),
        usersData.get(targetID).catch(() => ({})),
        event.isGroup ? threadsData.get(event.threadID).catch(() => ({})) : Promise.resolve({})
      ]);

      const fbUser = fbInfoMap[targetID] || {};
      const name = fbUser.name || userData?.name || "Unknown Target";
      const vanity = fbUser.vanity && fbUser.vanity.trim() !== "" ? fbUser.vanity : "None";

      // Gender Formatting
      let gender = "Unknown";
      if (fbUser.gender === 2 || fbUser.gender === "MALE" || fbUser.gender === "male") gender = "Male";
      else if (fbUser.gender === 1 || fbUser.gender === "FEMALE" || fbUser.gender === "female") gender = "Female";

      const birthday = fbUser.isBirthday ? "Today! 🎂" : (userData?.birthday || "Unknown");
      const isFriend = fbUser.isFriend ? "Yes" : "No";
      const profileUrl = fbUser.profileUrl || `https://facebook.com{targetID}`;

      // Group Nickname, Role & Message Count
      let nickname = "None";
      let groupRole = "Private Chat";
      let msgCount = userData?.msgCount || 0;

      if (event.isGroup && threadData) {
        const members = threadData.members || [];
        const memberObj = members.find((m) => String(m.userID) === String(targetID));
        if (memberObj) {
          nickname = memberObj.nickname && memberObj.nickname.trim() !== "" ? memberObj.nickname : "None";
          if (typeof memberObj.count === "number") msgCount = memberObj.count;
        }
        const adminIDs = (threadData.adminIDs || []).map((a) => (typeof a === "object" ? String(a.id) : String(a)));
        groupRole = adminIDs.includes(String(targetID)) ? "Group Admin" : "Member";
      }

      // Bot Economy & EXP
      const balance = userData?.money ?? 0;
      const exp = userData?.exp ?? 0;

      // 3. Download Target Avatar
      let avatarImg = null;
      try {
        const { loadImage } = require("canvas");
        const avatarUrl = `https://facebook.com{targetID}/picture?width=512&height=512&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
        const res = await axios.get(avatarUrl, { responseType: "arraybuffer", timeout: 8000 });
        avatarImg = await loadImage(Buffer.from(res.data));
      } catch (e) {
        avatarImg = null;
      }

      // 4. Render Animated Cyber Spy Dossier GIF (with PNG fallback)
      let attachmentPath = null;
      try {
        const { createCanvas } = require("canvas");
        const W = 820;
        const H = 480;
        const canvas = createCanvas(W, H);
        const ctx = canvas.getContext("2d");

        let GIFEncoder = null;
        try {
          GIFEncoder = require("gif-encoder-2");
        } catch {
          try {
            GIFEncoder = require("gifencoder");
          } catch {
            GIFEncoder = null;
          }
        }

        const drawFrame = (t, scanY) => {
          // Dark Cyber Background
          ctx.fillStyle = "#050914";
          ctx.fillRect(0, 0, W, H);

          // Subtle Grid Lines
          ctx.strokeStyle = "rgba(34, 211, 238, 0.06)";
          ctx.lineWidth = 1;
          for (let gx = 0; gx < W; gx += 35) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, H);
            ctx.stroke();
          }
          for (let gy = 0; gy < H; gy += 35) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(W, gy);
            ctx.stroke();
          }

          // Outer Neon Frame
          ctx.save();
          ctx.shadowColor = "#22d3ee";
          ctx.shadowBlur = 12;
          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(14, 14, W - 28, H - 28, 14);
          ctx.stroke();
          ctx.restore();

          // Top Header Banner
          ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
          ctx.fillRect(24, 24, W - 48, 46);
          ctx.fillStyle = "#22d3ee";
          ctx.font = "bold 20px sans-serif";
          ctx.textAlign = "left";
          ctx.fillText("🕵️ PREMIUM SPY DOSSIER", 38, 54);

          ctx.fillStyle = "#a855f7";
          ctx.font = "bold 12px sans-serif";
          ctx.textAlign = "right";
          ctx.fillText("CLASSIFIED // SAMIR INTEL", W - 38, 52);

          // Left Panel: Avatar + Rotating Scanner Rings
          const cx = 155;
          const cy = 215;

          ctx.save();
          ctx.strokeStyle = "#22d3ee";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, 88, t, t + 4.4);
          ctx.stroke();

          ctx.strokeStyle = "#a855f7";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 98, -t * 1.3, -t * 1.3 + 3.5);
          ctx.stroke();
          ctx.restore();

          // Circular Profile Picture
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, 78, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();

          if (avatarImg) {
            ctx.drawImage(avatarImg, cx - 78, cy - 78, 156, 156);
          } else {
            ctx.fillStyle = "#0f172a";
            ctx.fillRect(cx - 78, cy - 78, 156, 156);
            ctx.fillStyle = "#22d3ee";
            ctx.font = "bold 46px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(name.charAt(0).toUpperCase(), cx, cy + 16);
          }

          // Animated Laser Scan Line across Avatar
          ctx.fillStyle = "rgba(34, 211, 238, 0.35)";
          ctx.fillRect(cx - 78, cy - 78 + scanY, 156, 4);
          ctx.restore();

          // Target Name & UID Badge under Avatar
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 16px sans-serif";
          ctx.textAlign = "center";
          const shortName = name.length > 22 ? name.slice(0, 20) + "..." : name;
          ctx.fillText(shortName, cx, 342);

          ctx.fillStyle = "#22d3ee";
          ctx.font = "12px monospace";
          ctx.fillText(`UID: ${targetID}`, cx, 364);

          // Economy Pill Boxes on Bottom-Left
          ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
          ctx.strokeStyle = "#a855f7";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(36, 382, 112, 52, 8);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.roundRect(160, 382, 112, 52, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#94a3b8";
          ctx.font = "bold 10px sans-serif";
          ctx.fillText("BALANCE", 92, 400);
          ctx.fillText("EXP / MSGS", 216, 400);

          ctx.fillStyle = "#22d3ee";
          ctx.font = "bold 14px sans-serif";
          ctx.fillText(`$${balance}`, 92, 422);
          ctx.fillStyle = "#ffffff";
          ctx.fillText(`${exp} | ${msgCount}`, 216, 422);

          // Right Panel: Data Rows
          const rx = 305;
          const rw = W - rx - 28;
          ctx.fillStyle = "rgba(10, 17, 36, 0.85)";
          ctx.strokeStyle = "rgba(34, 211, 238, 0.4)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(rx, 86, rw, 348, 10);
          ctx.fill();
          ctx.stroke();

          const rows = [
            ["👤 NAME", name, "#ffffff"],
            ["🆔 UID", String(targetID), "#22d3ee"],
            ["🔗 USERNAME", vanity, "#cbd5e1"],
            ["⚧️ GENDER", gender, "#a855f7"],
            ["🎂 BIRTHDAY", birthday, "#cbd5e1"],
            ["🤝 BOT FRIEND", isFriend, isFriend === "Yes" ? "#4ade80" : "#f87171"],
            ["🏷️ NICKNAME", nickname, "#cbd5e1"],
            ["🛡️ GROUP ROLE", groupRole, groupRole === "Group Admin" ? "#facc15" : "#22d3ee"],
            ["💰 BALANCE", `$${balance}`, "#4ade80"],
            ["⭐ BOT EXP", `${exp} XP`, "#a855f7"],
            ["💬 MESSAGES", String(msgCount), "#22d3ee"]
          ];

          rows.forEach((row, idx) => {
            const y = 114 + idx * 29;
            ctx.textAlign = "left";
            ctx.fillStyle = "#94a3b8";
            ctx.font = "bold 12px sans-serif";
            ctx.fillText(row[0], rx + 18, y);

            ctx.textAlign = "right";
            ctx.fillStyle = row[2];
            ctx.font = "bold 13px sans-serif";

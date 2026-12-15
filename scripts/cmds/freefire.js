const fs = require("fs");
const path = require("path");
const axios = require("axios");

module.exports = {
  config: {
    name: "freefire",
    aliases: ["ff", "ffinfo", "ffuid"],
    version: "3.0",
    author: "Ry Samir",
    countDown: 6,
    role: 0,
    shortDescription: {
      en: "Check Free Fire UID profile with Season 1 Hip Hop Bundle card"
    },
    longDescription: {
      en: "Fetches live Free Fire player stats by UID and renders a custom Season 1 Hip Hop Bundle profile banner"
    },
    category: "game",
    guide: {
      en: "{pn} <UID> [region]\nExample: {pn} 123456789 bd"
    }
  },

  onStart: async function ({ api, event, args, message }) {
    const cacheDir = path.join(__dirname, "cache");
    const outPath = path.join(cacheDir, `ff_hiphop_${Date.now()}.png`);

    const uid = args[0];
    const region = (args[1] || "bd").toLowerCase();

    if (!uid || !/^\d{6,13}$/.test(uid)) {
      return message.reply(
        "❌ দয়া করে সঠিক **Free Fire UID** দিন!\n" +
        "📌 উদাহরণ: `freefire 123456789` অথবা `freefire 123456789 bd`"
      );
    }

    const loadingMsg = await message.reply(`🔥 𝗙𝗲𝘁𝗰𝗵𝗶𝗻𝗴 𝗨𝗜𝗗 ${uid} & 𝗲𝗾𝘂𝗶𝗽𝗽𝗶𝗻𝗴 𝗦𝗲𝗮𝘀𝗼𝗻 𝟭 𝗛𝗶𝗽 𝗛𝗼𝗽 𝗕𝘂𝗻𝗱𝗹𝗲...`);

    try {
      fs.mkdirSync(cacheDir, { recursive: true });

      // 1. Fetch Live Free Fire Player Info (Multi-endpoint fallback)
      let player = null;
      const endpoints = [
        `https://onrender.com{region}&uid=${uid}`,
        `https://vercel.app{uid}&region=${region}`,
        `https://freefireinfo.site{region}/${uid}?key=astute`
      ];

      for (const url of endpoints) {
        try {
          const res = await axios.get(url, { timeout: 8000 });
          const d = res.data?.basicInfo || res.data?.AccountInfo || res.data?.data || res.data;
          if (d && (d.nickname || d.AccountName || d.name)) {
            player = {
              name: d.nickname || d.AccountName || d.name || "Unknown Player",
              uid: String(d.accountId || d.uid || uid),
              level: d.level || d.AccountLevel || "N/A",
              exp: d.exp || d.AccountEXP || "N/A",
              likes: d.liked || d.AccountLikes || 0,
              region: (d.region || d.AccountRegion || region).toUpperCase(),
              brRank: d.rank || d.BrRank || "Heroic",
              brPoints: d.rankingPoints || d.BrRankPoint || 0,
              csRank: d.csRank || d.CsRank || "Master",
              csPoints: d.csRankingPoints || d.CsRankPoint || 0,
              guild: res.data?.clanBasicInfo?.clanName || res.data?.GuildInfo?.GuildName || "No Guild",
              bio: res.data?.socialInfo?.signature || d.signature || "Season 1 OG Legend"
            };
            break;
          }
        } catch (e) {
          // Try next endpoint
        }
      }

      if (!player) {
        if (loadingMsg?.messageID && typeof api.unsendMessage === "function") {
          api.unsendMessage(loadingMsg.messageID).catch(() => {});
        }
        return message.reply(
          `⚠️ **UID: ${uid}** (${region.toUpperCase()}) এর তথ্য পাওয়া যায়নি।\n` +
          `সঠিক UID এবং সার্ভার (যেমন: \`bd\`, \`ind\`, \`sg\`) দিয়ে আবার চেষ্টা করুন।`
        );
      }

      // 2. Render Season 1 Hip Hop Bundle Profile Card (Canvas)
      let hasCard = false;
      try {
        const { createCanvas } = require("canvas");
        const W = 860;
        const H = 480;
        const canvas = createCanvas(W, H);
        const ctx = canvas.getContext("2d");

        // Dark Purple-Gold Hip Hop Background
        const bgGrad = ctx.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, "#120724");
        bgGrad.addColorStop(0.5, "#1f0c3d");
        bgGrad.addColorStop(1, "#090d1c");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Diagonal Streetwear Stripes
        ctx.fillStyle = "rgba(250, 204, 21, 0.05)";
        for (let sx = -200; sx < W + 200; sx += 70) {
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx + 30, 0);
          ctx.lineTo(sx - 150, H);
          ctx.lineTo(sx - 180, H);
          ctx.closePath();
          ctx.fill();
        }

        // Outer Gold & Neon Border
        ctx.save();
        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 14;
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(14, 14, W - 28, H - 28, 16);
        ctx.stroke();
        ctx.restore();

        // Top Season 1 OG Banner
        ctx.fillStyle = "rgba(250, 204, 21, 0.14)";
        ctx.fillRect(26, 26, W - 52, 48);

        ctx.fillStyle = "#facc15";
        ctx.font = "bold 21px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("👑 FREE FIRE • SEASON 1 HIP HOP BUNDLE", 42, 57);

        ctx.fillStyle = "#c084fc";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(`SERVER: ${player.region} // OG ARCHIVE`, W - 42, 55);

        // Left Showcase Box: Season 1 Hip Hop Character Artwork
        const lx = 30;
        const ly = 90;
        const lw = 275;
        const lh = 355;

        ctx.fillStyle = "rgba(10, 6, 24, 0.85)";
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(lx, ly, lw, lh, 14);
        ctx.fill();
        ctx.stroke();

        // Glowing Aura behind Character
        const cx = lx + lw / 2;
        const cy = ly + 170;
        const aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, 120);
        aura.addColorStop(0, "rgba(250, 204, 21, 0.45)");
        aura.addColorStop(0.6, "rgba(168, 85, 247, 0.25)");
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy, 120, 0, Math.PI * 2);
        ctx.fill();

        // Stylized Season 1 Hip Hop Bundle Illustration
        // Purple/Pink Oversized Hoodie Torso
        ctx.fillStyle = "#7e22ce";
        ctx.beginPath();
        ctx.moveTo(cx - 68, cy + 105);
        ctx.lineTo(cx - 52, cy + 12);
        ctx.lineTo(cx + 52, cy + 12);
        ctx.lineTo(cx + 68, cy + 105);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Gold Hip Hop Chain & S1 Medallion
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy + 16);
        ctx.quadraticCurveTo(cx, cy + 68, cx + 24, cy + 16);
        ctx.stroke();

        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(cx, cy + 54, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#120724";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("S1", cx, cy + 58);

        // Head & Dark Sunglasses
        ctx.fillStyle = "#f1c27d";
        ctx.beginPath();
        ctx.arc(cx, cy - 26, 28, 0, Math.PI * 2);
        ctx.fill();

        // Hip Hop Shades
        ctx.fillStyle = "#090d1c";
        ctx.fillRect(cx - 22, cy - 32, 19, 10);
        ctx.fillRect(cx + 3, cy - 32, 19, 10);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 22, cy - 32, 19, 10);
        ctx.strokeRect(cx + 3, cy - 32, 19, 10);

        // Season 1 Purple/Gold Snapback Cap
        ctx.fillStyle = "#6b21a8";
        ctx.beginPath();
        ctx.arc(cx, cy - 36, 30, Math.PI, 0);
        ctx.fill();
        // Flat Cap Brim
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.roundRect(cx - 32, cy - 42, 74, 9, 4);
        ctx.fill();

        // Bundle Tag Badge
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.roundRect(lx + 24, ly + 292, lw - 48, 42, 8);
        ctx.fill();

        ctx.fillStyle = "#120724";
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("★ THE STREETS (S1 HIP HOP) ★", cx, ly + 318);

        // Right Panel: Player Profile & Rank Stats
        const rx = 325;
        const rw = W - rx - 30;

        ctx.fillStyle = "rgba(10, 15, 32, 0.88)";
        ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(rx, ly, rw, lh, 14);
        ctx.fill();
        ctx.stroke();

        // Player Name & UID Header
        ctx.textAlign = "left";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 24px sans-serif";
        const displayName = player.name.length > 20 ? player.name.slice(0, 18) + "..." : player.name;
        ctx.fillText(displayName, rx + 22, ly + 40);

        ctx.fillStyle = "#facc15";
        ctx.font = "bold 14px monospace";
        ctx.fillText(`UID: ${player.uid}  •  LVL: ${player.level}`, rx + 22, ly + 64);

        // Divider Line
        ctx.strokeStyle = "rgba(250, 204, 21, 0.25)";
        ctx.beginPath();
        ctx.moveTo(rx + 20, ly + 78);
        ctx.lineTo(rx + rw - 20, ly + 78);
        ctx.stroke();

        // Stats Grid
        const stats = [
          ["🔥 BUNDLE", "Season 1 Hip Hop (OG)", "#facc15"],
          ["❤️ LIKES", String(player.likes), "#f43f5e"],
          ["⚡ EXP", String(player.exp), "#38bdf8"],
          ["🏆 BR RANK", `${player.brRank} (${player.brPoints} pts)`, "#facc15"],
          ["⚔️ CS RANK", `${player.csRank} (${player.csPoints} pts)`, "#c084fc"],
          ["🛡️ GUILD", player.guild, "#4ade80"],
          ["📝 BIO", player.bio, "#cbd5e1"]
        ];

        stats.forEach((item, idx) => {
          const sy = ly + 112 + idx * 33;
          ctx.textAlign = "left";
          ctx.fillStyle = "#94a3b8";
          ctx.font = "bold 13px sans-serif";
          ctx.fillText(item[0], rx + 22, sy);

          ctx.textAlign = "right";
          ctx.fillStyle = item[2];
          ctx.font = "bold 14px sans-serif";

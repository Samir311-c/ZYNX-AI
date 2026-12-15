const fs = require("fs");
const path = require("path");

module.exports = {
  config: {
    name: "pubg",
    aliases: ["bgmi", "erangel", "chickendinner"],
    version: "2.0",
    author: "Ry Samir",
    countDown: 6,
    role: 0,
    shortDescription: {
      en: "Play PUBG Mobile Erangel drop mini-game and win Chicken Dinner"
    },
    longDescription: {
      en: "Bet virtual money, choose a PUBG drop zone (Pochinki, Georgopol, or School), fight squads, and win Winner Winner Chicken Dinner!"
    },
    category: "game",
    guide: {
      en: "{pn} <bet amount>\nExample: {pn} 500"
    }
  },

  onStart: async function ({ api, event, args, message, usersData }) {
    const { senderID } = event;
    const bet = parseInt(args[0], 10);

    if (isNaN(bet) || bet < 50) {
      return message.reply(
        "❌ দয়া করে সঠিক বেট এমাউন্ট দিন (সর্বনিম্ন: **$50**)।\n" +
        "📌 উদাহরণ: `pubg 500`"
      );
    }

    const userData = await usersData.get(senderID);
    const currentMoney = userData?.money || 0;

    if (currentMoney < bet) {
      return message.reply(`💸 আপনার পর্যাপ্ত ব্যালেন্স নেই! বর্তমান ব্যালেন্স: **$${currentMoney}**`);
    }

    const promptMsg =
      `🪂 𝗣𝗨𝗕𝗚 𝗠𝗢𝗕𝗜𝗟𝗘 • 𝗘𝗥𝗔𝗡𝗚𝗘𝗟 𝗗𝗥𝗢𝗣\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n` +
      `💰 Bet Amount: **$${bet}**\n` +
      `✈️ প্লেন থেকে কোথায় ল্যান্ড করবেন? নিচের যেকোনো একটি নাম্বার রিপ্লাই দিন:\n\n` +
      `1️⃣ **Pochinki** (High Risk • **3.0x** Payout • Hot Drop)\n` +
      `2️⃣ **Georgopol** (Medium Risk • **2.0x** Payout • Containers)\n` +
      `3️⃣ **Rozhok / School** (Low Risk • **1.5x** Payout • Safe Loot)\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n` +
      `👉 এই মেসেজে **1**, **2**, অথবা **3** লিখে রিপ্লাই দিন!`;

    const sent = await message.reply(promptMsg);

    if (sent?.messageID) {
      global.GoatBot.onReply.set(sent.messageID, {
        commandName: this.config.name,
        messageID: sent.messageID,
        author: senderID,
        bet
      });
    }
  },

  onReply: async function ({ api, event, message, Reply, usersData }) {
    const { senderID, body } = event;
    const { author, messageID, bet } = Reply;

    if (senderID !== author) return;

    const choice = (body || "").trim();
    const zones = {
      "1": { name: "Pochinki", winRate: 0.36, mult: 3.0, weapon: "M416 + AWM (8x)", tier: "HIGH RISK HOT DROP" },
      "2": { name: "Georgopol", winRate: 0.52, mult: 2.0, weapon: "AKM + Kar98k (6x)", tier: "MEDIUM RISK" },
      "3": { name: "School", winRate: 0.68, mult: 1.5, weapon: "UMP45 + Mini14 (4x)", tier: "SAFE LOOT ZONE" }
    };

    if (!zones[choice]) {
      return message.reply("⚠️ শুধুমাত্র **1**, **2**, অথবা **3** লিখে রিপ্লাই দিন!");
    }

    global.GoatBot.onReply.delete(messageID);

    const userData = await usersData.get(senderID);
    const currentMoney = userData?.money || 0;
    if (currentMoney < bet) {
      return message.reply(`💸 আপনার ব্যালেন্স কমে গেছে! বর্তমান ব্যালেন্স: **$${currentMoney}**`);
    }

    const zone = zones[choice];
    const isWin = Math.random() < zone.winRate;
    const kills = isWin ? Math.floor(Math.random() * 11) + 6 : Math.floor(Math.random() * 4);
    const rank = isWin ? "#1 / 100" : `#${Math.floor(Math.random() * 45) + 12} / 100`;
    const payout = isWin ? Math.floor(bet * zone.mult) : 0;
    const newMoney = isWin ? currentMoney - bet + payout : currentMoney - bet;
    const expGain = isWin ? 25 : 5;

    await usersData.set(senderID, {
      money: newMoney,
      exp: (userData?.exp || 0) + expGain,
      data: userData?.data
    });

    const playerName = userData?.name || "Survivor";
    const cacheDir = path.join(__dirname, "cache");
    const outPath = path.join(cacheDir, `pubg_${senderID}_${Date.now()}.png`);

    // Render PUBG Match Summary Card
    let hasCard = false;
    try {
      fs.mkdirSync(cacheDir, { recursive: true });
      const { createCanvas } = require("canvas");
      const W = 800;
      const H = 420;
      const canvas = createCanvas(W, H);
      const ctx = canvas.getContext("2d");

      // Dark Tactical Battleground Background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#141109");
      bg.addColorStop(0.5, "#241c0d");
      bg.addColorStop(1, "#0b0f17");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Tactical Grid Lines
      ctx.strokeStyle = "rgba(245, 158, 11, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Outer PUBG Amber Border
      const accent = isWin ? "#f59e0b" : "#ef4444";
      ctx.save();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(14, 14, W - 28, H - 28, 14);
      ctx.stroke();
      ctx.restore();

      // Top Header Banner
      ctx.fillStyle = isWin ? "rgba(245, 158, 11, 0.16)" : "rgba(239, 68, 68, 0.16)";
      ctx.fillRect(26, 26, W - 52, 54);

      ctx.fillStyle = accent;
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(
        isWin ? "🏆 WINNER WINNER CHICKEN DINNER!" : "💀 BETTER LUCK NEXT TIME!",
        42,
        61
      );

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 14px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`RANK ${rank}`, W - 42, 60);

      // Player Info Bar
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(`🪖 PLAYER: ${playerName}`, 42, 120);

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(`📍 DROP ZONE: ${zone.name.toUpperCase()} (${zone.tier})`, 42, 146);

      // 4 Stat Cards
      const boxes = [
        ["ELIMINATIONS", `${kills} KILLS`, "#38bdf8"],
        ["LOADOUT", zone.weapon, "#f59e0b"],
        ["MULTIPLIER", isWin ? `${zone.mult}x` : "0.0x", "#a855f7"],
        ["NET RESULT", isWin ? `+$${payout - bet}` : `-$${bet}`, isWin ? "#4ade80" : "#ef4444"]
      ];

      boxes.forEach((b, idx) => {
        const bx = 42 + (idx % 2) * 365;
        const by = 172 + Math.floor(idx / 2) * 92;
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, 350, 76, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(b[0], bx + 18, by + 26);

        ctx.fillStyle = b[2];
        ctx.font = "bold 20px sans-serif";
        ctx.fillText(b[1], bx + 18, by + 56);
      });

      // Footer
      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`NEW BALANCE: $${newMoney}  •  +${expGain} EXP`, 42, H - 30);

      ctx.fillStyle = "#f59e0b";
      ctx.textAlign = "right";
      ctx.fillText("POWERED BY RY SAMIR", W - 42, H - 30);

      fs.writeFileSync(outPath, canvas.toBuffer("image/png"));
      hasCard = fs.existsSync(outPath);
    } catch (e) {
      hasCard = false;
    }

    const resultText = isWin
      ? `🏆 𝗪𝗜𝗡𝗡𝗘𝗥 𝗪𝗜𝗡𝗡𝗘𝗥 𝗖𝗛𝗜𝗖𝗞𝗘𝗡 𝗗𝗜𝗡𝗡𝗘𝗥!\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `📍 Drop Zone : **${zone.name}**\n` +
        `🔫 Loadout   : **${zone.weapon}**\n` +
        `🎯 Kills     : **${kills} Eliminations** (${rank})\n` +
        `💰 Payout    : **+$${payout}** (Profit: **+$${payout - bet}**)\n` +
        `🏦 Balance   : **$${newMoney}**\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `👑 Powered by Ry Samir`
      : `💀 𝗘𝗟𝗜𝗠𝗜𝗡𝗔𝗧𝗘𝗗 𝗜𝗡 ${zone.name.toUpperCase()}!\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `📍 Drop Zone : **${zone.name}**\n` +
        `🎯 Kills     : **${kills}** (${rank})\n` +
        `💸 Lost Bet  : **-$${bet}**\n` +
        `🏦 Balance   : **$${newMoney}**\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `👑 Powered by Ry Samir`;

    if (hasCard) {
      return message.reply(
        {
          body: resultText,
          attachment: fs.createReadStream(outPath)
        },
        () => fs.unlink(outPath, () => {})
      );
    }

    return message.reply(resultText);
  }
};

const fs = require("fs");
const path = require("path");

module.exports = {
  config: {
    name: "1xbet",
    aliases: ["aviator", "crash", "jet"],
    version: "2.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      en: "Play the 1xBet Aviator Plane Crash game with animated GIF"
    },
    longDescription: {
      en: "Bet virtual money, watch the animated plane climb, and reply 'cashout' before it crashes!"
    },
    category: "game",
    guide: {
      en: "{pn} <bet amount>\nExample: {pn} 500"
    }
  },

  onStart: async function ({ api, event, args, message, usersData }) {
    const { senderID } = event;
    const cacheDir = path.join(__dirname, "cache");
    const gifPath = path.join(cacheDir, `1xbet_${senderID}_${Date.now()}.gif`);

    global.GoatBot.oneXBetGames = global.GoatBot.oneXBetGames || {};
    if (global.GoatBot.oneXBetGames[senderID]) {
      return message.reply("⚠️ You already have an active flight! Reply **cashout** to your current game first.");
    }

    const bet = parseInt(args[0], 10);
    if (isNaN(bet) || bet < 50) {
      return message.reply("❌ Enter a valid bet amount (minimum: **$50**).\nExample: `1xbet 500`");
    }

    const userData = await usersData.get(senderID);
    const currentMoney = userData?.money || 0;
    if (currentMoney < bet) {
      return message.reply(`💸 Insufficient balance! Your current balance: **$${currentMoney}**`);
    }

    // Deduct initial bet
    await usersData.set(senderID, {
      money: currentMoney - bet,
      data: userData.data
    });

    // Generate realistic crash multiplier (~5% instant crash at 1.00x, max 35.00x)
    const r = Math.random();
    let crashPoint;
    if (r < 0.05) {
      crashPoint = 1.00;
    } else {
      crashPoint = Math.min(35.00, Math.max(1.15, parseFloat((0.96 / (1 - r)).toFixed(2))));
    }

    // Render Animated Flight Radar GIF
    let hasGif = false;
    try {
      fs.mkdirSync(cacheDir, { recursive: true });
      const { createCanvas } = require("canvas");
      let GIFEncoder;
      try {
        GIFEncoder = require("gif-encoder-2");
      } catch {
        GIFEncoder = require("gifencoder");
      }

      const W = 720;
      const H = 380;
      const FRAMES = 14;
      const canvas = createCanvas(W, H);
      const ctx = canvas.getContext("2d");
      const encoder = new GIFEncoder(W, H);
      const stream = fs.createWriteStream(gifPath);
      const done = new Promise((res) => stream.on("finish", res));

      encoder.createReadStream().pipe(stream);
      encoder.start();
      encoder.setRepeat(0);
      encoder.setDelay(95);
      encoder.setQuality(20);

      for (let f = 0; f < FRAMES; f++) {
        const progress = (f + 1) / FRAMES;
        const previewMult = (1 + progress * 2.4).toFixed(2);

        // Dark 1xBet Navy Background
        ctx.fillStyle = "#061124";
        ctx.fillRect(0, 0, W, H);

        // Radar Grid
        ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
        ctx.lineWidth = 1;
        for (let gx = 40; gx < W; gx += 45) {
          ctx.beginPath();
          ctx.moveTo(gx, 55);
          ctx.lineTo(gx, H - 45);
          ctx.stroke();
        }
        for (let gy = 55; gy < H - 30; gy += 45) {
          ctx.beginPath();
          ctx.moveTo(40, gy);
          ctx.lineTo(W - 30, gy);
          ctx.stroke();
        }

        // Outer Neon Border
        ctx.strokeStyle = "#0ea5e9";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(12, 12, W - 24, H - 24, 12);
        ctx.stroke();

        // Top Header
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 22px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText("1XBET // AVIATOR CRASH", 30, 44);

        ctx.fillStyle = "#facc15";
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(`BET: $${bet}`, W - 30, 44);

        // Flight Curve Coordinates
        const startX = 65;
        const startY = H - 65;
        const endX = startX + progress * (W - 160);
        const endY = startY - Math.pow(progress, 1.35) * (H - 150);

        // Glowing Area Under Curve
        const grad = ctx.createLinearGradient(0, endY, 0, startY);
        grad.addColorStop(0, "rgba(239, 68, 68, 0.42)");
        grad.addColorStop(1, "rgba(239, 68, 68, 0.02)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(startX + (endX - startX) * 0.55, startY, endX, endY);
        ctx.lineTo(endX, startY);
        ctx.closePath();
        ctx.fill();

        // Flight Trajectory Line
        ctx.save();
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(startX + (endX - startX) * 0.55, startY, endX, endY);
        ctx.stroke();
        ctx.restore();

        // Stylized Red/White Jet Icon at Tip
        ctx.save();
        ctx.translate(endX, endY);
        ctx.rotate(-0.35 * progress);
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(-14, -10);
        ctx.lineTo(-8, 0);
        ctx.lineTo(-14, 10);
        ctx.closePath();
        ctx.fill();

        // Engine Exhaust Glow
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(-14, 0, 4 + (f % 3), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Center Live Multiplier Readout
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 54px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${previewMult}x`, W / 2, H / 2 + 10);

        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText("REPLY 'CASHOUT' TO COLLECT WINNINGS", W / 2, H - 26);

        encoder.addFrame(ctx);
      }

      encoder.finish();
      await done;
      hasGif = fs.existsSync(gifPath);
    } catch (e) {
      hasGif = false;
    }

    const gameState = {
      senderID,
      bet,
      multiplier: 1.00,
      crashPoint,
      cashedOut: false,
      crashed: false,
      messageID: null,
      timer: null
    };

    global.GoatBot.oneXBetGames[senderID] = gameState;

    const buildText = (mult, status) => {
      const bars = Math.min(10, Math.floor((mult - 1) * 3));
      const trail = "━".repeat(bars);
      const payout = Math.floor(bet * mult);

      if (status === "CRASHED") {
        return (
          `💥 𝟭𝗫𝗕𝗘𝗧 • 𝗙𝗟𝗘𝗪 𝗔𝗪𝗔𝗬!\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `📉 Crashed At : **${crashPoint.toFixed(2)}x**\n` +
          `💸 Lost Bet   : **$${bet}**\n` +
          `☁️ ${trail}💥\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `👑 Powered by Ry Samir`
        );
      }

      if (status === "WIN") {
        return (
          `🎉 𝟭𝗫𝗕𝗘𝗧 • 𝗖𝗔𝗦𝗛𝗘𝗗 𝗢𝗨𝗧!\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `📈 Multiplier : **${mult.toFixed(2)}x**\n` +
          `💰 Payout     : **+$${payout}** (Profit: **+$${payout - bet}**)\n` +
          `☁️ ${trail}🏆\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `👑 Powered by Ry Samir`
        );
      }

      return (
        `🛫 𝟭𝗫𝗕𝗘𝗧 • 𝗔𝗩𝗜𝗔𝗧𝗢𝗥 𝗟𝗜𝗩𝗘\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `📈 Multiplier : **${mult.toFixed(2)}x**\n` +
        `💵 Your Bet   : **$${bet}**\n` +
        `☁️ ${trail}✈️\n` +
        `━━━━━━━━━━━━━━━━━━━━━━\n` +
        `👉 Reply **"cashout"** now to collect **$${payout}**!`
      );
    };

    // Send GIF + Initial Flight Message
    const payload = hasGif
      ? { body: buildText(1.00, "FLYING"), attachment: fs.createReadStream(gifPath) }
      : buildText(1.00, "FLYING");

    const sentMsg = await message.reply(payload, () => {
      fs.unlink(gifPath, () => {});
    });

    gameState.messageID = sentMsg?.messageID;

    if (gameState.messageID) {
      global.GoatBot.onReply.set(gameState.messageID, {
        commandName: this.config.name,
        messageID: gameState.messageID,
        author: senderID,
        gameState
      });
    }

    // Live Multiplier Climb Loop
    gameState.timer = setInterval(async () => {
      if (gameState.cashedOut || gameState.crashed) {
        clearInterval(gameState.timer);
        return;
      }

      const step = gameState.multiplier < 2 ? 0.25 : gameState.multiplier < 5 ? 0.55 : 1.15;
      gameState.multiplier = parseFloat((gameState.multiplier + step).toFixed(2));

      if (gameState.multiplier >= gameState.crashPoint) {
        gameState.crashed = true;
        clearInterval(gameState.timer);
        delete global.GoatBot.oneXBetGames[senderID];
        if (gameState.messageID) global.GoatBot.onReply.delete(gameState.messageID);

        const crashMsg = buildText(gameState.crashPoint, "CRASHED");
        if (gameState.messageID && typeof api.editMessage === "function") {
          api.editMessage(crashMsg, gameState.messageID).catch(() => message.reply(crashMsg));
        } else {
          message.reply(crashMsg);
        }
      } else if (gameState.messageID && typeof api.editMessage === "function") {
        api.editMessage(buildText(gameState.multiplier, "FLYING"), gameState.messageID).catch(() => {});
      }
    }, 1800);
  },

  onReply: async function ({ api, event, message, Reply, usersData }) {
    const { senderID, body } = event;
    const { author, gameState, messageID } = Reply;

    if (senderID !== author || !gameState || gameState.crashed || gameState.cashedOut) return;

    const input = (body || "").trim().toLowerCase();
    if (!["cashout", "out", "stop", "collect"].includes(input)) return;

    gameState.cashedOut = true;
    clearInterval(gameState.timer);
    delete global.GoatBot.oneXBetGames[senderID];
    global.GoatBot.onReply.delete(messageID);

    const winnings = Math.floor(gameState.bet * gameState.multiplier);

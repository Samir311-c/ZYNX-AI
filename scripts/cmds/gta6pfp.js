const { createCanvas, loadImage } = require("canvas");
const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "gta6pfp",
    aliases: ["gta6avatar", "vicecitypfp", "gta6maker", "wasted"],
    version: "2.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Generate custom GTA 6 Vice City, Wasted, or Mission Passed Profile Pictures"
    },
    category: "image",
    guide: {
      en: "{pn} [@mention] - Standard GTA 6 Vice City HUD PFP\n"
        + "{pn} wasted [@mention] - GTA Wasted Overlay PFP\n"
        + "{pn} passed [@mention] - GTA Mission Passed (+Respect) PFP"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const firstArg = args[0] ? args[0].toLowerCase() : "";

    let mode = "normal";
    if (["wasted", "dead"].includes(firstArg)) {
      mode = "wasted";
    } else if (["passed", "mission", "respect"].includes(firstArg)) {
      mode = "passed";
    }

    const targetID = Object.keys(mentions)[0] || senderID;
    const waitMsg = await message.reply(`🌴 GTA VI (${mode.toUpperCase()}) প্রোফাইল পিকচার তৈরি হচ্ছে, একটু অপেক্ষা করো...`);

    try {
      const targetData = await usersData.get(targetID);
      const userName = (targetData.name || "VICE CITY PLAYER").toUpperCase();
      const userMoney = (targetData.money || 5000).toLocaleString();

      // Fetch Facebook Profile Picture
      const avatarUrl = `https://facebook.com{targetID}/picture?width=512&height=512&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;
      const avatarRes = await axios.get(avatarUrl, { responseType: "arraybuffer" });
      const avatarImg = await loadImage(Buffer.from(avatarRes.data));

      const width = 800;
      const height = 800;
      const canvas = createCanvas(width, height);
      const ctx = canvas.getContext("2d");

      // 1. Draw Base Avatar
      ctx.drawImage(avatarImg, 0, 0, width, height);

      // Apply Grayscale Effect if mode is WASTED
      if (mode === "wasted") {
        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
          data[i] = avg * 0.85;
          data[i + 1] = avg * 0.85;
          data[i + 2] = avg * 0.85;
        }
        ctx.putImageData(imgData, 0, 0);
      } else {
        // Vice City Sunset / Neon Tint for Normal & Passed modes
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, "rgba(255, 20, 147, 0.28)");
        gradient.addColorStop(0.5, "rgba(138, 43, 226, 0.18)");
        gradient.addColorStop(1, "rgba(0, 255, 255, 0.30)");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      }

      // Vignette
      const vignette = ctx.createRadialGradient(width / 2, height / 2, 220, width / 2, height / 2, 560);
      vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignette.addColorStop(1, "rgba(10, 5, 25, 0.72)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      // Neon Frame Border
      ctx.lineWidth = 14;
      const borderGrad = ctx.createLinearGradient(0, 0, width, height);
      if (mode === "wasted") {
        borderGrad.addColorStop(0, "#ff0000");
        borderGrad.addColorStop(1, "#550000");
      } else {
        borderGrad.addColorStop(0, "#ff2a85");
        borderGrad.addColorStop(0.5, "#ffae00");
        borderGrad.addColorStop(1, "#00f0ff");
      }
      ctx.strokeStyle = borderGrad;
      ctx.strokeRect(7, 7, width - 14, height - 14);

      // 2. TOP-RIGHT GTA HUD
      ctx.font = "bold 34px Sans";
      ctx.textAlign = "right";
      ctx.fillStyle = mode === "wasted" ? "#ff3333" : "#ffcc00";
      ctx.shadowColor = "#000000";
      ctx.shadowBlur = 10;
      ctx.fillText("★ ★ ★ ★ ★", width - 35, 65);

      ctx.font = "bold 36px Sans";
      ctx.fillStyle = "#39ff14";
      ctx.fillText(`$${userMoney}`, width - 35, 112);

      // Health & Armor Bars
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
      ctx.fillRect(width - 235, 128, 200, 14);
      ctx.fillStyle = mode === "wasted" ? "#ff0000" : "#00ff66";
      ctx.fillRect(width - 233, 130, mode === "wasted" ? 15 : 196, 10);

      ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
      ctx.fillRect(width - 235, 148, 200, 14);
      ctx.fillStyle = "#00e5ff";
      ctx.fillRect(width - 233, 150, mode === "wasted" ? 0 : 175, 10);

      // 3. CENTER BANNER FOR WASTED OR MISSION PASSED
      if (mode === "wasted") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
        ctx.fillRect(0, height / 2 - 75, width, 150);

        ctx.textAlign = "center";
        ctx.font = "bold 88px Sans";
        ctx.fillStyle = "#e60000";
        ctx.shadowColor = "#000000";
        ctx.shadowBlur = 15;
        ctx.fillText("WASTED", width / 2, height / 2 + 28);
      } else if (mode === "passed") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
        ctx.fillRect(0, height / 2 - 85, width, 170);

        ctx.textAlign = "center";
        ctx.font = "bold 54px Sans";
        ctx.fillStyle = "#ffcc00";
        ctx.shadowColor = "#000000";
        ctx.shadowBlur = 12;
        ctx.fillText("MISSION PASSED!", width / 2, height / 2 - 5);

        ctx.font = "bold 36px Sans";
        ctx.fillStyle = "#ffffff";
        ctx.fillText("RESPECT +", width / 2, height / 2 + 48);
      }

      // 4. BOTTOM-LEFT MINI-MAP RADAR
      const mapX = 110;
      const mapY = height - 110;
      const mapR = 72;

      ctx.save();
      ctx.beginPath();
      ctx.arc(mapX, mapY, mapR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = "#16213e";
      ctx.fillRect(mapX - mapR, mapY - mapR, mapR * 2, mapR * 2);

      ctx.strokeStyle = "#4a69bd";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(mapX - 80, mapY - 20);
      ctx.lineTo(mapX + 80, mapY + 30);
      ctx.moveTo(mapX - 15, mapY - 80);
      ctx.lineTo(mapX + 25, mapY + 80);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(mapX, mapY - 12);
      ctx.lineTo(mapX + 10, mapY + 10);
      ctx.lineTo(mapX, mapY + 5);
      ctx.lineTo(mapX - 10, mapY + 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(mapX, mapY, mapR, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = mode === "wasted" ? "#ff3333" : "#00f0ff";
      ctx.stroke();

      // 5. BOTTOM-RIGHT GTA VI LOGO & NAME
      ctx.textAlign = "right";
      ctx.shadowColor = "#ff007f";
      ctx.shadowBlur = 18;
      ctx.font = "italic bold 68px Sans";
      ctx.fillStyle = "#ffffff";
      ctx.fillText("VI", width - 38, height - 95);

      ctx.shadowColor = "#00f0ff";
      ctx.shadowBlur = 12;
      ctx.font = "bold 24px Sans";
      ctx.fillStyle = "#ff77ff";
      ctx.fillText("VICE CITY", width - 38, height - 62);

      ctx.shadowColor = "#000000";
      ctx.shadowBlur = 8;
      ctx.font = "bold 26px Sans";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(userName.slice(0, 18), width - 38, height - 30);

      // Save & Send
      const cacheDir = path.join(__dirname, "cache");
      await fs.ensureDir(cacheDir);
      const filePath = path.join(cacheDir, `gta6pfp_${targetID}_${Date.now()}.png`);
      await fs.writeFile(filePath, canvas.toBuffer("image/png"));

      if (waitMsg && waitMsg.messageID) {
        message.unsend(waitMsg.messageID);
      }

      await message.reply(
        {
          body: `🌴 𝐆𝐓𝐀 𝐕𝐈 (${mode.toUpperCase()}) 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 𝐏𝐈𝐂𝐓𝐔𝐑𝐄 🌴\n👤 Player: ${targetData.name}`,
          attachment: fs.createReadStream(filePath)
        },
        () => {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
      );

    } catch (error) {
      console.error("GTA6 PFP Error:", error);
      if (waitMsg && waitMsg.messageID) message.unsend(waitMsg.messageID);
      return message.reply("❌ প্রোফাইল পিকচারটি তৈরি করতে সমস্যা হয়েছে! তোমার বটে `canvas` প্যাকেজ ইনস্টল করা আছে কিনা চেক করো।");
    }
  }
};

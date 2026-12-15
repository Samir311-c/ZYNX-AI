const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "alu",
    aliases: ["potato", "golalu", "aluvorta", "alupotol"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ফানি গোল আলু কার্ড তৈরি করুন",
      en: "Generate a funny potato meme card by mentioning someone"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে মজার 'একদম গোল আলু' বা আলু ভর্তা মিম কার্ড তৈরি করুন",
      en: "Generate a funny 'Round Potato' meme card by mentioning or replying to someone"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কাকে গোল আলু বানাবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🥔🐸",
      selfMention: "🐸 নিজেকেই নিজে আলু বানাবেন নাকি? অন্য কাউকে মেনশন দিন!",
      success: "🥔 𝐂𝐄𝐑𝐓𝐈𝐅𝐈𝐄𝐃 𝐆𝐎𝐋 𝐀𝐋𝐔! 🥔\n\n%1 প্রমাণ করে দিয়েছে যে %2 একটা আস্ত গোল আলু! ভর্তা বানানোর জন্য ১০০% রেডি 😂🔥",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Who do you want to turn into a potato? Please @mention someone or reply to their message! 🥔🐸",
      selfMention: "🐸 You can't turn yourself into a potato! Mention someone else.",
      success: "🥔 𝐂𝐄𝐑𝐓𝐈𝐅𝐈𝐄𝐃 𝐆𝐎𝐋 𝐀𝐋𝐔! 🥔\n\n%1 confirmed that %2 is a 100% pure round potato! 😂🔥",
      error: "× Error generating image: %1"
    }
  },

  onStart: async function ({ api, event, message, usersData, getLang }) {
    const mentions = Object.keys(event.mentions);
    let targetID = mentions[0];

    if (!targetID && event.messageReply) {
      targetID = event.messageReply.senderID;
    }

    if (!targetID) {
      return message.reply(getLang("noMention"));
    }

    const senderID = event.senderID;
    if (targetID === senderID) {
      return message.reply(getLang("selfMention"));
    }

    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, `alu_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("🥔", event.messageID, () => {}, true);

      const [senderName, targetName, targetAvatarUrl] = await Promise.all([
        usersData.getName(senderID),
        usersData.getName(targetID),
        usersData.getAvatarUrl(targetID)
      ]);

      const res = await axios.get(targetAvatarUrl, { responseType: "arraybuffer" });
      const targetAvatar = await loadImage(Buffer.from(res.data));

      // ক্যানভাস তৈরি (800x450)
      const canvas = createCanvas(800, 450);
      const ctx = canvas.getContext("2d");

      // মাটি ও সোনালী আলু থিম ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 450);
      bgGrad.addColorStop(0, "#2b1d0e");
      bgGrad.addColorStop(0.5, "#5c3d1e");
      bgGrad.addColorStop(1, "#241709");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // গোল্ডেন-ব্রাউন বর্ডার
      ctx.strokeStyle = "#e1b12c";
      ctx.lineWidth = 8;
      ctx.strokeRect(15, 15, 770, 420);

      // উপরের টাইটেল
      ctx.fillStyle = "#fbc531";
      ctx.font = "bold 34px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("🥔 PREMIUM MUNSHIGANJ GOL ALU 🥔", 400, 65);

      // বাম পাশে বড় আলুর ইমোজি
      ctx.font = "115px Sans-Serif";
      ctx.fillText("🥔", 205, 250);

      // মাঝখানে সমান চিহ্ন
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 45px Sans-Serif";
      ctx.fillText("🟰😂", 395, 235);

      // ডান পাশে আলুর শেপে (সামান্য ডিম্বাকৃতি) টার্গেটের ছবি
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(595, 220, 102, 86, 0, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 493, 134, 204, 172);
      ctx.restore();

      ctx.strokeStyle = "#e1b12c";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(595, 220, 102, 86, 0, 0, Math.PI * 2);
      ctx.stroke();

      // মাথার উপর ফানি ট্যাগ
      ctx.font = "42px Sans-Serif";
      ctx.fillText("🏷️🥔", 595, 120);

      // নিচের নাম ও বাজার দর
      const price = Math.floor(Math.random() * 40) + 50;
      ctx.fillStyle = "#fbc531";
      ctx.font = "bold 21px Sans-Serif";
      ctx.fillText(`বাজার দর: ${price} টাকা/কেজি`, 205, 355);

      ctx.fillStyle = "#ffffff";
      ctx.fillText(`আসল আলু: ${(targetName || "Potato").slice(0, 18)}`, 595, 355);

      ctx.fillStyle = "#ffeaa7";
      ctx.font = "italic 18px Sans-Serif";
      ctx.fillText(`“শনাক্তকারী: ${(senderName || "User").slice(0, 16)} • সিদ্ধ করে ভর্তা বানানোর উপযোগী!” 🐸`, 400, 405);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", senderName || "Someone", targetName || "User"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("alu Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

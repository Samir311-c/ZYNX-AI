const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "abba",
    aliases: ["baba", "dad", "father", "papa"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ফানি আব্বা-সন্তান ডিএনএ কার্ড তৈরি করুন",
      en: "Generate a funny father-child DNA certificate card by mentioning someone"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে মজার 'আব্বা ডাকে কে?' সার্টিফিকেট কার্ড তৈরি করুন",
      en: "Generate a funny 'Who's your daddy' DNA certificate card by mentioning or replying to someone"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কাকে 'আব্বা' ডাকাবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🧔‍♂️🐸",
      selfMention: "🐸 নিজেকেই নিজে আব্বা ডাকবেন নাকি? অন্য কাউকে মেনশন দিন!",
      success: "📜 𝐃𝐍𝐀 𝐑𝐄𝐏𝐎𝐑𝐓 𝐂𝐎𝐍𝐅𝐈𝐑𝐌𝐄𝐃! 📜\n\n%2 এখন থেকে %1-কে 'আব্বা' বলে ডাকবে! সালাম দাও বাবা 🧔‍♂️🙇‍♂️😂",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Please @mention someone or reply to their message! 🧔‍♂️🐸",
      selfMention: "🐸 You can't tag yourself! Mention someone else.",
      success: "📜 𝐃𝐍𝐀 𝐑𝐄𝐏𝐎𝐑𝐓 𝐂𝐎𝐍𝐅𝐈𝐑𝐌𝐄𝐃! 📜\n\n%2 must now call %1 'Abba'! 🧔‍♂️🙇‍♂️😂",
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
    const imgPath = path.join(cacheDir, `abba_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("🧔‍♂️", event.messageID, () => {}, true);

      const [senderName, targetName, senderAvatarUrl, targetAvatarUrl] = await Promise.all([
        usersData.getName(senderID),
        usersData.getName(targetID),
        usersData.getAvatarUrl(senderID),
        usersData.getAvatarUrl(targetID)
      ]);

      const loadAvatar = async (url) => {
        const res = await axios.get(url, { responseType: "arraybuffer" });
        return await loadImage(Buffer.from(res.data));
      };

      const [senderAvatar, targetAvatar] = await Promise.all([
        loadAvatar(senderAvatarUrl),
        loadAvatar(targetAvatarUrl)
      ]);

      // ক্যানভাস তৈরি (800x450)
      const canvas = createCanvas(800, 450);
      const ctx = canvas.getContext("2d");

      // রয়্যাল নেভি ও গোল্ডেন ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 450);
      bgGrad.addColorStop(0, "#141e30");
      bgGrad.addColorStop(1, "#243b55");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // গোল্ডেন ডাবল বর্ডার
      ctx.strokeStyle = "#f1c40f";
      ctx.lineWidth = 7;
      ctx.strokeRect(15, 15, 770, 420);

      ctx.strokeStyle = "#e67e22";
      ctx.lineWidth = 2;
      ctx.strokeRect(25, 25, 750, 400);

      // উপরের টাইটেল
      ctx.fillStyle = "#f1c40f";
      ctx.font = "bold 32px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("📜 OFFICIAL DNA & ABBA CERTIFICATE 📜", 400, 65);

      // বাম পাশে আব্বার ছবি (Sender)
      ctx.save();
      ctx.beginPath();
      ctx.arc(200, 215, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(senderAvatar, 105, 120, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#2ecc71";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(200, 215, 95, 0, Math.PI * 2);
      ctx.stroke();

      // আব্বার মাথার উপর মুকুট/চশমা ইমোজি
      ctx.font = "48px Sans-Serif";
      ctx.fillText("👑🧔‍♂️", 200, 118);

      // মাঝখানে ডিএনএ ম্যাচ চিহ্ন
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 40px Sans-Serif";
      ctx.fillText("🧬100%🧬", 400, 225);

      // ডান পাশে সন্তানের ছবি (Target)
      ctx.save();
      ctx.beginPath();
      ctx.arc(600, 215, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 505, 120, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#e74c3c";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(600, 215, 95, 0, Math.PI * 2);
      ctx.stroke();

      // সন্তানের মাথার উপর ইমোজি
      ctx.font = "48px Sans-Serif";
      ctx.fillText("🙇‍♂️🍼", 600, 118);

      // নিচের নাম ও ক্যাপশন
      ctx.fillStyle = "#2ecc71";
      ctx.font = "bold 22px Sans-Serif";
      ctx.fillText(`আব্বা: ${(senderName || "Abba").slice(0, 18)}`, 200, 350);

      ctx.fillStyle = "#ff7675";
      ctx.fillText(`সন্তান: ${(targetName || "Child").slice(0, 18)}`, 600, 350);

      ctx.fillStyle = "#ecf0f1";
      ctx.font = "italic 18px Sans-Serif";
      ctx.fillText("“ডিএনএ টেস্টে ১০০% প্রমাণিত — সালাম দিয়ে ১০০ টাকা সেলামি নে!” 🐸", 400, 405);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", senderName || "Abba", targetName || "User"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("abba Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

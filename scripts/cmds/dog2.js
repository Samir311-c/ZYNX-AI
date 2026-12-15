const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "dog2",
    aliases: ["kutta2", "petdog"],
    version: "2.1",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে মজার ডগ ইমেজ তৈরি করুন",
      en: "Generate a funny dog image by mentioning someone"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে তার সাথে একটি ফানি পোষা কুকুরের সার্টিফিকেট কার্ড তৈরি করুন",
      en: "Create a funny pet dog certificate card with someone by mentioning or replying"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কাকে কুত্তা বানাবেন তাকে মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🐸",
      success: "এই নাও তোমার পার্সোনাল পোষা কুত্তা! 🐕🦴",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Please mention someone or reply to their message! 🐸",
      success: "Here is your new personal pet dog! 🐕🦴",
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
    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, `dog2_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("⏳", event.messageID, () => {}, true);

      // Zynx / GoatBot V2 এর নিজস্ব usersData থেকে নাম ও অ্যাভাটার নেওয়া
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

      // ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 450);
      bgGrad.addColorStop(0, "#181824");
      bgGrad.addColorStop(1, "#252538");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // বর্ডার ফ্রেম
      ctx.strokeStyle = "#ff9f43";
      ctx.lineWidth = 8;
      ctx.strokeRect(15, 15, 770, 420);

      // উপরের টাইটেল
      ctx.fillStyle = "#feca57";
      ctx.font = "bold 32px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("🐾 OFFICIAL PET CERTIFICATE 🐾", 400, 65);

      // বাম পাশে মালিকের ছবি (Sender)
      ctx.save();
      ctx.beginPath();
      ctx.arc(200, 210, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(senderAvatar, 105, 115, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#1dd1a1";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(200, 210, 95, 0, Math.PI * 2);
      ctx.stroke();

      // মাঝখানে চেইন ও ডগ আইকন
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 45px Sans-Serif";
      ctx.fillText("⛓️➡️🐕", 400, 225);

      // ডান পাশে টার্গেটের ছবি (Target)
      ctx.save();
      ctx.beginPath();
      ctx.arc(600, 210, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 505, 115, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#ff6b6b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(600, 210, 95, 0, Math.PI * 2);
      ctx.stroke();

      // টার্গেটের মাথার উপর ডগ ব্যাজ
      ctx.font = "55px Sans-Serif";
      ctx.fillText("🐶", 600, 125);

      // নিচের নাম ও ক্যাপশন
      ctx.fillStyle = "#1dd1a1";
      ctx.font = "bold 22px Sans-Serif";
      ctx.fillText(`Owner: ${(senderName || "User").slice(0, 18)}`, 200, 345);

      ctx.fillStyle = "#ff6b6b";
      ctx.fillText(`Pet Dog: ${(targetName || "Pet").slice(0, 18)}`, 600, 345);

      ctx.fillStyle = "#c8d6e5";
      ctx.font = "italic 18px Sans-Serif";
      ctx.fillText("100% Loyal & Cute Pet Verified!", 400, 405);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("dog2 Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};


const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "murgi",
    aliases: ["chicken", "deshimurgi", "kokkorok"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে মজার মুরগি ইমেজ তৈরি করুন",
      en: "Generate a funny chicken image by mentioning someone"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে তার একটি ফানি দেশি মুরগি সার্টিফিকেট কার্ড তৈরি করুন",
      en: "Create a funny desi chicken certificate card for someone by mentioning or replying"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কাকে মুরগি বানাবেন তাকে মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🐔",
      success: "কক্করক! এই নাও আজকের ফ্রেশ দেশি মুরগি! 🐔🔥",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Please mention someone or reply to their message to turn them into a chicken! 🐔",
      success: "Cluck cluck! Here is your fresh desi chicken! 🐔🔥",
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
    const imgPath = path.join(cacheDir, `murgi_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("🐔", event.messageID, () => {}, true);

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

      // উষ্ণ সোনালী-লালচে ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 450);
      bgGrad.addColorStop(0, "#2c1618");
      bgGrad.addColorStop(1, "#4a2018");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // বর্ডার ফ্রেম
      ctx.strokeStyle = "#feca57";
      ctx.lineWidth = 8;
      ctx.strokeRect(15, 15, 770, 420);

      // উপরের টাইটেল
      ctx.fillStyle = "#ff9f43";
      ctx.font = "bold 32px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("🐔 CERTIFIED DESI MURGI 🐔", 400, 65);

      // বাম পাশে শিকারীর ছবি (Sender)
      ctx.save();
      ctx.beginPath();
      ctx.arc(200, 210, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(senderAvatar, 105, 115, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#feca57";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(200, 210, 95, 0, Math.PI * 2);
      ctx.stroke();

      // মাঝখানে তীর ও মুরগি ইমোজি
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 45px Sans-Serif";
      ctx.fillText("🍳➡️🐔", 400, 225);

      // ডান পাশে মুরগির ছবি (Target)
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

      // টার্গেটের মাথার উপর মুরগির ইমোজি
      ctx.font = "55px Sans-Serif";
      ctx.fillText("🐓", 600, 125);

      // নিচের নাম ও ক্যাপশন
      ctx.fillStyle = "#feca57";
      ctx.font = "bold 22px Sans-Serif";
      ctx.fillText(`Hunter: ${(senderName || "User").slice(0, 18)}`, 200, 345);

      ctx.fillStyle = "#ff6b6b";
      ctx.fillText(`Murgi: ${(targetName || "Chicken").slice(0, 18)}`, 600, 345);

      ctx.fillStyle = "#ffdd59";
      ctx.font = "italic 18px Sans-Serif";
      ctx.fillText("100% Pure Desi Murgi • Ready for Roast!", 400, 405);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("murgi Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};


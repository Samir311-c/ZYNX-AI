const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "chuso",
    aliases: ["lollipop", "chus", "babychuso"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে মজার ললিপপ মিম কার্ড তৈরি করুন",
      en: "Generate a funny lollipop meme card by mentioning someone"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে একটি ফানি ললিপপ মিম ইমেজ কার্ড জেনারেট করুন",
      en: "Generate a funny lollipop meme card by mentioning or replying to someone"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কাকে ললিপপ দেবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🍭🐸",
      selfMention: "🐸 নিজেকেই নিজে ললিপপ দিচ্ছেন নাকি? অন্য কাউকে মেনশন দিন!",
      success: "এই নাও %1-এর জন্য স্পেশাল মিষ্টি ললিপপ! আরামে বসে চুষো 🍭😂",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Who gets the lollipop? Please @mention someone or reply to their message! 🍭🐸",
      selfMention: "🐸 You can't tag yourself! Mention someone else.",
      success: "Here is a special sweet lollipop for %1! Enjoy 🍭😂",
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
    const imgPath = path.join(cacheDir, `chuso_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("🍭", event.messageID, () => {}, true);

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

      // উজ্জ্বল কমলা-বেগুনি ক্যান্ডি ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 450);
      bgGrad.addColorStop(0, "#2d132c");
      bgGrad.addColorStop(0.5, "#801336");
      bgGrad.addColorStop(1, "#c72c41");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // ক্যান্ডি বর্ডার
      ctx.strokeStyle = "#feca57";
      ctx.lineWidth = 8;
      ctx.strokeRect(15, 15, 770, 420);

      // উপরের টাইটেল
      ctx.fillStyle = "#feca57";
      ctx.font = "bold 34px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("🍭 SPECIAL LOLLIPOP GIFT 🍭", 400, 68);

      // বাম পাশে বড় ললিপপ ইমোজি ও টেক্সট
      ctx.font = "110px Sans-Serif";
      ctx.fillText("🍭", 210, 250);

      // মাঝখানে তীর চিহ্ন
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 45px Sans-Serif";
      ctx.fillText("➡️😋", 390, 235);

      // ডান পাশে টার্গেটের ছবি
      ctx.save();
      ctx.beginPath();
      ctx.arc(590, 220, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 495, 125, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#feca57";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(590, 220, 95, 0, Math.PI * 2);
      ctx.stroke();

      // মাথার উপর ফানি ইমোজি
      ctx.font = "45px Sans-Serif";
      ctx.fillText("👶🍼", 590, 120);

      // নিচের নাম ও ক্যাপশন
      ctx.fillStyle = "#ffdd59";
      ctx.font = "bold 22px Sans-Serif";
      ctx.fillText(`গিফট দাতা: ${(senderName || "User").slice(0, 18)}`, 210, 355);

      ctx.fillStyle = "#ffffff";
      ctx.fillText(`গিফট প্রাপক: ${(targetName || "Baby").slice(0, 18)}`, 590, 355);

      ctx.fillStyle = "#ffeaa7";
      ctx.font = "italic 18px Sans-Serif";
      ctx.fillText("“কান্না থামাও বাবু, এই ললিপপটা চুষো!” 🐸", 400, 405);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", targetName || "User"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("chuso Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

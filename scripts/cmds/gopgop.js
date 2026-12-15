const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "gopgop",
    aliases: ["khai", "gilbo", "eatmeme", "gop"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে গপগপ করে খেয়ে ফেলার মিম কার্ড তৈরি করুন",
      en: "Generate a funny 'eat someone' meme card by mentioning them"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে ফানি গপগপ ইমেজ কার্ড জেনারেট করুন",
      en: "Generate a funny GopGop eating meme card by mentioning or replying to someone"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কাকে গপগপ করে খাবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 😋🍽️",
      selfMention: "🐸 নিজেকেই নিজে গপগপ করে খাবেন নাকি? অন্য কাউকে মেনশন দিন!",
      success: "হাপুস হুপুস! %1 এক কামড়ে %2-কে গপগপ করে গিলে খেয়ে ফেলেছে! 😋🍽️😂",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Who do you want to eat? Please @mention someone or reply to their message! 😋🍽️",
      selfMention: "🐸 You can't eat yourself! Tag someone else.",
      success: "CHOMP CHOMP! %1 swallowed %2 in one bite! 😋🍽️😂",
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
    const imgPath = path.join(cacheDir, `gopgop_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("😋", event.messageID, () => {}, true);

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

      // ডিপ অরেঞ্জ-রেড ফুড থিম ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 450);
      bgGrad.addColorStop(0, "#2c0b0e");
      bgGrad.addColorStop(0.5, "#6e141a");
      bgGrad.addColorStop(1, "#3b0d11");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // গোল্ডেন-অরেঞ্জ বর্ডার
      ctx.strokeStyle = "#ff9f1a";
      ctx.lineWidth = 8;
      ctx.strokeRect(15, 15, 770, 420);

      // উপরের টাইটেল
      ctx.fillStyle = "#ffdd59";
      ctx.font = "bold 34px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("🍽️ GOPGOP DINNER TIME 🍽️", 400, 65);

      // বাম পাশে ক্ষুধার্ত ব্যক্তির ছবি (Sender)
      ctx.save();
      ctx.beginPath();
      ctx.arc(195, 220, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(senderAvatar, 100, 125, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#ff9f1a";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(195, 220, 95, 0, Math.PI * 2);
      ctx.stroke();

      // মাথার উপর ক্ষুধার্ত ইমোজি
      ctx.font = "45px Sans-Serif";
      ctx.fillText("🤤🍴", 195, 120);

      // মাঝখানে গপগপ ইমোজি
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 45px Sans-Serif";
      ctx.fillText("😋➡️🍔", 400, 235);

      // ডান পাশে প্লেটের উপরে টার্গেটের ছবি (Target)
      // সাদা প্লেট আঁকা
      ctx.fillStyle = "#ecf0f1";
      ctx.beginPath();
      ctx.arc(605, 220, 108, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#bdc3c7";
      ctx.lineWidth = 4;
      ctx.stroke();

      // প্লেটের মাঝখানে টার্গেটের ছবি
      ctx.save();
      ctx.beginPath();
      ctx.arc(605, 220, 85, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 520, 135, 170, 170);
      ctx.restore();

      // ভয় পাওয়া ইমোজি
      ctx.font = "42px Sans-Serif";
      ctx.fillText("😱💦", 605, 118);

      // নিচের নাম ও ফানি ক্যাপশন
      ctx.fillStyle = "#ffdd59";
      ctx.font = "bold 21px Sans-Serif";
      ctx.fillText(`ক্ষুধার্ত: ${(senderName || "Hungry").slice(0, 18)}`, 195, 355);

      ctx.fillStyle = "#ff6b6b";
      ctx.fillText(`আজকের মেনু: ${(targetName || "Food").slice(0, 18)}`, 605, 355);

      ctx.fillStyle = "#ffeaa7";
      ctx.font = "italic 18px Sans-Serif";
      ctx.fillText("“লবণ-মরিচ মাখিয়ে একদম গপগপ করে গিলে নিল!” 🐸", 400, 405);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", senderName || "Someone", targetName || "User"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("gopgop Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

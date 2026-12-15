const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "jandubalm",
    aliases: ["zandubalm", "balm", "jandu", "malish"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ঝাণ্ডু বাম লাগিয়ে দিন",
      en: "Apply Zandu Balm to someone by mentioning them"
    },
    longDescription: {
      bn: "কারো জ্বালাপোড়া কমাতে মেনশন বা রিপ্লাই দিয়ে ফানি ঝাণ্ডু বাম ইমেজ কার্ড তৈরি করুন",
      en: "Generate a funny Zandu Balm card for someone by mentioning or replying"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কার বেশি জ্বলছে? তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🧴🔥",
      success: "এই নাও %1-এর জন্য স্পেশাল ঝাণ্ডু বাম! যেখানে জ্বলে সেখানে ভালো করে মালিশ করো 🧴❄️",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Who needs Zandu Balm? Please @mention someone or reply to their message! 🧴🔥",
      success: "Here is special Zandu Balm for %1! Apply directly to the burn area 🧴❄️",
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
    const imgPath = path.join(cacheDir, `jandubalm_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("🧴", event.messageID, () => {}, true);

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

      // সবুজ ও সোনালী আয়ুর্বেদিক থিম ব্যাকগ্রাউন্ড
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 450);
      bgGrad.addColorStop(0, "#0b3d2e");
      bgGrad.addColorStop(0.5, "#145a32");
      bgGrad.addColorStop(1, "#092b20");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // গোল্ডেন বর্ডার
      ctx.strokeStyle = "#f1c40f";
      ctx.lineWidth = 8;
      ctx.strokeRect(15, 15, 770, 420);

      // উপরের ব্র্যান্ড টাইটেল
      ctx.fillStyle = "#f1c40f";
      ctx.font = "bold 34px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("🧴 ZANDU BALM — EXTRA STRONG 🧴", 400, 65);

      ctx.fillStyle = "#a3e4d7";
      ctx.font = "bold 18px Sans-Serif";
      ctx.fillText("এক বামেই সব জ্বালাপোড়া ও হিংসা গায়েব!", 400, 95);

      // বাম পাশে ঝাণ্ডু বামের কৌটা ডিজাইন (Canvas Shapes)
      ctx.fillStyle = "#27ae60";
      ctx.beginPath();
      ctx.roundRect(120, 150, 140, 160, 15);
      ctx.fill();
      ctx.strokeStyle = "#f1c40f";
      ctx.lineWidth = 4;
      ctx.stroke();

      // কৌটার ঢাকনা
      ctx.fillStyle = "#f1c40f";
      ctx.fillRect(115, 130, 150, 25);

      // কৌটার লেবেল
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(130, 180, 120, 95);
      ctx.fillStyle = "#c0392b";
      ctx.font = "bold 20px Sans-Serif";
      ctx.fillText("ZANDU", 190, 215);
      ctx.fillStyle = "#145a32";
      ctx.font = "bold 18px Sans-Serif";
      ctx.fillText("BALM", 190, 240);
      ctx.font = "12px Sans-Serif";
      ctx.fillText("100% Cooling", 190, 262);

      // মাঝখানে তীর চিহ্ন
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 42px Sans-Serif";
      ctx.fillText("➡️❄️", 375, 235);

      // ডান পাশে রোগীর (Target) ছবি
      ctx.save();
      ctx.beginPath();
      ctx.arc(580, 225, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 485, 130, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#e74c3c";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(580, 225, 95, 0, Math.PI * 2);
      ctx.stroke();

      // মাথার উপর ফায়ার ও আইস ইমোজি
      ctx.font = "45px Sans-Serif";
      ctx.fillText("🔥🥵", 580, 130);

      // নিচের নাম ও প্রেসক্রিপশন
      ctx.fillStyle = "#f1c40f";
      ctx.font = "bold 20px Sans-Serif";
      ctx.fillText(`রোগী: ${(targetName || "Patient").slice(0, 22)}`, 580, 355);

      ctx.fillStyle = "#a3e4d7";
      ctx.font = "17px Sans-Serif";
      ctx.fillText(`ডাক্তার: ${(senderName || "Doctor").slice(0, 20)}`, 190, 355);

      ctx.fillStyle = "#ffffff";
      ctx.font = "italic 17px Sans-Serif";
      ctx.fillText("বিঃদ্রঃ দিনে ৩ বার আক্রান্ত স্থানে ভালো করে ঘষুন!", 400, 405);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", targetName || "User"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("jandubalm Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

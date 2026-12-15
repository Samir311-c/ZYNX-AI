const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "pregnant",
    aliases: ["preg", "ultrasound", "babyreport"],
    version: "1.1",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ফানি বেবি আল্ট্রাসাউন্ড রিপোর্ট তৈরি করুন",
      en: "Generate a funny baby ultrasound prank report card by mentioning someone"
    },
    longDescription: {
      bn: "কারো মেসেজে রিপ্লাই বা মেনশন দিয়ে ফানি আল্ট্রাসাউন্ড রিপোর্ট কার্ড জেনারেট করুন",
      en: "Generate a funny baby ultrasound report card by mentioning or replying to someone"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কার আল্ট্রাসাউন্ড রিপোর্ট বের করবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🏥👶",
      success: "🏥 𝐁𝐑𝐄𝐀𝐊𝐈𝐍𝐆 𝐍𝐄𝐖𝐒! 🏥\n\nঅভিনন্দন %1! আল্ট্রাসাউন্ড রিপোর্টে ধরা পড়েছে পেটের ভেতর **%2** আছে! মিষ্টি খাওয়ান তাড়াতাড়ি 👶🎉🍼",
      error: "× রিপোর্ট তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Please @mention someone or reply to their message to check their ultrasound report! 🏥👶",
      success: "🏥 𝐁𝐑𝐄𝐀𝐊𝐈𝐍𝐆 𝐍𝐄𝐖𝐒! 🏥\n\nCongrats %1! The ultrasound scan confirmed **%2** on the way! 👶🎉🍼",
      error: "× Error generating report: %1"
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

    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, `pregnant_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("👶", event.messageID, () => {}, true);

      const [targetName, targetAvatarUrl] = await Promise.all([
        usersData.getName(targetID),
        usersData.getAvatarUrl(targetID)
      ]);

      const res = await axios.get(targetAvatarUrl, { responseType: "arraybuffer" });
      const targetAvatar = await loadImage(Buffer.from(res.data));

      // র‍্যান্ডম বাবু আসার রেজাল্ট
      const results = [
        { item: "১টি ফুটফুটে ছেলে বাবু 👶💙", emoji: "👶", months: "৯ মাস (ডেলিভারি টাইম)" },
        { item: "১টি কিউট মেয়ে বাবু 👧💖", emoji: "👧", months: "৮ মাস রানিং" },
        { item: "যমজ বাবু (Twins) 👶👶", emoji: "👶", months: "৭ মাস রানিং" },
        { item: "তিনটি বাবু একসাথে (Triplets) 🍼", emoji: "🍼", months: "৯ মাস (জরুরি ভর্তি)" },
        { item: "একদম দুষ্টু একটা বাবু 😜👶", emoji: "👶", months: "৮.৫ মাস" }
      ];
      const chosen = results[Math.floor(Math.random() * results.length)];

      // ক্যানভাস তৈরি (800x450)
      const canvas = createCanvas(800, 450);
      const ctx = canvas.getContext("2d");

      // মেডিকেল ব্লু-টিল ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 450);
      bgGrad.addColorStop(0, "#0a192f");
      bgGrad.addColorStop(0.5, "#112240");
      bgGrad.addColorStop(1, "#0a192f");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // মেডিকেল বর্ডার
      ctx.strokeStyle = "#64ffda";
      ctx.lineWidth = 7;
      ctx.strokeRect(15, 15, 770, 420);

      // উপরের হসপিটাল হেডার
      ctx.fillStyle = "#64ffda";
      ctx.font = "bold 30px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("🏥 ZYNX MATERNITY ULTRASOUND REPORT 🏥", 400, 62);

      // বাম পাশে পেশেন্টের ছবি
      ctx.save();
      ctx.beginPath();
      ctx.arc(200, 220, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 105, 125, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#ff6b6b";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(200, 220, 95, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px Sans-Serif";
      ctx.fillText((targetName || "Patient").slice(0, 20), 200, 350);

      // ডান পাশে আল্ট্রাসাউন্ড স্ক্যান মনিটর বক্স
      ctx.fillStyle = "#020c1b";
      ctx.fillRect(360, 110, 380, 235);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.strokeRect(360, 110, 380, 235);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 18px Sans-Serif";
      ctx.fillText("BABY SCAN: POSITIVE ✅", 550, 145);

      // স্ক্যানের ভেতরের বাবু ইমোজি
      ctx.font = "85px Sans-Serif";
      ctx.fillText(chosen.emoji, 550, 245);

      ctx.fillStyle = "#feca57";
      ctx.font = "bold 19px Sans-Serif";
      ctx.fillText(`ফলাফল: ${chosen.item}`, 550, 295);

      ctx.fillStyle = "#a8b2d1";
      ctx.font = "16px Sans-Serif";
      ctx.fillText(`সময়কাল: ${chosen.months}`, 550, 325);

      // নিচের ফানি নোট
      ctx.fillStyle = "#ff7675";
      ctx.font = "italic 17px Sans-Serif";
      ctx.fillText("ডাক্তারের পরামর্শ: মিষ্টি ও আকিকার দাওয়াত রেডি রাখুন! 👶🍼", 400, 405);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", targetName || "User", chosen.item),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("pregnant Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

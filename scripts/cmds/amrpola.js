const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "amrpola",
    aliases: ["amarpola", "myson", "chele", "pola"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ফানি 'আমার পোলা' কার্ড তৈরি করুন",
      en: "Create a funny 'Amar Pola' (My Son) card by mentioning someone"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে মজার 'আমার আদরের পোলা' জন্মনিবন্ধন ও DNA কার্ড জেনারেট করুন",
      en: "Generate a funny 'My Beloved Son' birth & DNA certificate card by mentioning or replying to someone"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কাকে আপনার 'পোলা' বানাবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 👶🐸",
      selfMention: "🐸 নিজেকেই নিজে পোলা বানাবেন নাকি? অন্য কাউকে মেনশন দিন!",
      success: "🍼 𝐎𝐅𝐅𝐈𝐂𝐈𝐀𝐋 𝐏𝐎𝐋𝐀 𝐂𝐋𝐀𝐈𝐌 🍼\n\n%2 এখন থেকে %1-এর আদরের পোলা! 👦💙\n⚠️ বাপের কথা না শুনলে পকেটমানি বন্ধ এবং সম্পত্তি থেকে ত্যাজ্য করা হবে! 📜😂",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Please @mention someone or reply to their message to claim them as your son! 👶🐸",
      selfMention: "🐸 You can't claim yourself! Tag someone else.",
      success: "🍼 𝐎𝐅𝐅𝐈𝐂𝐈𝐀𝐋 𝐏𝐎𝐋𝐀 𝐂𝐋𝐀𝐈𝐌 🍼\n\n%2 is now %1's official son! 👦💙\n⚠️ Obey your dad or lose all pocket money! 📜😂",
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
    const imgPath = path.join(cacheDir, `amrpola_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("🍼", event.messageID, () => {}, true);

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

      // ক্যানভাস তৈরি (800x460)
      const canvas = createCanvas(800, 460);
      const ctx = canvas.getContext("2d");

      // ডিপ টিল ও এমেরাল্ড ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 460);
      bgGrad.addColorStop(0, "#0b2438");
      bgGrad.addColorStop(0.5, "#114b5f");
      bgGrad.addColorStop(1, "#091e2c");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 460);

      // গোল্ডেন ও সায়ান বর্ডার
      ctx.strokeStyle = "#feca57";
      ctx.lineWidth = 7;
      ctx.strokeRect(15, 15, 770, 430);

      ctx.strokeStyle = "#48dbfb";
      ctx.lineWidth = 2;
      ctx.strokeRect(25, 25, 750, 410);

      // উপরের টাইটেল
      ctx.fillStyle = "#feca57";
      ctx.font = "bold 31px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("📜 OFFICIAL AMAR POLA CERTIFICATE 🍼", 400, 62);

      // বাম পাশে বাপের ছবি (Sender)
      ctx.save();
      ctx.beginPath();
      ctx.arc(195, 210, 92, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(senderAvatar, 103, 118, 184, 184);
      ctx.restore();

      ctx.strokeStyle = "#1dd1a1";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(195, 210, 92, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = "44px Sans-Serif";
      ctx.fillText("😎👑", 195, 115);

      // মাঝখানে ফানি আইকন
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 38px Sans-Serif";
      ctx.fillText("🧔‍♂️➡️👦", 400, 222);

      // ডান পাশে পোলার ছবি (Target)
      ctx.save();
      ctx.beginPath();
      ctx.arc(605, 210, 92, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 513, 118, 184, 184);
      ctx.restore();

      ctx.strokeStyle = "#48dbfb";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(605, 210, 92, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = "44px Sans-Serif";
      ctx.fillText("🍼👶", 605, 115);

      // নিচের নামসমূহ
      ctx.fillStyle = "#1dd1a1";
      ctx.font = "bold 21px Sans-Serif";
      ctx.fillText(`বাপ: ${(senderName || "Dad").slice(0, 18)}`, 195, 340);

      ctx.fillStyle = "#48dbfb";
      ctx.fillText(`আমার পোলা: ${(targetName || "Pola").slice(0, 18)}`, 605, 340);

      // নিচের ফানি ওয়ার্নিং বক্স
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(45, 362, 710, 58);

      ctx.fillStyle = "#c8d6e5";
      ctx.font = "bold 16px Sans-Serif";
      ctx.fillText("“জন্মনিবন্ধন ও DNA রিপোর্টে ১০০% প্রমাণিত — বাপের কথা না শুনলে ত্যাজ্য!” 🐸", 400, 396);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", senderName || "Dad", targetName || "Pola"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("amrpola Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

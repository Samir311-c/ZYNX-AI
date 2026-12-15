const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "myboy",
    aliases: ["bf", "myking", "jamai", "hubby"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "প্রিয়জনকে মেনশন দিয়ে রোমান্টিক কাপল কার্ড তৈরি করুন",
      en: "Create a romantic couple card by mentioning your boy"
    },
    longDescription: {
      bn: "আপনার এবং আপনার প্রিয়জনের প্রোফাইল ছবি দিয়ে একটি কিউট 'My Boy' কাপল কার্ড তৈরি করুন",
      en: "Generate a cute 'My Boy' couple card using your and your partner's profile pictures"
    },
    category: "love",
    guide: {
      bn: "   {pn} @মেনশন অথবা প্রিয়জনের মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to his message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে, কাকে আপনার 'My Boy' বানাতে চান তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 💙",
      selfMention: "🐸 নিজেকেই নিজে প্রপোজ করছেন নাকি? অন্য কাউকে মেনশন দিন!",
      success: "💙 𝐇𝐞’𝐬 𝐌𝐢𝐧𝐞! 💙\n\n%1 💖 %2 — পৃথিবীর সবচেয়ে সুন্দর জুটি! ✨💍",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Please @mention your boy or reply to his message! 💙",
      selfMention: "🐸 You can't mention yourself! Tag someone special.",
      success: "💙 𝐇𝐞’𝐬 𝐌𝐢𝐧𝐞! 💙\n\n%1 💖 %2 — Best couple ever! ✨💍",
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
    const imgPath = path.join(cacheDir, `myboy_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("💙", event.messageID, () => {}, true);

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

      // রয়্যাল ব্লু ও ভায়োলেট রোমান্টিক ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 450);
      bgGrad.addColorStop(0, "#0f172a");
      bgGrad.addColorStop(0.5, "#1e3a8a");
      bgGrad.addColorStop(1, "#311042");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 450);

      // ডাবল রোমান্টিক বর্ডার
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 7;
      ctx.strokeRect(16, 16, 768, 418);

      ctx.strokeStyle = "#f472b6";
      ctx.lineWidth = 2;
      ctx.strokeRect(26, 26, 748, 398);

      // উপরের টাইটেল
      ctx.fillStyle = "#bae6fd";
      ctx.font = "bold 32px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("💙 OFFICIAL COUPLE • MY BOY 💙", 400, 68);

      // বাম পাশে ইউজারের ছবি (Sender)
      ctx.save();
      ctx.beginPath();
      ctx.arc(200, 215, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(senderAvatar, 105, 120, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#ff4d6d";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(200, 215, 95, 0, Math.PI * 2);
      ctx.stroke();

      // মাঝখানে হার্ট ও রিং ইমোজি
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 48px Sans-Serif";
      ctx.fillText("💙💍💖", 400, 230);

      // ডান পাশে বয়ফ্রেন্ডের ছবি (Target)
      ctx.save();
      ctx.beginPath();
      ctx.arc(600, 215, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 505, 120, 190, 190);
      ctx.restore();

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(600, 215, 95, 0, Math.PI * 2);
      ctx.stroke();

      // বয়ফ্রেন্ডের ছবির উপরে কিং ক্রাউন ইমোজি
      ctx.font = "52px Sans-Serif";
      ctx.fillText("👑", 600, 125);

      // নিচের নাম ও রোমান্টিক লাইন
      ctx.fillStyle = "#ff8fa3";
      ctx.font = "bold 22px Sans-Serif";
      ctx.fillText(`Queen: ${(senderName || "Me").slice(0, 18)}`, 200, 350);

      ctx.fillStyle = "#7dd3fc";
      ctx.fillText(`My Boy: ${(targetName || "King").slice(0, 18)}`, 600, 350);

      ctx.fillStyle = "#e0f2fe";
      ctx.font = "italic 18px Sans-Serif";
      ctx.fillText("“হাজারো মানুষের ভিড়ে তুমিই আমার একমাত্র রাজপুত্র!”", 400, 405);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", senderName || "Me", targetName || "My Boy"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("💙", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("myboy Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

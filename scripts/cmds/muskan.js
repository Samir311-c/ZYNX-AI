const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "muskan",
    aliases: ["smile", "hasi", "sweet"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "প্রিয়জনের হাসি নিয়ে সুন্দর কার্ড তৈরি করুন",
      en: "Create a sweet smile card for someone special"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে তার মিষ্টি হাসির (মুসকান) একটি সুন্দর কার্ড জেনারেট করুন",
      en: "Generate a cute smile card by mentioning or replying to someone"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে, কার মিষ্টি হাসি দেখতে চান তাকে মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! ✨",
      success: "মাশাআল্লাহ! এই নাও %1-এর মিষ্টি মুসকান ✨💖",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Please mention someone or reply to their message to see their sweet smile! ✨",
      success: "Here is %1's cutest smile (Muskan) ✨💖",
      error: "× Error generating image: %1"
    }
  },

  onStart: async function ({ api, event, message, usersData, getLang }) {
    const mentions = Object.keys(event.mentions);
    let targetID = mentions[0];

    if (!targetID && event.messageReply) {
      targetID = event.messageReply.senderID;
    }

    // মেনশন বা রিপ্লাই না থাকলে নিজের জন্যও ব্যবহার করতে চাইলে নিচের লাইন আনকমেন্ট করতে পারেন
    if (!targetID) {
      return message.reply(getLang("noMention"));
    }

    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, `muskan_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("✨", event.messageID, () => {}, true);

      const [targetName, targetAvatarUrl] = await Promise.all([
        usersData.getName(targetID),
        usersData.getAvatarUrl(targetID)
      ]);

      const res = await axios.get(targetAvatarUrl, { responseType: "arraybuffer" });
      const avatar = await loadImage(Buffer.from(res.data));

      // ক্যানভাস তৈরি (700x420)
      const canvas = createCanvas(700, 420);
      const ctx = canvas.getContext("2d");

      // প্যাস্টেল গোলাপি-বেগুনি ব্যাকগ্রাউন্ড গ্র্যাডিয়েন্ট
      const bgGrad = ctx.createLinearGradient(0, 0, 700, 420);
      bgGrad.addColorStop(0, "#2b102f");
      bgGrad.addColorStop(0.5, "#4a1942");
      bgGrad.addColorStop(1, "#1f0c24");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 700, 420);

      // ডেকোরেটিভ গ্লোয়িং বর্ডার
      ctx.strokeStyle = "#ff758f";
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 18, 664, 384);

      ctx.strokeStyle = "#ffb3c1";
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, 644, 364);

      // উপরের টাইটেল
      ctx.fillStyle = "#ffccd5";
      ctx.font = "bold 28px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("✨ HAYE TERI MUSKAN ✨", 350, 70);

      // মাঝখানে গোল করে প্রোফাইল ছবি
      ctx.save();
      ctx.beginPath();
      ctx.arc(350, 195, 95, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(avatar, 255, 100, 190, 190);
      ctx.restore();

      // ছবির চারপাশে রিং
      ctx.strokeStyle = "#ff4d6d";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(350, 195, 95, 0, Math.PI * 2);
      ctx.stroke();

      // চারপাশে হার্ট ও স্পার্কল ইমোজি
      ctx.font = "30px Sans-Serif";
      ctx.fillText("💖", 215, 140);
      ctx.fillText("🌸", 485, 140);
      ctx.fillText("✨", 215, 260);
      ctx.fillText("🦋", 485, 260);

      // নাম ও শায়েরি ক্যাপশন
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px Sans-Serif";
      ctx.fillText((targetName || "Cutie").slice(0, 24), 350, 330);

      ctx.fillStyle = "#ffb3c1";
      ctx.font = "italic 17px Sans-Serif";
      ctx.fillText("“তোমার ওই এক চিলতে হাসিতেই পুরো পৃথিবী সুন্দর লাগে!”", 350, 368);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", targetName || "Cutie"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("💖", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("muskan Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

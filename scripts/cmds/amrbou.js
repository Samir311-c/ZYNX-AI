const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "amrbou",
    aliases: ["amarbou", "wifey", "kebin", "bouclaim"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ফানি 'আমার বউ' কাবিন ও DNA কার্ড বানান",
      en: "Create a funny 'Amar Bou' marriage & DNA prank card by mentioning someone"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে মজার কাবিননামা ও DNA ম্যাচ চ্যালেঞ্জ কার্ড তৈরি করুন",
      en: "Generate a funny marriage & DNA challenge card by mentioning or replying to someone"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "× আরে ভাই, কাকে 'আমার বউ' বানাবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 💍🐸",
      selfMention: "🐸 নিজেকেই নিজে বিয়ে করবেন নাকি? অন্য কাউকে মেনশন দিন!",
      success: "💍 𝐎𝐅𝐅𝐈𝐂𝐈𝐀𝐋 𝐁𝐎𝐔 𝐂𝐋𝐀𝐈𝐌 💍\n\n%2 এখন থেকে %1-এর অফিশিয়াল বউ! 👰‍♀️❤️\n⚠️ বিঃদ্রঃ রাজি না হলে ল্যাবে গিয়ে DNA টেস্ট করলেই ১০০% প্রমাণ মিলে যাবে! 🧬😂",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      noMention: "× Please @mention someone or reply to their message to claim them! 💍🐸",
      selfMention: "🐸 You can't marry yourself! Tag someone else.",
      success: "💍 𝐎𝐅𝐅𝐈𝐂𝐈𝐀𝐋 𝐁𝐎𝐔 𝐂𝐋𝐀𝐈𝐌 💍\n\n%2 is now %1's official wife! 👰‍♀️❤️\n⚠️ Note: If denied, a quick DNA lab test will prove everything 100%! 🧬😂",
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
    const imgPath = path.join(cacheDir, `amrbou_${senderID}_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("💍", event.messageID, () => {}, true);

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

      // ডিপ ক্রিমসন ও পার্পল রোমান্টিক-ফানি ব্যাকগ্রাউন্ড
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 460);
      bgGrad.addColorStop(0, "#2b0918");
      bgGrad.addColorStop(0.5, "#590d22");
      bgGrad.addColorStop(1, "#1e0712");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 460);

      // গোল্ডেন ও গোলাপি বর্ডার
      ctx.strokeStyle = "#ffb703";
      ctx.lineWidth = 7;
      ctx.strokeRect(15, 15, 770, 430);

      ctx.strokeStyle = "#ff4d6d";
      ctx.lineWidth = 2;
      ctx.strokeRect(25, 25, 750, 410);

      // উপরের টাইটেল
      ctx.fillStyle = "#ffb703";
      ctx.font = "bold 31px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("💍 KABIN & DNA PROOF CERTIFICATE 🧬", 400, 62);

      // বাম পাশে জামাইয়ের ছবি (Sender)
      ctx.save();
      ctx.beginPath();
      ctx.arc(195, 210, 92, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(senderAvatar, 103, 118, 184, 184);
      ctx.restore();

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(195, 210, 92, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = "44px Sans-Serif";
      ctx.fillText("🤵‍♂️👑", 195, 115);

      // মাঝখানে আংটি ও ডিএনএ ব্যাজ
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 38px Sans-Serif";
      ctx.fillText("💍🧬❤️", 400, 222);

      // ডান পাশে বউয়ের ছবি (Target)
      ctx.save();
      ctx.beginPath();
      ctx.arc(605, 210, 92, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(targetAvatar, 513, 118, 184, 184);
      ctx.restore();

      ctx.strokeStyle = "#ff4d6d";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(605, 210, 92, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = "44px Sans-Serif";
      ctx.fillText("👰‍♀️💖", 605, 115);

      // নিচের নামসমূহ
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "bold 21px Sans-Serif";
      ctx.fillText(`জামাই: ${(senderName || "Jamai").slice(0, 18)}`, 195, 340);

      ctx.fillStyle = "#ff8fa3";
      ctx.fillText(`আমার বউ: ${(targetName || "Bou").slice(0, 18)}`, 605, 340);

      // নিচের ফানি ওয়ার্নিং বক্স
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(45, 362, 710, 58);

      ctx.fillStyle = "#ffe5ec";
      ctx.font = "bold 16px Sans-Serif";
      ctx.fillText("“বউ হতে রাজি না হলে ল্যাবে DNA টেস্ট করলেই ১০০% শুক্রাণু ম্যাচ পাওয়া যাবে!” 🧬🐸", 400, 396);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", senderName || "Jamai", targetName || "Bou"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("amrbou Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

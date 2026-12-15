const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "iphone",
    aliases: ["apple", "iphone16", "myiphone", "pro"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "নিজের বা বন্ধুর ছবি দিয়ে ফানি iPhone 16 Pro Max কার্ড বানান",
      en: "Create a funny iPhone 16 Pro Max lockscreen & receipt card"
    },
    longDescription: {
      bn: "মেনশন বা রিপ্লাই দিয়ে প্রোফাইল ছবি সহ ফানি আইফোন লকস্ক্রিন ও কিডনি পেমেন্ট রিসিট কার্ড জেনারেট করুন",
      en: "Generate a funny iPhone lockscreen wallpaper & kidney receipt card using a profile picture"
    },
    category: "fun",
    guide: {
      bn: "   {pn}: নিজের iPhone কার্ড বানাতে\n   {pn} @মেনশন অথবা রিপ্লাই: অন্য কারো iPhone কার্ড বানাতে",
      en: "   {pn}: Generate your own iPhone card\n   {pn} @mention or reply: Generate for someone else"
    }
  },

  langs: {
    bn: {
      success: "📱 অভিনন্দন %1! নতুন **iPhone 16 Pro Max (1TB)** হাতে চলে এসেছে! (১টি কিডনি সফলভাবে পেমেন্ট হয়েছে) 🍎😂",
      error: "× ইমেজ তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      success: "📱 Congrats %1! Your brand new **iPhone 16 Pro Max (1TB)** is here! (1 Kidney successfully paid) 🍎😂",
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
      targetID = event.senderID;
    }

    const cacheDir = path.join(__dirname, "cache");
    const imgPath = path.join(cacheDir, `iphone_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("📱", event.messageID, () => {}, true);

      const [targetName, targetAvatarUrl] = await Promise.all([
        usersData.getName(targetID),
        usersData.getAvatarUrl(targetID)
      ]);

      const res = await axios.get(targetAvatarUrl, { responseType: "arraybuffer" });
      const avatar = await loadImage(Buffer.from(res.data));

      // ক্যানভাস তৈরি (800x480)
      const canvas = createCanvas(800, 480);
      const ctx = canvas.getContext("2d");

      // টাইটেনিয়াম ডার্ক ব্যাকগ্রাউন্ড
      const bgGrad = ctx.createLinearGradient(0, 0, 800, 480);
      bgGrad.addColorStop(0, "#0f0f13");
      bgGrad.addColorStop(0.5, "#1c1c24");
      bgGrad.addColorStop(1, "#0b0b0e");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 800, 480);

      // বর্ডার
      ctx.strokeStyle = "#a1a1aa";
      ctx.lineWidth = 6;
      ctx.strokeRect(12, 12, 776, 456);

      // বাম পাশে iPhone 16 Pro Max ফ্রেম আঁকা
      const phoneX = 55, phoneY = 32, phoneW = 225, phoneH = 416;

      // ফোনের আউটার বডি (Desert Titanium)
      ctx.fillStyle = "#d4af37";
      ctx.beginPath();
      ctx.roundRect(phoneX - 5, phoneY - 5, phoneW + 10, phoneH + 10, 34);
      ctx.fill();

      // ফোনের স্ক্রিন
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(phoneX, phoneY, phoneW, phoneH, 30);
      ctx.clip();

      // ওয়ালপেপার হিসেবে ইউজারের প্রোফাইল ছবি
      ctx.drawImage(avatar, phoneX, phoneY, phoneW, phoneH);

      // ডার্ক ওভারলে যাতে লকস্ক্রিন ঘড়ি স্পষ্ট দেখা যায়
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillRect(phoneX, phoneY, phoneW, phoneH);

      // Dynamic Island
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.roundRect(phoneX + 75, phoneY + 12, 75, 20, 10);
      ctx.fill();

      // লকস্ক্রিন ঘড়ি (iOS Style)
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.font = "bold 46px Sans-Serif";
      ctx.fillText("09:41", phoneX + phoneW / 2, phoneY + 95);

      ctx.font = "13px Sans-Serif";
      ctx.fillText("Tuesday, December 15", phoneX + phoneW / 2, phoneY + 115);

      // লকস্ক্রিন নোটিফিকেশন কার্ড
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.beginPath();
      ctx.roundRect(phoneX + 12, phoneY + 290, phoneW - 24, 65, 12);
      ctx.fill();

      ctx.fillStyle = "#111111";
      ctx.font = "bold 12px Sans-Serif";
      ctx.fillText("🍎 Apple Store • এখনই", phoneX + phoneW / 2, phoneY + 312);
      ctx.font = "11px Sans-Serif";
      ctx.fillText("১টি কিডনি পেমেন্ট সফল হয়েছে!", phoneX + phoneW / 2, phoneY + 332);

      // হোম বার
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(phoneX + 72, phoneY + phoneH - 14, 80, 4, 2);
      ctx.fill();
      ctx.restore();

      // ডান পাশে Apple Official Receipt ও ডিটেইলস
      ctx.textAlign = "left";
      const rightX = 325;

      ctx.fillStyle = "#f4f4f5";
      ctx.font = "bold 28px Sans-Serif";
      ctx.fillText("🍎 iPhone 16 Pro Max", rightX, 75);

      ctx.fillStyle = "#d4af37";
      ctx.font = "bold 18px Sans-Serif";
      ctx.fillText("Desert Titanium • 1TB Storage", rightX, 105);

      // রিসিট বক্স
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      ctx.beginPath();
      ctx.roundRect(rightX, 130, 425, 235, 14);
      ctx.fill();
      ctx.strokeStyle = "#52525b";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#e4e4e7";
      ctx.font = "bold 19px Sans-Serif";
      ctx.fillText(`মালিক: ${(targetName || "Apple User").slice(0, 22)}`, rightX + 20, 170);

      ctx.fillStyle = "#a1a1aa";
      ctx.font = "17px Sans-Serif";
      ctx.fillText("মডেল: iPhone 16 Pro Max (VIP Edition)", rightX + 20, 208);
      ctx.fillText("দাম: ১,৮৫,০০০ টাকা (অথবা ১টি তাজা কিডনি)", rightX + 20, 245);

      ctx.fillStyle = "#4ade80";
      ctx.font = "bold 18px Sans-Serif";
      ctx.fillText("পেমেন্ট স্ট্যাটাস: PAID (১টি কিডনি গৃহীত ✅)", rightX + 20, 285);

      ctx.fillStyle = "#f87171";
      ctx.font = "italic 16px Sans-Serif";
      ctx.fillText("ওয়ারেন্টি: হাত থেকে পড়লেই শেষ! 🐸", rightX + 20, 325);

      // নিচের ক্যাপশন
      ctx.fillStyle = "#d4d4d8";
      ctx.font = "italic 16px Sans-Serif";
      ctx.fillText("“শো-অফ করার জন্য আয়নার সামনে সেলফি তুলতে ভুলবেন না!” 📸", rightX, 415);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", targetName || "User"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("iphone Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

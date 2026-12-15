const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");

module.exports = {
  config: {
    name: "bdid",
    aliases: ["nid", "smartcard", "idcard", "bdnid"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "ফানি বাংলাদেশ স্মার্ট NID কার্ড তৈরি করুন",
      en: "Generate a funny Bangladesh Smart NID Card"
    },
    longDescription: {
      bn: "নিজের বা মেনশন করা ব্যক্তির প্রোফাইল ছবি দিয়ে মজার বাংলাদেশ স্মার্ট আইডি কার্ড তৈরি করুন",
      en: "Create a funny parody Bangladesh Smart NID card using your or a mentioned user's profile picture"
    },
    category: "fun",
    guide: {
      bn: "   {pn}: নিজের ফানি স্মার্ট কার্ড বানাতে\n   {pn} @মেনশন অথবা রিপ্লাই: অন্য কারো কার্ড বানাতে",
      en: "   {pn}: Generate your own funny smart card\n   {pn} @mention or reply: Generate for someone else"
    }
  },

  langs: {
    bn: {
      success: "🪪 এই নাও %1-এর ব্র্যান্ড নিউ ডিজিটাল স্মার্ট কার্ড! (শুধুমাত্র ফানি প্র্যাঙ্কের জন্য) 🇧🇩😂",
      error: "× আইডি কার্ড তৈরি করতে সমস্যা হয়েছে: %1"
    },
    en: {
      success: "🪪 Here is %1's brand new Digital Smart Card! (For fun/parody only) 🇧🇩😂",
      error: "× Error generating ID card: %1"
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
    const imgPath = path.join(cacheDir, `bdid_${targetID}_${Date.now()}.png`);

    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    try {
      api.setMessageReaction("🪪", event.messageID, () => {}, true);

      const [targetName, targetAvatarUrl] = await Promise.all([
        usersData.getName(targetID),
        usersData.getAvatarUrl(targetID)
      ]);

      const res = await axios.get(targetAvatarUrl, { responseType: "arraybuffer" });
      const avatar = await loadImage(Buffer.from(res.data));

      // র‍্যান্ডম ফানি তথ্য জেনারেট
      const fathers = ["আবুল খায়ের", "মফিজ উদ্দিন", "কুদ্দুস মিয়া", "হাবিবুর রহমান", "জব্বার আলী"];
      const mothers = ["সখিনা বেগম", "জরিনা খাতুন", "আম্বিয়া বিবি", "ময়না বেগম", "কুলসুম আক্তার"];
      const addresses = [
        "গ্রাম: বাটপারপাড়া, ডাকঘর: গুলিস্তান, ঢাকা",
        "গ্রাম: সিঙ্গেলপুর, উপজেলা: টাঙ্গাইল সদর, টাঙ্গাইল",
        "গ্রাম: চাপাগঞ্জ, জেলা: নোয়াখালী",
        "গ্রাম: প্রেমনগর, উপজেলা: কক্সবাজার সদর",
        "গ্রাম: মফিজপুর, জেলা: বরিশাল"
      ];
      const bloodGroups = ["A+", "B+", "O+", "AB+", "O-", "B-"];
      const dobs = ["14 Feb 2003", "01 Apr 2002", "16 Dec 2004", "21 Feb 2001", "30 Feb 2005 (লিপ ইয়ার)"];

      const fatherName = fathers[Math.floor(Math.random() * fathers.length)];
      const motherName = mothers[Math.floor(Math.random() * mothers.length)];
      const address = addresses[Math.floor(Math.random() * addresses.length)];
      const blood = bloodGroups[Math.floor(Math.random() * bloodGroups.length)];
      const dob = dobs[Math.floor(Math.random() * dobs.length)];
      const nidNumber = `${Math.floor(100 + Math.random() * 900)} ${Math.floor(100 + Math.random() * 900)} ${Math.floor(1000 + Math.random() * 9000)}`;

      // ক্যানভাস তৈরি (850x520)
      const canvas = createCanvas(850, 520);
      const ctx = canvas.getContext("2d");

      // কার্ডের সাদা-হালকা সবুজ ব্যাকগ্রাউন্ড
      const bgGrad = ctx.createLinearGradient(0, 0, 850, 520);
      bgGrad.addColorStop(0, "#f4f9f4");
      bgGrad.addColorStop(0.5, "#ffffff");
      bgGrad.addColorStop(1, "#eaf4ea");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 850, 520);

      // কার্ডের আউটার বর্ডার
      ctx.strokeStyle = "#006a4e";
      ctx.lineWidth = 8;
      ctx.strokeRect(10, 10, 830, 500);

      // ব্যাকগ্রাউন্ড ওয়াটারমার্ক (লাল বৃত্ত)
      ctx.fillStyle = "rgba(244, 42, 65, 0.08)";
      ctx.beginPath();
      ctx.arc(460, 290, 130, 0, Math.PI * 2);
      ctx.fill();

      // উপরের হেডার বার (সবুজ ও লাল স্ট্রাইপ)
      ctx.fillStyle = "#006a4e";
      ctx.fillRect(14, 14, 822, 95);
      ctx.fillStyle = "#f42a41";
      ctx.fillRect(14, 109, 822, 8);

      // বাম পাশে বাংলাদেশের পতাকা লোগো
      ctx.fillStyle = "#006a4e";
      ctx.fillRect(35, 30, 85, 55);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.strokeRect(35, 30, 85, 55);
      ctx.fillStyle = "#f42a41";
      ctx.beginPath();
      ctx.arc(75, 57, 17, 0, Math.PI * 2);
      ctx.fill();

      // হেডার টেক্সট
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px Sans-Serif";
      ctx.textAlign = "center";
      ctx.fillText("গণপ্রজাতন্ত্রী মিম বাংলাদেশ সরকার (PARODY)", 455, 52);

      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 19px Sans-Serif";
      ctx.fillText("FUNNY SMART NATIONAL ID CARD", 455, 85);

      // বাম পাশে ইউজারের পাসপোর্ট সাইজ ছবি
      ctx.fillStyle = "#e0e0e0";
      ctx.fillRect(38, 142, 165, 195);
      ctx.drawImage(avatar, 42, 146, 157, 187);
      ctx.strokeStyle = "#006a4e";
      ctx.lineWidth = 3;
      ctx.strokeRect(38, 142, 165, 195);

      // সোনালী স্মার্ট চিপ (EMV Chip ডিজাইন)
      ctx.fillStyle = "#d4af37";
      ctx.beginPath();
      ctx.roundRect(75, 355, 85, 62, 8);
      ctx.fill();
      ctx.strokeStyle = "#8a6d1b";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(75, 386);
      ctx.lineTo(160, 386);
      ctx.moveTo(117, 355);
      ctx.lineTo(117, 417);
      ctx.stroke();

      // ডান পাশে ব্যক্তিগত তথ্যসমূহ
      ctx.textAlign = "left";
      const startX = 235;

      ctx.fillStyle = "#222222";
      ctx.font = "bold 20px Sans-Serif";
      ctx.fillText(`নাম (Name): ${(targetName || "Citizen").slice(0, 25)}`, startX, 168);

      ctx.font = "19px Sans-Serif";
      ctx.fillStyle = "#333333";
      ctx.fillText(`পিতা (Father): ${fatherName}`, startX, 208);
      ctx.fillText(`মাতা (Mother): ${motherName}`, startX, 245);

      ctx.fillStyle = "#006a4e";
      ctx.font = "bold 19px Sans-Serif";
      ctx.fillText(`জন্মতারিখ (DOB): ${dob}`, startX, 285);

      ctx.fillStyle = "#d90429";
      ctx.fillText(`রক্তের গ্রুপ (Blood): ${blood}`, startX, 322);

      // NID নম্বর হাইলাইট বক্স
      ctx.fillStyle = "rgba(0, 106, 78, 0.1)";
      ctx.fillRect(startX - 5, 342, 575, 42);
      ctx.fillStyle = "#d90429";
      ctx.font = "bold 23px Sans-Serif";
      ctx.fillText(`ID NO: ${nidNumber}`, startX + 5, 371);

      // ঠিকানা
      ctx.fillStyle = "#2b2d42";
      ctx.font = "17px Sans-Serif";
      ctx.fillText(`ঠিকানা: ${address}`, startX, 415);

      // নিচের স্বাক্ষর ও বারকোড বার
      ctx.fillStyle = "#555555";
      ctx.font = "italic 15px Sans-Serif";
      ctx.fillText("স্বাক্ষর: _______________", 45, 475);
      ctx.fillText("ইস্যু কর্তৃপক্ষ: Zynx Fun Election Commission • Not Valid Officially", 340, 475);

      fs.writeFileSync(imgPath, canvas.toBuffer("image/png"));

      return message.reply({
        body: getLang("success", targetName || "User"),
        attachment: fs.createReadStream(imgPath)
      }, () => {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
        if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      });

    } catch (err) {
      console.error("bdid Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
      return message.reply(getLang("error", err.message));
    }
  }
};

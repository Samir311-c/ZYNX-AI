module.exports = {
  config: {
    name: "ipck",
    aliases: ["fakeip", "ipcheck", "trackip", "hackip"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "বন্ধুদের সাথে ফানি ফেক আইপি ট্র্যাকার প্র্যাঙ্ক করুন",
      en: "Prank friends with a funny fake IP tracker"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে কাল্পনিক আইপি অ্যাড্রেস, লোকেশন ও মজার ডিভাইস ইনফো দেখান",
      en: "Mention or reply to someone to show a hilarious fake IP address, location, and device status"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "❌ আরে ভাই, কার আইপি ট্র্যাক করবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🕵️‍♂️💻",
      scanning: "🛰️ স্যাটেলাইট কানেক্ট হচ্ছে... টার্গেটের আইপি স্ক্যান করা হচ্ছে, অপেক্ষা করুন...",
      result: "💻 𝐅𝐀𝐊𝐄 𝐈𝐏 𝐓𝐑𝐀𝐂𝐊𝐄𝐑 𝐑𝐄𝐏𝐎𝐑𝐓 💻\n\n🎯 টার্গেট: %1\n🌐 আইপি অ্যাড্রেস: %2\n📍 বর্তমান লোকেশন: %3\n📡 WiFi নাম: %4\n📱 ডিভাইস: %5\n🔋 ব্যাটারি হেলথ: %6\n📂 সিক্রেট ফোল্ডার: %7\n\n⚠️ বিঃদ্রঃ এটি ১০০% ফানি প্র্যাঙ্ক রিপোর্ট! 🐸😂"
    },
    en: {
      noMention: "❌ Please @mention someone or reply to their message to trace! 🕵️‍♂️💻",
      scanning: "🛰️ Connecting to satellite... Scanning target IP, please wait...",
      result: "💻 𝐅𝐀𝐊𝐄 𝐈𝐏 𝐓𝐑𝐀𝐂𝐊𝐄𝐑 𝐑𝐄𝐏𝐎𝐑𝐓 💻\n\n🎯 Target: %1\n🌐 IP Address: %2\n📍 Location: %3\n📡 WiFi Name: %4\n📱 Device: %5\n🔋 Battery Health: %6\n📂 Secret Folder: %7\n\n⚠️ Note: 100% fake prank report! 🐸😂"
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

    const targetName = await usersData.getName(targetID);
    api.setMessageReaction("🛰️", event.messageID, () => {}, true);

    const scanMsg = await message.reply(getLang("scanning"));

    // র‍্যান্ডম ফানি ও কাল্পনিক ডেটা
    const fakeIP = `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    const locations = [
      "গুলিস্তান আন্ডারপাস, ৩নং পিলারের চিপা 🏙️",
      "মঙ্গল গ্রহ, উত্তর পাড়া 🚀",
      "পাশের বাড়ির ছাদের পানির ট্যাংকির নিচে 🏠",
      "সিঙ্গেলপুর সদর, ব্রেকআপ রোড 💔",
      "বাটপারগঞ্জ, চাপা বাজার 🐸"
    ];
    const wifis = [
      "পাশের বাসার চুরি করা WiFi 📡",
      "আব্বার হটস্পট (পাসওয়ার্ড: 12345678) 📱",
      "ফ্রি রেলওয়ে স্টেশন WiFi 🚂",
      "বাঁশবাগান 5G নেটওয়ার্ক 🎋"
    ];
    const devices = [
      "Symphony বাটন ফোন (Android 2.3) 📞",
      "কিস্তিতে কেনা iPhone 16 Pro Max 🍏",
      "ডিসপ্লে ফাটা Walton প্রো 🔨",
      "নোকিয়া ১১০০ (অমর ফোন) 🧱"
    ];
    const batteries = [
      "২% (চার্জার খুঁজে পাচ্ছে না) 🪫",
      "৯৯% (কিন্তু চার্জার খুললেই ৫% হয়ে যায়) ⚡",
      "ব্যাটারি ফুলে কলাগাছ হয়ে আছে 🍌"
    ];
    const folders = [
      "ক্রাশের_ছবি_গোপন.zip (৪৫ GB) 📁",
      "এক্সের_কান্নার_ভয়েস.mp3 😭",
      "পরীক্ষায়_ফেল_করার_বাহানা.pdf 📄",
      "খালি ফোল্ডার (কিছুই নাই গরিব) 🐸"
    ];

    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    setTimeout(() => {
      if (scanMsg && scanMsg.messageID) {
        api.unsendMessage(scanMsg.messageID);
      }

      api.setMessageReaction("✅", event.messageID, () => {}, true);

      return message.reply({
        body: getLang(
          "result",
          targetName || "Target",
          fakeIP,
          pick(locations),
          pick(wifis),
          pick(devices),
          pick(batteries),
          pick(folders)
        ),
        mentions: [
          {
            tag: targetName || "Target",
            id: targetID
          }
        ]
      });
    }, 2500);
  }
};

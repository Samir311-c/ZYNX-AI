module.exports = {
  config: {
    name: "gali",
    aliases: ["boka", "pachao", "savage", "roast2"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ফানি ও কড়া বকা/রোস্ট দিন",
      en: "Send a funny savage roast/scolding by mentioning someone"
    },
    longDescription: {
      bn: "গ্রুপের কাউকে মেনশন বা রিপ্লাই দিয়ে অশ্লীলতা ছাড়াই মজার দেশি রোস্ট ডায়ালগ পাঠান",
      en: "Mention or reply to someone to send funny Bengali savage roasts without profanity"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "❌ আরে ভাই, কাকে বকা দেবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🗣️🔥",
      selfMention: "🐸 নিজেকেই নিজে বকা দেবেন নাকি? অন্য কাউকে মেনশন দিন!",
      galiMsg: "🗣️ 𝐒𝐀𝐕𝐀𝐆𝐄 𝐁𝐎𝐊𝐀 𝐃𝐄𝐋𝐈𝐕𝐄𝐑𝐘 🗣️\n\n👉 ওই %1!\n💬 %2\n\n— পাঠিয়েছে: %3 🔥🐸"
    },
    en: {
      noMention: "❌ Please @mention someone or reply to their message! 🗣️🔥",
      selfMention: "🐸 Don't tag yourself! Mention someone else.",
      galiMsg: "🗣️ 𝐒𝐀𝐕𝐀𝐆𝐄 𝐑𝐎𝐀𝐒𝐓 𝐃𝐄𝐋𝐈𝐕𝐄𝐑𝐘 🗣️\n\n👉 Hey %1!\n💬 %2\n\n— Sent by: %3 🔥🐸"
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

    const dialogues = [
      "ওরে আস্ত বলদ! তোর মাথার ভেতর কি ঘিলুর বদলে ভুসি ভরা আছে? 🐮🐸",
      "তুই একটা চলন্ত কার্টুন! তোকে দেখলে বাচ্চারাও ভয় পেয়ে ভাত খেয়ে নেয়! 🤡😂",
      "ওরে টিনের চশমা পরা বিজ্ঞানী! তোর বুদ্ধি হাঁটুর নিচে থাকে নাকি? 👓💀",
      "তুই এমন এক নমুনা, যে চামচ দিয়ে সমুদ্র সেঁচার প্ল্যান করে! 🥄🌊",
      "ওরে বাটপারের সর্দার! তোর চাপা শুনলে মরা মানুষও কবর থেকে উঠে দৌড় দেবে! 🏃‍♂️💨",
      "তোর চেয়ে পাড়ার নেড়ি কুত্তারও সম্মান বেশি, অন্তত সে অকারণে ঘেউ ঘেউ করে না! 🐕🔥",
      "ওরে ডিজিটাল গাধা! ফোনের চার্জ শেষ হলে তুই কি চার্জার মুখে দিয়ে চুষিস? 🔌😂",
      "তুই গ্রুপে আসলে নেটওয়ার্কও লজ্জায় স্লো হয়ে যায়! একটু কম পণ্ডিতি কর! 📶🐸",
      "ওরে আলুর দম! তোর চেহারা দেখলে আয়নাও ফেটে চৌচির হয়ে যায়! 🪞💥",
      "তোর কথা শুনলে মনে হয়, বাঁশবাগানে বসে শিয়াল হুক্কা হুয়া ডাকছে! 🦊🎋"
    ];

    const randomDialogue = dialogues[Math.floor(Math.random() * dialogues.length)];

    const [senderName, targetName] = await Promise.all([
      usersData.getName(senderID),
      usersData.getName(targetID)
    ]);

    api.setMessageReaction("🔥", event.messageID, () => {}, true);

    return message.reply({
      body: getLang("galiMsg", targetName || "বন্ধু", randomDialogue, senderName || "Someone"),
      mentions: [
        {
          tag: targetName || "বন্ধু",
          id: targetID
        }
      ]
    });
  }
};

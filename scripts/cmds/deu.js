module.exports = {
  config: {
    name: "deu",
    aliases: ["tipi", "deutmrta", "press"],
    version: "1.1",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ফানি ডাবল-মিনিং প্র্যাঙ্ক ডায়ালগ দিন",
      en: "Send a funny double-meaning prank dialogue by mentioning someone"
    },
    longDescription: {
      bn: "গ্রুপের কাউকে মেনশন বা রিপ্লাই দিয়ে মজার ডার্ক-টুইস্ট ডায়ালগ পাঠান",
      en: "Mention or reply to someone to send a funny plot-twist prank dialogue"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "❌ আরে ভাই, কারটা টিপবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🌚👉",
      selfMention: "🐸 নিজেরটা নিজে টিপলে মজা কই? অন্য কাউকে মেনশন দিন!",
      prankMsg: "🌚 𝐃𝐀𝐑𝐊 𝐓𝐖𝐈𝐒𝐓 𝐏𝐑𝐀𝐍𝐊 🌚\n\n👉 ওই %1!\n💬 %2\n\n— বলছে: %3 🌚😂"
    },
    en: {
      noMention: "❌ Please @mention someone or reply to their message! 🌚👉",
      selfMention: "🐸 Don't tag yourself! Mention someone else.",
      prankMsg: "🌚 𝐃𝐀𝐑𝐊 𝐓𝐖𝐈𝐒𝐓 𝐏𝐑𝐀𝐍𝐊 🌚\n\n👉 Hey %1!\n💬 %2\n\n— From: %3 🌚😂"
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

    const twists = [
      "দেও দুদু টিপি তোমার... হাতে থাকা গরুর দুধের প্যাকেটটা অনেকক্ষণ ধরে ফুলে আছে! 🥛🌚",
      "দেও তোমারটা একটু টিপি... অনেকক্ষণ ধরে ফোনের পাওয়ার বাটনটা জ্যাম হয়ে আছে মনে হয়! 📱🌚",
      "দেও তোমারটা একটু টিপি... চিপসের প্যাকেটটা ফুলে আছে, পটাস করে ফাটাই! 🥔💥🌚",
      "দেও তোমারটা একটু টিপি... নাকটা একদম পাকা টমেটোর মতো লাল হয়ে আছে! 👃🍅🌚",
      "দেও তোমারটা একটু টিপি... কলিং বেলটা বাজছে কি না একটু চেক করি! 🔔🌚",
      "দেও তোমারটা একটু টিপি... গাল দুটো একদম রসগোল্লার মতো ফুলে আছে! 🍡🤏🌚",
      "দেও তোমারটা একটু টিপি... মাউসের লেফট বাটনটা ক্লিক হচ্ছে কি না দেখি! 🖱️🌚",
      "দেও তোমারটা একটু টিপি... মাথার ব্যথাটা একটু টিপে দিলে আরাম পাবে! 💆‍♂️🌚",
      "দেও তোমারটা একটু টিপি... ল্যাপটপের স্পেসবারটা ঠিকমতো কাজ করে কি না দেখি! ⌨️🌚"
    ];

    const randomTwist = twists[Math.floor(Math.random() * twists.length)];

    const [senderName, targetName] = await Promise.all([
      usersData.getName(senderID),
      usersData.getName(targetID)
    ]);

    api.setMessageReaction("🌚", event.messageID, () => {}, true);

    return message.reply({
      body: getLang("prankMsg", targetName || "বন্ধু", randomTwist, senderName || "Someone"),
      mentions: [
        {
          tag: targetName || "বন্ধু",
          id: targetID
        }
      ]
    });
  }
};

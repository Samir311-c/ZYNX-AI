module.exports = {
  config: {
    name: "asokori",
    aliases: ["ashokori", "asokhele", "cholo", "letsdo"],
    version: "1.2",
    author: "Ry Samir",
    countDown: 5,
    role: 2,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ডার্ক ও ফানি 'আসো করি' ইনভাইট দিন",
      en: "Send a dark & funny 'Aso Kori' challenge/invite by mentioning someone"
    },
    longDescription: {
      bn: "গ্রুপের কাউকে মেনশন বা রিপ্লাই দিয়ে ডার্ক হিউমার ও স্যাভেজ 'আসো করি' ডায়ালগ পাঠান",
      en: "Mention or reply to someone to send dark humor & savage 'Aso Kori' dialogues"
    },
    category: "fun",
    guide: {
      bn: "   {pn} @মেনশন অথবা কারো মেসেজে রিপ্লাই দিয়ে ব্যবহার করুন",
      en: "   {pn} @mention or reply to someone's message to use"
    }
  },

  langs: {
    bn: {
      noMention: "❌ আরে ভাই, কাকে অন্ধকারে ডাকবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🌚👀",
      selfMention: "🌚 নিজেকেই নিজে ডাকছেন? আয়নার সামনে গিয়ে আলো নিভিয়ে দাঁড়ান!",
      inviteMsg: "🌚 𝐃𝐀𝐑𝐊 𝐈𝐍𝐕𝐈𝐓𝐀𝐓𝐈𝐎𝐍 🌚\n\n👉 ওই %1!\n💬 %2\n\n— ডাকছে: %3 🌚🔥"
    },
    en: {
      noMention: "❌ Please @mention someone or reply to their message! 🌚👀",
      selfMention: "🌚 Calling yourself in the dark? Go stand in front of a mirror!",
      inviteMsg: "🌚 𝐃𝐀𝐑𝐊 𝐈𝐍𝐕𝐈𝐓𝐀𝐓𝐈𝐎𝐍 🌚\n\n👉 Hey %1!\n💬 %2\n\n— Invited by: %3 🌚🔥"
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
      "আসো করি... লোডশেডিংয়ের অপেক্ষা! কারেন্ট গেলেই আসল খেলা শুরু হবে 🌚🕯️",
      "আসো করি... চিপায় গিয়ে গভীর গবেষণা! ভয় পেয়ো না, কেউ জানবে না 🌚🤫",
      "আসো করি... বাসর রাতের রিহার্সাল! বিয়ের আগেই প্র্যাকটিস থাকা ভালো 🌚🛏️",
      "আসো করি... লুকোচুরি! তুমি অন্ধকারে লুকাবে, আর আমি টর্চ ছাড়াই খুঁজে নেব 🌚🔦",
      "আসো করি... তোমার এক্স-এর নামে গীবত! মনটা হালকা হয়ে যাবে 💀🔥",
      "আসো করি... মাঝরাতে ভূতের গল্প! ভয় পেয়ে জড়িয়ে ধরলে কিন্তু আমার দোষ নেই 🌚👻",
      "আসো করি... সিঙ্গেল জীবনের শোকসভা! দুজনে মিলে বালিশ ভিজিয়ে কান্না করি 💀😭",
      "আসো করি... ফ্রি ফায়ারে ১v১ কাস্টম! হারলে কিন্তু সারাজীবন গোলামি করতে হবে 🎮😈",
      "আসো করি... তোমার ভবিষ্যতের জানাজা! কারণ তোমার যা চালচলন, তাতে কপালে শনি আছে ⚰️😂",
      "আসো করি... দরজা বন্ধ করে লুডু! গুটি কাটা পড়লে কিন্তু চিল্লানো যাবে না 🌚🎲",
      "আসো করি... গ্রুপের অ্যাডমিনকে ব্ল্যাকমেইল! স্ক্রিনশট সব রেডি আছে 😈📸",
      "আসো করি... কিডনি বেচার প্ল্যান! আইফোন কেনার এটাই একমাত্র শর্টকাট 🏥🔪"
    ];

    const randomDialogue = dialogues[Math.floor(Math.random() * dialogues.length)];

    const [senderName, targetName] = await Promise.all([
      usersData.getName(senderID),
      usersData.getName(targetID)
    ]);

    api.setMessageReaction("🌚", event.messageID, () => {}, true);

    return message.reply({
      body: getLang("inviteMsg", targetName || "বন্ধু", randomDialogue, senderName || "Someone"),
      mentions: [
        {
          tag: targetName || "বন্ধু",
          id: targetID
        }
      ]
    });
  }
};

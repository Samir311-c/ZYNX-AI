module.exports = {
  config: {
    name: "asho",
    aliases: ["patkhet", "patkhata", "ashopat"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 2,
    shortDescription: {
      bn: "কাউকে মেনশন দিয়ে ফানি পাট ক্ষেত প্র্যাঙ্ক ডায়ালগ দিন",
      en: "Send a funny plot-twist prank dialogue by mentioning someone"
    },
    longDescription: {
      bn: "গ্রুপের কাউকে মেনশন বা রিপ্লাই দিয়ে মজার ডার্ক-টুইস্ট পাট ক্ষেত ডায়ালগ পাঠান",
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
      noMention: "❌ আরে ভাই, কাকে নিয়ে পাট ক্ষেতে যাবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন! 🌿🐸",
      selfMention: "🐸 একলা একলা পাট ক্ষেতে গিয়ে কী করবেন? অন্য কাউকে মেনশন দিন!",
      prankMsg: "🌿 𝐏𝐋𝐎𝐓 𝐓𝐖𝐈𝐒𝐓 𝐏𝐑𝐀𝐍𝐊 🌿\n\n👉 ওই %1!\n💬 %2\n\n— বলছে: %3 🌚😂"
    },
    en: {
      noMention: "❌ Please @mention someone or reply to their message! 🌿🐸",
      selfMention: "🐸 Don't tag yourself! Mention someone else.",
      prankMsg: "🌿 𝐏𝐋𝐎𝐓 𝐓𝐖𝐈𝐒𝐓 𝐏𝐑𝐀𝐍𝐊 🌿\n\n👉 Hey %1!\n💬 %2\n\n— From: %3 🌚😂"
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
      "আসো পাট ক্ষেতে গিয়া করি... কনডম পরে ডগি Style. A Chud bo ! 💦🌚",
      "আসো পাট ক্ষেতে গিয়া করি... Khata nia dhukabo 20 bar ! 🌾💪🌚",
      "আসো পাট ক্ষেতে গিয়া করি... X hamsteraa videobanamu 2 ta! 📱📸🌚",
      "আসো পাট ক্ষেতে গিয়া করি... link vairal hoba 1ta! 🏃‍♂️💨🌚",
      "আসো পাট ক্ষেতে গিয়া করি... Chudta chudta rokto bar kora dibo bar bar🥜🌬️🌚",
      "আসো পাট ক্ষেতে গিয়া করি... jora jora chudbo moja paba besi! 🦟💉🌚"
    ];

    const randomDialogue = dialogues[Math.floor(Math.random() * dialogues.length)];

    const [senderName, targetName] = await Promise.all([
      usersData.getName(senderID),
      usersData.getName(targetID)
    ]);

    api.setMessageReaction("🌿", event.messageID, () => {}, true);

    return message.reply({
      body: getLang("prankMsg", targetName || "বন্ধু", randomDialogue, senderName || "Someone"),
      mentions: [
        {
          tag: targetName || "বন্ধু",
          id: targetID
        }
      ]
    });
  }
};

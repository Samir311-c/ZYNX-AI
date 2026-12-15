module.exports = {
  config: {
    name: "move",
    aliases: ["englishorspanish", "freeze", "statue"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "ভাইরাল 'English or Spanish' ফ্রিজ প্র্যাঙ্ক গেম খেলুন",
      en: "Play the viral 'English or Spanish' freeze prank game"
    },
    longDescription: {
      bn: "গ্রুপে সবাইকে স্ট্যাচু করে দিন—যে সবার আগে মেসেজ দেবে সেই ধরা পড়বে!",
      en: "Freeze the whole group—the first person to send a message loses!"
    },
    category: "fun",
    guide: {
      bn: "   {pn}: গ্রুপে ফ্রিজ গেম শুরু করতে",
      en: "   {pn}: Start the freeze game in the group"
    }
  },

  langs: {
    bn: {
      alreadyActive: "⚠️ এই গ্রুপে ইতিমধ্যেই একটি ফ্রিজ গেম চলছে! নড়াচড়া বন্ধ রাখুন... 🗿",
      startMsg: "🛑 𝐄𝐍𝐆𝐋𝐈𝐒𝐇 𝐎𝐑 𝐒𝐏𝐀𝐍𝐈𝐒𝐇? 🛑\n\n🗿 **যে সবার আগে নড়বে (মেসেজ দেবে), সে-ই আসল পাগল/গাধা!** 🐸\n\n⏳ ৩০ সেকেন্ডের জন্য সবাই স্ট্যাচু হয়ে যান... টাইপ করলেই ধরা!",
      caughtMsg: "📸 𝐂𝐀𝐔𝐆𝐇𝐓 𝐈𝐍 𝟒𝐊! 📸\n\n😂 আরে! **%1** সবার আগে নড়ে ফেলেছে!\n🐸 প্রমাণ হয়ে গেল %1-ই গ্রুপের সবচেয়ে অস্থির পাবলিক!",
      timeoutMsg: "👏 𝐖𝐎𝐖! ৩০ সেকেন্ড পার হয়ে গেছে, কেউ নড়েনি! সবাই আসল স্ট্যাচু 🗿🔥"
    },
    en: {
      alreadyActive: "⚠️ A freeze game is already active in this group! Don't move... 🗿",
      startMsg: "🛑 𝐄𝐍𝐆𝐋𝐈𝐒𝐇 𝐎𝐑 𝐒𝐏𝐀𝐍𝐈𝐒𝐇? 🛑\n\n🗿 **Whoever moves first (sends a message) loses!** 🐸\n\n⏳ Freeze for 30 seconds... Anyone who types gets caught!",
      caughtMsg: "📸 𝐂𝐀𝐔𝐆𝐇𝐓 𝐈𝐍 𝟒𝐊! 📸\n\n😂 Ayo! **%1** moved first!\n🐸 Caught red-handed!",
      timeoutMsg: "👏 𝐖𝐎𝐖! 30 seconds passed and nobody moved! True statues 🗿🔥"
    }
  },

  onStart: async function ({ api, event, message, getLang }) {
    const threadID = event.threadID;

    if (!global.freezeGames) global.freezeGames = new Map();

    if (global.freezeGames.has(threadID)) {
      return message.reply(getLang("alreadyActive"));
    }

    api.setMessageReaction("🗿", event.messageID, () => {}, true);

    const timer = setTimeout(() => {
      if (global.freezeGames.has(threadID)) {
        global.freezeGames.delete(threadID);
        message.send(getLang("timeoutMsg"));
      }
    }, 30000); // ৩০ সেকেন্ডের টাইমার

    global.freezeGames.set(threadID, {
      starterID: event.senderID,
      timer
    });

    return message.reply(getLang("startMsg"));
  },

  onChat: async function ({ api, event, message, usersData, getLang }) {
    const threadID = event.threadID;
    if (!global.freezeGames || !global.freezeGames.has(threadID)) return;

    // বটের নিজের মেসেজ ইগনোর করা
    if (event.senderID === api.getCurrentUserID()) return;

    const gameData = global.freezeGames.get(threadID);
    clearTimeout(gameData.timer);
    global.freezeGames.delete(threadID);

    const moverName = await usersData.getName(event.senderID);
    api.setMessageReaction("😂", event.messageID, () => {}, true);

    return message.reply(getLang("caughtMsg", moverName || "Someone"));
  }
};

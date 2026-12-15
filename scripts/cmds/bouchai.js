module.exports = {
  config: {
    name: "bouchai",
    aliases: ["bou", "patrichai", "wifechai"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Fun Random Bride Matchmaking Command in Group"
    },
    category: "fun",
    guide: {
      en: "{pn} - Find a random bride from the group\n"
        + "{pn} @mention - Matchmake someone with a random bride"
    }
  },

  onStart: async function ({ message, event, usersData, api }) {
    const { senderID, threadID, mentions } = event;
    const groomID = Object.keys(mentions)[0] || senderID;

    try {
      const threadInfo = await api.getThreadInfo(threadID);
      const participantIDs = threadInfo.participantIDs || [];
      const botID = api.getCurrentUserID();

      // Filter out the groom and the bot itself
      const candidates = participantIDs.filter(id => id !== groomID && id !== botID);

      if (candidates.length === 0) {
        return message.reply("❌ এই গ্রুপে বউ বানানোর মতো আর কোনো মেম্বার খুঁজে পাওয়া যায়নি!");
      }

      const brideID = candidates[Math.floor(Math.random() * candidates.length)];

      const groomData = await usersData.get(groomID);
      const brideData = await usersData.get(brideID);

      const groomName = groomData.name || "জামাই";
      const brideName = brideData.name || "বউ";

      const qualities = [
        "ম্যাগি নুডুলস ছাড়া আর কিছু রান্না করতে পারে না 🍜",
        "দিনে ১৫ ঘণ্টা ঘুমানোর বিশ্ব রেকর্ডধারী 😴",
        "কথায় কথায় ঝগড়া করার ব্ল্যাক বেল্ট চ্যাম্পিয়ন 🥋",
        "রাত ২টার সময় ফুচকা খাওয়ার আবদার করে 🌶️",
        "শপিং মলে গেলে জামাইয়ের পকেট খালি করার এক্সপার্ট 🛍️",
        "খুবই লক্ষ্মী ও গ্রুপের সবার প্রিয় মানুষ 🌸"
      ];

      const menus = [
        "কাচ্চি বিরিয়ানি ও বোরহানি 🍖",
        "ফুচকা, চটপটি ও ঝালমুড়ি 🌶️",
        "চাইনিজ সেট মেন্যু ও কোল্ড ড্রিংকস 🥡",
        "গরুর মাংস ও ভুনা খিচুড়ি 🍲",
        "শুধু পানি আর বাতাস 💨"
      ];

      const compatibility = Math.floor(Math.random() * 41) + 60; // 60% to 100%
      const denmohor = (Math.floor(Math.random() * 50) + 10) * 10000;
      const randomQuality = qualities[Math.floor(Math.random() * qualities.length)];
      const randomMenu = menus[Math.floor(Math.random() * menus.length)];

      return message.reply({
        body:
          `💍 𝐆𝐑𝐎𝐔𝐏 𝐌𝐀𝐓𝐂𝐇𝐌𝐀𝐊𝐈𝐍𝐆 𝐀𝐆𝐄𝐍𝐂𝐘 💍\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `🤵 𝐏𝐚𝐭𝐫𝐨 (জামাই): **${groomName}**\n` +
          `👰 𝐏𝐚𝐭𝐫𝐢 (বউ): **${brideName}**\n\n` +
          `✨ বউয়ের বিশেষ গুণ: ${randomQuality}\n` +
          `💖 জুটির মিল: **${compatibility}%**\n` +
          `💰 দেনমোহর: ${denmohor.toLocaleString()} টাকা\n` +
          `🍽️ বিয়ের মেন্যু: ${randomMenu}\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `🎉 অভিনন্দন! গ্রুপের সবাইকে দাওয়াত দিতে ভুলো না যেন!`,
        mentions: [
          { tag: groomName, id: groomID },
          { tag: brideName, id: brideID }
        ]
      });

    } catch (error) {
      console.error("BouChai Error:", error);
      return message.reply("❌ ম্যাচমেকিং করতে সমস্যা হয়েছে! কমান্ডটি কোনো মেসেঞ্জার গ্রুপে ব্যবহার করো।");
    }
  }
};

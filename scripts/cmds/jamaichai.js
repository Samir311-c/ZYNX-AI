module.exports = {
  config: {
    name: "jamaichai",
    aliases: ["jamai", "borchai", "biyeshadi"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Fun Random Groom Matchmaking Command in Group"
    },
    category: "fun",
    guide: {
      en: "{pn} - Find a random groom from the group\n"
        + "{pn} @mention - Matchmake someone with a random groom"
    }
  },

  onStart: async function ({ message, event, threadsData, usersData, api }) {
    const { senderID, threadID, mentions } = event;
    const brideID = Object.keys(mentions)[0] || senderID;

    try {
      const threadInfo = await api.getThreadInfo(threadID);
      const participantIDs = threadInfo.participantIDs || [];
      const botID = api.getCurrentUserID();

      // Filter out the bride and the bot itself
      const candidates = participantIDs.filter(id => id !== brideID && id !== botID);

      if (candidates.length === 0) {
        return message.reply("❌ এই গ্রুপে জামাই বানানোর মতো আর কোনো মেম্বার খুঁজে পাওয়া যায়নি!");
      }

      const groomID = candidates[Math.floor(Math.random() * candidates.length)];

      const brideData = await usersData.get(brideID);
      const groomData = await usersData.get(groomID);

      const brideName = brideData.name || "কনে";
      const groomName = groomData.name || "জামাই";

      const professions = [
        "গ্রুপের বেকার এডমিন 🛋️",
        "দিনে ১০ বার চা খাওয়া ব্যবসায়ী ☕",
        "রাত জেগে মেসেঞ্জারে চ্যাট করা ফ্রিল্যান্সার 💻",
        "ফ্রি ফায়ার/পাবজি প্রো প্লেয়ার 🎮",
        "বিকাশে ১২ টাকা থাকা কোটিপতি 💸",
        "মামার হোটেলের ভিআইপি কাস্টমার 🍛"
      ];

      const menus = [
        "কাচ্চি বিরিয়ানি ও বোরহানি 🍖",
        "সাদা ভাত আর আলু ভর্তা 🥔",
        "ফুচকা ও ঝালমুড়ি 🌶️",
        "গরুর মাংস ও খিচুড়ি 🍲",
        "শুধু পানি আর বাতাস 💨"
      ];

      const compatibility = Math.floor(Math.random() * 41) + 60; // 60% to 100%
      const denmohor = (Math.floor(Math.random() * 50) + 10) * 10000;
      const randomProf = professions[Math.floor(Math.random() * professions.length)];
      const randomMenu = menus[Math.floor(Math.random() * menus.length)];

      return message.reply({
        body:
          `💍 𝐆𝐑𝐎𝐔𝐏 𝐌𝐀𝐓𝐂𝐇𝐌𝐀𝐊𝐈𝐍𝐆 𝐀𝐆𝐄𝐍𝐂𝐘 💍\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `👰 𝐩𝐚𝐭𝐫𝐢 (কনে): **${brideName}**\n` +
          `🤵 𝐩𝐚𝐭𝐫𝐨 (জামাই): **${groomName}**\n\n` +
          `💼 জামাইয়ের পেশা: ${randomProf}\n` +
          `💖 জুটির মিল: **${compatibility}%**\n` +
          `💰 দেনমোহর: ${denmohor.toLocaleString()} টাকা\n` +
          `🍽️ বিয়ের মেন্যু: ${randomMenu}\n` +
          `━━━━━━━━━━━━━━━━━━━━━━\n` +
          `🎉 অভিনন্দন! গ্রুপের সবাইকে দাওয়াত দিতে ভুলো না যেন!`,
        mentions: [
          { tag: brideName, id: brideID },
          { tag: groomName, id: groomID }
        ]
      });

    } catch (error) {
      console.error("JamaiChai Error:", error);
      return message.reply("❌ ম্যাচমেকিং করতে সমস্যা হয়েছে! কমান্ডটি কোনো মেসেঞ্জার গ্রুপে ব্যবহার করো।");
    }
  }
};

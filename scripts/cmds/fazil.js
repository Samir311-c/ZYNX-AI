module.exports = {
  config: {
    name: "fazil",
    aliases: ["fajil", "dustu", "naughty"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Fun Fazil (Naughtiness & Mischief) Meter Command"
    },
    category: "fun",
    guide: {
      en: "{pn} - Check your own Fazil level\n"
        + "{pn} @mention - Check how Fazil a friend is"
    }
  },

  onStart: async function ({ message, event, usersData }) {
    const { senderID, mentions, messageReply } = event;
    let targetID = Object.keys(mentions)[0];

    if (!targetID && messageReply) {
      targetID = messageReply.senderID;
    }
    if (!targetID) {
      targetID = senderID;
    }

    const targetData = await usersData.get(targetID);
    const targetName = targetData.name || "User";

    // Generate random percentage 1% to 100%
    const percent = Math.floor(Math.random() * 100) + 1;

    // Progress Bar
    const filled = Math.round(percent / 10);
    const bar = "😈".repeat(filled) + "⬜".repeat(10 - filled);

    let title = "";
    let comment = "";

    if (percent <= 20) {
      title = "😇 একদম ভদ্র ও মাটির মানুষ";
      comment = "তুমি তো দেখি দুধে ধোয়া তুলসী পাতা! গ্রুপের সবচেয়ে শান্তশিষ্ট মেম্বার। 🌸";
    } else if (percent <= 50) {
      title = "🙂 মোটামুটি ভালো, তবে ভেতরে ভেজাল আছে";
      comment = "উপরে উপরে ভদ্র সাজলেও সুযোগ পেলে ঠিকই ফাজলামি করো! 👀";
    } else if (percent <= 80) {
      title = "😜 পাকা ফাজিল (Pro Level)";
      comment = "গ্রুপের অর্ধেক অশান্তির মূল কারণ তুমি! তোমাকে সামলানো এডমিনদের পক্ষেও কঠিন! 😂";
    } else {
      title = "😈 ইন্টারন্যাশনাল ফাজিলের সর্দার (100% Pure)";
      comment = "বাপরে বাপ! তোমার ফাজলামির জ্বালায় তো শয়তানও রিজাইন দিয়ে চলে গেছে! 🚨🔥";
    }

    return message.reply({
      body:
        `😈 𝐅𝐀𝐙𝐈𝐋 & 𝐃𝐔𝐒𝐓𝐔𝐌𝐈 𝐌𝐄𝐓𝐄𝐑 😈\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `👤 নাম: **${targetName}**\n` +
        `📊 ফাজলামির মাত্রা: **${percent}%**\n` +
        `[${bar}]\n` +
        `🏷️ উপাধি: ${title}\n` +
        `💬 মন্তব্য: ${comment}`,
      mentions: [
        {
          tag: targetName,
          id: targetID
        }
      ]
    });
  }
};

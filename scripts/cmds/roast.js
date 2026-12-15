module.exports = {
  config: {
    name: "roast",
    aliases: ["burn", "insult", "savage"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Fun Savage Bangla Roast Command for Friends"
    },
    category: "fun",
    guide: {
      en: "{pn} @mention - Roast a friend in the group\n"
        + "{pn} (reply to a message) - Roast the sender of the replied message"
    }
  },

  onStart: async function ({ message, event, usersData }) {
    const { senderID, mentions, messageReply } = event;
    let targetID = Object.keys(mentions)[0];

    if (!targetID && messageReply) {
      targetID = messageReply.senderID;
    }

    if (!targetID) {
      return message.reply("⚠️ কাকে রোস্ট করতে চাও তাকে মেনশন করো অথবা তার মেসেজে রিপ্লাই দাও! যেমন: `roast @user`");
    }

    if (targetID === senderID) {
      return message.reply("😂 নিজের রোস্ট নিজেই শুনতে চাও? আয়নায় গিয়ে নিজের চেহারাটা একবার দেখো, ওটাই সেরা রোস্ট!");
    }

    const targetData = await usersData.get(targetID);
    const targetName = targetData.name || "বন্ধু";

    const roasts = [
      `🔥 **${targetName}**, তোমার ব্রেইনটা একদম ব্র্যান্ড নিউ! কারণ তুমি আজ পর্যন্ত ওটা কখনো ব্যবহারই করোনি! 🧠✨`,
      `🔥 **${targetName}**, তোমাকে দেখলে মনে হয় সৃষ্টিকর্তা তোমাকে বানানোর সময় 'Skip' বাটনে চাপ দিয়েছিলেন! 😂`,
      `🔥 **${targetName}**, তোমার পকেটে থাকে ১২ টাকা, আর ফেসবুকে ভাব নাও যেন তুমি এলন মাস্কের চাচাতো ভাই! 💸😎`,
      `🔥 **${targetName}**, তুমি গ্রুপে মেসেজ দিলে নেটওয়ার্কও লজ্জায় 2G হয়ে যায়! 📶💀`,
      `🔥 **${targetName}**, তোমার চেহারাটা এতই ইউনিক যে, Google Lens দিয়ে সার্চ দিলেও ওটা 'Error 404: Not Found' দেখায়! 🔍🤣`,
      `🔥 **${targetName}**, তুমি যদি কখনো সমুদ্রে পড়ে যাও, হাঙরও তোমাকে দেখে বলবে— "ভাই, আজকে আমার রোজা!" 🦈🚫`,
      `🔥 **${targetName}**, তোমার বুদ্ধি এতই কম যে, তুমি চার্জার ছাড়া মোবাইল চার্জ দেওয়ার টিউটোরিয়াল ইউটিউবে সার্চ দাও! 🔌🤡`,
      `🔥 **${targetName}**, গ্রুপে তুমি ঠিক বিরিয়ানির এলাচের মতো—কেউ চায় না, তবুও মাঝখানে এসে মুখের স্বাদ নষ্ট করে দাও! 🍛🤢`,
      `🔥 **${targetName}**, তোমার ক্রাশ তোমাকে 'ভাইয়া' বা 'আপু' বলে ডাকে না, সরাসরি 'ব্লক' মেরে শান্তি পায়! 💔🚫`,
      `🔥 **${targetName}**, তুমি কথা বললে মনে হয় তোমার মুখ দিয়ে না, কোনো পুরনো জেনারেটর থেকে আওয়াজ বের হচ্ছে! 🚜🔊`
    ];

    const randomRoast = roasts[Math.floor(Math.random() * roasts.length)];

    return message.reply({
      body: randomRoast,
      mentions: [
        {
          tag: targetName,
          id: targetID
        }
      ]
    });
  }
};

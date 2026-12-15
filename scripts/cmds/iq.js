module.exports = {
  config: {
    name: "iq",
    aliases: ["brain", "iqtest", "smart"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Fun Random IQ Level & Brain Power Checker Command"
    },
    category: "fun",
    guide: {
      en: "{pn} - Check your own IQ level\n"
        + "{pn} @mention - Check a friend's IQ level"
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

    // Generate random IQ from -10 to 250
    const iqScore = Math.floor(Math.random() * 261) - 10;

    let status = "";
    let comment = "";

    if (iqScore < 20) {
      status = "🥔 আলুর ব্রেইন (Error 404)";
      comment = "ভাই, তোমার মাথায় ঘিলুর বদলে মনে হয় ভুষি ভরা আছে! মোবাইলটা রেখে একটু ঘুমাও। 😴";
    } else if (iqScore < 70) {
      status = "🤡 বলদ লেভেল";
      comment = "তুমি তো দেখি সহজ অংক করতেও ক্যালকুলেটর বের করো! 🧮";
    } else if (iqScore < 110) {
      status = "🙂 সাধারণ মানুষ";
      comment = "মোটামুটি চলার মতো বুদ্ধি আছে, তবে বেশি চাপ নিলে মাথা হ্যাং করতে পারে! 💻";
    } else if (iqScore < 160) {
      status = "🤓 জিনিয়াস (Smart)";
      comment = "বাহ! তোমার বুদ্ধি তো বেশ শার্প! গ্রুপের এডমিন হওয়ার যোগ্যতা রাখো। 😎";
    } else {
      status = "🧠 আইনস্টাইনের চাচাতো ভাই (200+ IQ)";
      comment = "নাসা (NASA) থেকে তোমাকে খোঁজা হচ্ছে! জলদি ফোন নাম্বার দাও! 🚀🌌";
    }

    return message.reply({
      body:
        `🧠 𝐁𝐑𝐀𝐈𝐍 & 𝐈𝐐 𝐒𝐂𝐀𝐍𝐍𝐄𝐑 🧠\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `👤 নাম: **${targetName}**\n` +
        `📊 IQ স্কোর: **${iqScore} IQ**\n` +
        `🏷️ স্ট্যাটাস: ${status}\n` +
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

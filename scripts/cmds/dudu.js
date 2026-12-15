module.exports = {
  config: {
    name: "dudu",
    aliases: ["milk", "dudhu", "dudukhamu"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Fun Milk Drinking & Flavor Collection Command"
    },
    category: "fun",
    guide: {
      en: "{pn} - Drink a random glass of milk\n"
        + "{pn} @mention - Share milk with a friend\n"
        + "{pn} stats - Check how many glasses of milk you drank"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "";

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.dudu) {
        data.data.dudu = {
          glasses: 0,
          lastDrink: 0
        };
      }
      return data;
    };

    const userData = await getUserData(senderID);
    const duduStats = userData.data.dudu;

    // 1. CHECK STATS
    if (subCommand === "stats" || subCommand === "profile") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);

      return message.reply(
        `🥛 𝐃𝐔𝐃𝐔 𝐂𝐎𝐔𝐍𝐓𝐄𝐑 🥛\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `👤 নাম: **${targetData.name}**\n` +
        `🍼 মোট দুধ খেয়েছে: **${targetData.data.dudu.glasses} গ্লাস**\n` +
        `💪 হেলথ স্ট্যাটাস: ${targetData.data.dudu.glasses >= 10 ? "সুপার স্ট্রং বডি বিল্ডার! 🏋️" : "বেবি লেভেল 👶"}`
      );
    }

    // 2. SHARE WITH MENTIONED USER
    const targetID = Object.keys(mentions)[0];
    if (targetID) {
      if (targetID === senderID) {
        return message.reply("🍼 নিজের দুধ নিজেই খাচ্ছো? ঠিক আছে, এক গ্লাস খেয়ে নাও!");
      }

      const targetData = await getUserData(targetID);
      duduStats.glasses += 1;
      targetData.data.dudu.glasses += 1;

      await usersData.set(senderID, { data: userData.data });
      await usersData.set(targetID, { data: targetData.data });

      const shareMessages = [
        `🍼 **${userData.name}** আর **${targetData.name}** মিলে একসাথে গরম গরম হরলিক্স দুধ খেলো! 😋`,
        `🥛 **${userData.name}** ভালোবাসা দিয়ে **${targetData.name}**-কে এক ফিডার চকলেট মিল্ক খাওয়াই দিলো! 🍫`,
        `🐄 খাঁটি গরুর দুধ নিয়ে **${userData.name}** এবং **${targetData.name}** চিয়ার্স করলো! 🥂`
      ];
      const randomShare = shareMessages[Math.floor(Math.random() * shareMessages.length)];

      return message.reply(randomShare);
    }

    // 3. DRINK RANDOM MILK (DEFAULT)
    const cooldown = 15 * 1000; // 15 seconds cooldown
    const now = Date.now();
    if (now - duduStats.lastDrink < cooldown) {
      const left = Math.ceil((cooldown - (now - duduStats.lastDrink)) / 1000);
      return message.reply(`⏳ পেট ভরে গেছে! হজম হতে ${left} সেকেন্ড অপেক্ষা করো।`);
    }

    const milks = [
      { type: "🍼 বাচ্চাদের ফিডার দুধ", quote: "ওলে বাবালে! বাবু এখন দুদু খাবে! 👶" },
      { type: "🍫 চকলেট মিল্কশেক", quote: "আহ! একদম কলিজা ঠান্ডা হয়ে গেলো! 😋" },
      { type: "🥛 খাঁটি গরুর গরম দুধ", quote: "শরীরে একদম বাঘের মতো শক্তি চলে এসেছে! 💪" },
      { type: "🍓 স্ট্রবেরি মিল্ক", quote: "পিঙ্ক কালারের মিষ্টি দুধ খেয়ে মন ভালো হয়ে গেলো! ✨" },
      { type: "🍌 ব্যানানা মিল্কশেক", quote: "জিম করার আগে পারফেক্ট এনার্জি ড্রিংক! 🏋️" },
      { type: "☕ হরলিক্স মেশানো দুধ", quote: "Taller, Stronger, Sharper! 🧠" }
    ];

    const chosen = milks[Math.floor(Math.random() * milks.length)];
    const bonusMoney = Math.floor(Math.random() * 50) + 10;

    duduStats.glasses += 1;
    duduStats.lastDrink = now;

    await usersData.set(senderID, {
      money: userData.money + bonusMoney,
      data: userData.data
    });

    return message.reply(
      `🥛 𝐃𝐔𝐃𝐔 𝐓𝐈𝐌𝐄! 🥛\n` +
      `━━━━━━━━━━━━━━━━━━\n` +
      `👤 **${userData.name}** এইমাত্র খেলো: **${chosen.type}**\n` +
      `💬 "${chosen.quote}"\n` +
      `📊 মোট খেয়েছো: ${duduStats.glasses} গ্লাস | 💰 এনার্জি বোনাস: +$${bonusMoney}`
    );
  }
};

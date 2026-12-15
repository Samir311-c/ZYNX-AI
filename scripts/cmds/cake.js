module.exports = {
  config: {
    name: "cake",
    aliases: ["bakery", "bake", "birthdaycake"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Bake, Sell, Share, or Smash Cakes in the Group!"
    },
    category: "fun",
    guide: {
      en: "{pn} bake - Bake a random delicious cake\n"
        + "{pn} profile [@mention] - Check your Bakery & Chef stats\n"
        + "{pn} sell - Sell your baked cakes for money\n"
        + "{pn} share @mention - Gift a sweet cake to a friend\n"
        + "{pn} smash @mention - Smash a cake on a friend's face!"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.cake) {
        data.data.cake = {
          bakedCount: 0,
          inventoryValue: 0,
          lastBake: 0
        };
      }
      return data;
    };

    const getChefRank = (count) => {
      if (count >= 100) return "Master Pastry Chef 👨‍🍳👑";
      if (count >= 50) return "Royal Bakery Owner 🏰";
      if (count >= 25) return "Senior Cake Artist 🎨";
      if (count >= 10) return "Junior Baker 🧁";
      return "Home Baker 🥄";
    };

    const userData = await getUserData(senderID);
    const cakeStats = userData.data.cake;

    // 1. BAKE A CAKE
    if (subCommand === "bake") {
      const cooldown = 30 * 1000; // 30 seconds cooldown
      const now = Date.now();
      if (now - cakeStats.lastBake < cooldown) {
        const left = Math.ceil((cooldown - (now - cakeStats.lastBake)) / 1000);
        return message.reply(`⏳ ওভেন গরম হচ্ছে! নতুন কেক বেক করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const cakes = [
        { name: "🍫 Dark Chocolate Truffle Cake", value: 250, exp: 40 },
        { name: "🍓 Strawberry Cream Shortcake", value: 200, exp: 35 },
        { name: "❤️ Red Velvet Royal Cake", value: 350, exp: 55 },
        { name: "🥭 Alphonso Mango Mousse Cake", value: 300, exp: 45 },
        { name: "🎂 3-Tier Wedding & Birthday Special Cake", value: 600, exp: 100 },
        { name: "🔥 Burnt Charcoal Cake (পুড়ে গেছে!)", value: 50, exp: 10 }
      ];

      const baked = cakes[Math.floor(Math.random() * cakes.length)];
      cakeStats.bakedCount += 1;
      cakeStats.inventoryValue += baked.value;
      cakeStats.lastBake = now;

      await usersData.set(senderID, {
        exp: userData.exp + baked.exp,
        data: userData.data
      });

      return message.reply(
        `🎂 𝐂𝐀𝐊𝐄 𝐁𝐀𝐊𝐈𝐍𝐆 𝐂𝐎𝐌𝐏𝐋𝐄𝐓𝐄! 🎂\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `👨‍🍳 শেফ: **${userData.name}**\n` +
        `🍰 তৈরি হয়েছে: **${baked.name}**\n` +
        `💵 বাজারমূল্য: +$${baked.value} (মোট স্টক: $${cakeStats.inventoryValue})\n` +
        `✨ EXP: +${baked.exp}\n` +
        `💡 বিক্রি করতে \`cake sell\` লেখো!`
      );
    }

    // 2. SELL CAKES
    if (subCommand === "sell") {
      if (cakeStats.inventoryValue === 0) {
        return message.reply("🍰 তোমার বেকারিতে বিক্রি করার মতো কোনো কেক নেই! আগে `cake bake` দিয়ে কেক বানাও।");
      }

      const earned = cakeStats.inventoryValue;
      cakeStats.inventoryValue = 0;

      await usersData.set(senderID, {
        money: userData.money + earned,
        data: userData.data
      });

      return message.reply(
        `💰 𝐁𝐀𝐊𝐄𝐑𝐘 𝐒𝐀𝐋𝐄 𝐒𝐔𝐂𝐂𝐄𝐒𝐒! 💰\n` +
        `তুমি সবগুলো কেক কাস্টমারদের কাছে বিক্রি করে **+$${earned}** পেয়েছো!`
      );
    }

    // 3. PROFILE / STATS
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tStats = targetData.data.cake;

      return message.reply(
        `╔══✦ 𝐁𝐀𝐊𝐄𝐑𝐘 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `👤 𝐂𝐡𝐞𝐟: ${targetData.name}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${getChefRank(tStats.bakedCount)}\n` +
        `🎂 𝐓𝐨𝐭𝐚𝐥 𝐁𝐚𝐤𝐞𝐝: ${tStats.bakedCount} টি কেক\n` +
        `📦 𝐔𝐧𝐬𝐨𝐥𝐝 𝐒𝐭𝐨𝐜𝐤: $${tStats.inventoryValue}\n` +
        `💰 𝐁𝐚𝐥𝐚𝐧𝐜𝐞: $${targetData.money}\n` +
        `╚══════════════════════╝`
      );
    }

    // 4. SHARE / GIFT CAKE
    if (subCommand === "share" || subCommand === "gift") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ কাকে কেক গিফট করতে চাও তাকে মেনশন করো! যেমন: `cake share @user`");
      }
      if (targetID === senderID) {
        return message.reply("🎂 নিজের কেক নিজেই খেয়ে ফেললে? বন্ধুদেরকেও দাও!");
      }

      const targetData = await getUserData(targetID);
      return message.reply({
        body:
          `🎉 𝐒𝐖𝐄𝐄𝐓 𝐂𝐀𝐊𝐄 𝐆𝐈𝐅𝐓! 🎉\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🍰 **${userData.name}** ভালোবাসা দিয়ে **${targetData.name}**-কে একটি স্পেশাল **Red Velvet Birthday Cake** উপহার দিলো! 🎂❤️`,
        mentions: [
          { tag: userData.name, id: senderID },
          { tag: targetData.name, id: targetID }
        ]
      });
    }

    // 5. SMASH CAKE ON FRIEND'S FACE
    if (subCommand === "smash" || subCommand === "prank") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ কার মুখে কেক মাখাতে চাও তাকে মেনশন করো! যেমন: `cake smash @user`");
      }
      if (targetID === senderID) {
        return message.reply("😂 নিজের মুখে নিজেই কেক মাখাবে নাকি!");
      }

      const targetData = await getUserData(targetID);
      return message.reply({
        body:
          `💥 𝐂𝐀𝐊𝐄 𝐒𝐌𝐀𝐒𝐇 𝐀𝐓𝐓𝐀𝐂𝐊! 💥\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🎂 **${userData.name}** দৌড়ে এসে বিশাল এক ক্রিম কেক **${targetData.name}**-এর মুখের ওপর বসিয়ে দিলো! এখন পুরো মুখ ক্রিম আর চকলেটে মাখামাখি! 😂🍫`,
        mentions: [
          { tag: userData.name, id: senderID },
          { tag: targetData.name, id: targetID }
        ]
      });
    }

    // DEFAULT HELP MENU
    return message.reply(
      `╔══✦ 𝐂𝐀𝐊𝐄 & 𝐁𝐀𝐊𝐄𝐑𝐘 𝐒𝐘𝐒𝐓𝐄𝐌 ✦══╗\n` +
      `🔹 cake bake - নতুন কেক বেক করো\n` +
      `🔹 cake sell - কেক বিক্রি করে টাকা নাও\n` +
      `🔹 cake profile - তোমার শেফ র‍্যাঙ্ক ও স্টক দেখো\n` +
      `🔹 cake share @mention - বন্ধুকে কেক উপহার দাও\n` +
      `🔹 cake smash @mention - বন্ধুর মুখে কেক মাখিয়ে দাও\n` +
      `╚═════════════════════════╝\n` +
      `Powered by Ry Samir`
    );
  }
};

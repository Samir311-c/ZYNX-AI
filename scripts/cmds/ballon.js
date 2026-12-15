module.exports = {
  config: {
    name: "balloon",
    aliases: ["ballon", "pop", "pump"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Balloon Pump Risk-Reward Game, Balloon Upgrade & Pop Battle"
    },
    category: "game",
    guide: {
      en: "{pn} start - Get your starter balloon\n"
        + "{pn} profile [@mention] - Check Balloon size, tier & stats\n"
        + "{pn} pump - Pump air into your balloon (Higher size = higher cash, but might pop!)\n"
        + "{pn} cashout - Safely cash out your pumped balloon for money\n"
        + "{pn} upgrade - Buy a stronger balloon material\n"
        + "{pn} pop @mention - Try to pop a friend's balloon"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const balloonTiers = [
      { name: "Regular Rubber Balloon 🎈", level: 1, cost: 0, maxSafeSize: 100, multiplier: 10 },
      { name: "Double-Layer Latex Balloon 🟣", level: 2, cost: 1000, maxSafeSize: 150, multiplier: 15 },
      { name: "Metallic Foil Balloon 🌟", level: 3, cost: 2500, maxSafeSize: 220, multiplier: 22 },
      { name: "Kevlar Weather Balloon 🛡️", level: 4, cost: 6000, maxSafeSize: 300, multiplier: 32 },
      { name: "Titanium Hot-Air Balloon 🚀", level: 5, cost: 15000, maxSafeSize: 450, multiplier: 45 }
    ];

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.balloon) {
        data.data.balloon = {
          joined: false,
          tier: 1,
          currentSize: 0,
          cashouts: 0,
          popped: 0,
          lastPop: 0
        };
      }
      return data;
    };

    const userData = await getUserData(senderID);
    const bl = userData.data.balloon;

    // 1. START
    if (subCommand === "start" || subCommand === "join") {
      if (bl.joined) {
        return message.reply("🎈 তোমার কাছে ইতিমধ্যেই একটি বেলুন আছে! স্ট্যাটাস দেখতে `balloon profile` লেখো।");
      }

      bl.joined = true;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐁𝐀𝐋𝐋𝐎𝐎𝐍 𝐏𝐔𝐌𝐏 𝐆𝐀𝐌𝐄 ✦══╗\n` +
        `👤 𝐏𝐥𝐚𝐲𝐞𝐫: ${userData.name}\n` +
        `🎈 𝐁𝐚𝐥𝐥𝐨𝐨𝐧: Regular Rubber Balloon (Lv.1)\n` +
        `📏 𝐂𝐮𝐫𝐫𝐞𝐧𝐭 𝐒𝐢𝐳𝐞: 0%\n` +
        `╚══════════════════════╝\n` +
        `বেলুন ফোলাতে \`balloon pump\` এবং টাকা তুলতে \`balloon cashout\` লেখো!`
      );
    }

    if (["profile", "pump", "cashout", "upgrade", "pop"].includes(subCommand) && !bl.joined) {
      return message.reply("⚠️ গেমটি শুরু করতে প্রথমে `balloon start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tBl = targetData.data.balloon;

      if (!tBl.joined) {
        return message.reply("❌ এই প্লেয়ার এখনো বেলুন গেম শুরু করেনি!");
      }

      const currentTier = balloonTiers[tBl.tier - 1] || balloonTiers[0];
      const potentialCash = tBl.currentSize * currentTier.multiplier;

      return message.reply(
        `╔══✦ 𝐁𝐀𝐋𝐋𝐎𝐎𝐍 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `👤 𝐏𝐥𝐚𝐲𝐞𝐫: ${targetData.name}\n` +
        `🎈 𝐓𝐢𝐞𝐫: ${currentTier.name} (Lv.${tBl.tier})\n` +
        `📏 𝐂𝐮𝐫𝐫𝐞𝐧𝐭 𝐒𝐢𝐳𝐞: ${tBl.currentSize} / ${currentTier.maxSafeSize}%\n` +
        `💵 𝐂𝐮𝐫𝐫𝐞𝐧𝐭 𝐕𝐚𝐥𝐮𝐞: $${potentialCash}\n` +
        `💰 𝐖𝐚𝐥𝐥𝐞𝐭 𝐁𝐚𝐥𝐚𝐧𝐜𝐞: $${targetData.money}\n` +
        `🏆 𝐒𝐚𝐟𝐞 𝐂𝐚𝐬𝐡𝐨𝐮𝐭𝐬: ${tBl.cashouts}\n` +
        `💥 𝐓𝐨𝐭𝐚𝐥 𝐏𝐨𝐩𝐩𝐞𝐝: ${tBl.popped}\n` +
        `╚═══════════════════════╝`
      );
    }

    // 3. PUMP AIR
    if (subCommand === "pump") {
      const currentTier = balloonTiers[bl.tier - 1] || balloonTiers[0];
      const pumpAmount = Math.floor(Math.random() * 25) + 15; // +15% to +39%
      const newSize = bl.currentSize + pumpAmount;

      // Pop probability increases as size gets closer to maxSafeSize
      const riskRatio = newSize / currentTier.maxSafeSize;
      const popChance = riskRatio > 1 ? 0.85 : riskRatio * 0.45;

      if (Math.random() < popChance) {
        bl.currentSize = 0;
        bl.popped += 1;
        await usersData.set(senderID, { data: userData.data });

        return message.reply(
          `💥 𝐁𝐎𝐎𝐎𝐎𝐌! 𝐁𝐀𝐋𝐋𝐎𝐎𝐍 𝐏𝐎𝐏𝐏𝐄𝐃! 💥\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `বেশি হাওয়া দেওয়ার কারণে তোমার বেলুনটি ফেটে গেছে!\n` +
          `📏 সাইজ রিসেট হয়ে 0% হয়ে গেছে।\n` +
          `💡 পরের বার ফেটে যাওয়ার আগেই \`balloon cashout\` করো!`
        );
      }

      bl.currentSize = newSize;
      const currentValue = bl.currentSize * currentTier.multiplier;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `💨 𝐏𝐮𝐦𝐩𝐞𝐝 +${pumpAmount}% 𝐀𝐢𝐫!\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `🎈 বর্তমান সাইজ: **${bl.currentSize}%** (Max Safe: ${currentTier.maxSafeSize}%)\n` +
        `💵 বর্তমান ভ্যালু: **$${currentValue}**\n` +
        `⚠️ আরও পাম্প করতে \`balloon pump\` অথবা টাকা নিতে \`balloon cashout\` লেখো!`
      );
    }

    // 4. CASHOUT
    if (subCommand === "cashout" || subCommand === "collect") {
      if (bl.currentSize === 0) {
        return message.reply("❌ তোমার বেলুনে কোনো হাওয়া নেই! আগে `balloon pump` দিয়ে বেলুন ফোলাও।");
      }

      const currentTier = balloonTiers[bl.tier - 1] || balloonTiers[0];
      const earnedMoney = bl.currentSize * currentTier.multiplier;
      const gainedExp = Math.floor(bl.currentSize / 2);

      bl.currentSize = 0;
      bl.cashouts += 1;

      await usersData.set(senderID, {
        money: userData.money + earnedMoney,
        exp: userData.exp + gainedExp,
        data: userData.data
      });

      return message.reply(
        `💰 𝐒𝐀𝐅𝐄 𝐂𝐀𝐒𝐇𝐎𝐔𝐓 𝐒𝐔𝐂𝐂𝐄𝐒𝐒! 💰\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `তুমি নিরাপদে বেলুনটি বিক্রি করে **+$${earnedMoney}** এবং **+${gainedExp} EXP** জিতেছো!`
      );
    }

    // 5. UPGRADE BALLOON
    if (subCommand === "upgrade") {
      if (bl.tier >= balloonTiers.length) {
        return message.reply("🚀 তোমার কাছে ইতিমধ্যেই সর্বোচ্চ লেভেলের **Titanium Hot-Air Balloon** আছে!");
      }

      const nextTier = balloonTiers[bl.tier];
      if (userData.money < nextTier.cost) {
        return message.reply(
          `❌ **${nextTier.name}** কিনতে **$${nextTier.cost}** প্রয়োজন!\n` +
          `তোমার বর্তমান ব্যালেন্স: $${userData.money}`
        );
      }

      bl.tier += 1;
      await usersData.set(senderID, {
        money: userData.money - nextTier.cost,
        data: userData.data
      });

      return message.reply(
        `🎈 𝐁𝐀𝐋𝐋𝐎𝐎𝐍 𝐔𝐏𝐆𝐑𝐀𝐃𝐄𝐃! 🎈\n` +
        `তুমি $${nextTier.cost} খরচ করে **${nextTier.name}** (Lv.${bl.tier}) নিয়েছো!\n` +
        `এখন বেলুন আরও বড় হবে এবং প্রতি পাম্পে বেশি টাকা পাবে।`
      );
    }

    // 6. POP FRIEND'S BALLOON
    if (subCommand === "pop") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার বেলুন ফাটাতে চাও তাকে মেনশন করো! যেমন: `balloon pop @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ নিজের বেলুন নিজে ফাটিও না!");
      }

      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - bl.lastPop < cooldown) {
        const left = Math.ceil((cooldown - (now - bl.lastPop)) / 1000);
        return message.reply(`⏳ নতুন সুই (Needle) খুঁজতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const targetData = await getUserData(targetID);
      const tBl = targetData.data.balloon;

      if (!tBl.joined || tBl.currentSize === 0) {
        return message.reply("❌ এই ইউজারের বেলুনে এখন কোনো হাওয়া নেই!");
      }

      bl.lastPop = now;
      const success = Math.random() < 0.45; // 45% chance to pop enemy's balloon

      if (success) {
        const targetTier = balloonTiers[tBl.tier - 1] || balloonTiers[0];
        const stolenReward = Math.floor((tBl.currentSize * targetTier.multiplier) * 0.5);

        tBl.currentSize = 0;
        tBl.popped += 1;

        await usersData.set(senderID, { money: userData.money + stolenReward, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `📍 𝐏𝐎𝐏! 𝐒𝐍𝐄𝐀𝐊 𝐀𝐓𝐓𝐀𝐂𝐊! 💥\n` +
          `তুমি সুই ফুটিয়ে **${targetData.name}**-এর বেলুন ফাটিয়ে দিয়েছো এবং বোনাস হিসেবে **+$${stolenReward}** পেয়েছো!`
        );
      } else {
        return message.reply(
          `🛡️ মিস করেছো! **${targetData.name}** তার বেলুনটি সরিয়ে নিয়েছে!`
        );
      }
    }

    // DEFAULT HELP MENU
    return message.reply(
      `╔══✦ 𝐁𝐀𝐋𝐋𝐎𝐎𝐍 𝐏𝐔𝐌𝐏 𝐒𝐘𝐒𝐓𝐄𝐌 ✦══╗\n` +
      `🔹 balloon start - গেম শুরু করো\n` +
      `🔹 balloon profile - তোমার বেলুনের সাইজ ও স্ট্যাটাস দেখো\n` +
      `🔹 balloon pump - বেলুনে হাওয়া দাও (বেশি দিলে ফেটে যাবে!)\n` +
      `🔹 balloon cashout - নিরাপদে টাকা তুলে নাও\n` +
      `🔹 balloon upgrade - শক্তিশালী বেলুন কেনো\n` +
      `🔹 balloon pop @mention - বন্ধুর বেলুন ফাটিয়ে দাও\n` +
      `╚═════════════════════════╝\n` +
      `Powered by Ry Samir`
    );
  }
};

module.exports = {
  config: {
    name: "restaurant",
    aliases: ["resto", "kacchi", "hotel", "cook"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Kacchi & Fast Food Restaurant Tycoon RPG Game"
    },
    category: "game",
    guide: {
      en: "{pn} start - Open your own Restaurant\n"
        + "{pn} profile [@mention] - Check Restaurant Rating, Kitchen Level & Earnings\n"
        + "{pn} serve - Cook & serve customers (Kacchi, Burger, Fuchka) for money\n"
        + "{pn} upgrade - Upgrade your Restaurant & Kitchen tier for higher tips\n"
        + "{pn} treat @mention - Give a special food treat to a friend"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const restaurantTiers = [
      { name: "Street Fuchka & Tea Stall 🫖", level: 1, cost: 0, multiplier: 1.0 },
      { name: "Local Biryani & Kabab Corner 🍛", level: 2, cost: 1000, multiplier: 1.6 },
      { name: "Dhaka Fast Food & Pizza Lounge 🍕", level: 3, cost: 2800, multiplier: 2.3 },
      { name: "Royal Sultan's Kacchi Dine 🍖", level: 4, cost: 6500, multiplier: 3.2 },
      { name: "5-Star International Buffet Hotel 🏨", level: 5, cost: 15000, multiplier: 4.5 }
    ];

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.restaurant) {
        data.data.restaurant = {
          joined: false,
          restoName: "None",
          tier: 1,
          customersServed: 0,
          rating: 3.5,
          lastServe: 0
        };
      }
      return data;
    };

    const userData = await getUserData(senderID);
    const resto = userData.data.restaurant;

    // 1. START RESTAURANT
    if (subCommand === "start" || subCommand === "open") {
      if (resto.joined) {
        return message.reply(`🍽️ তোমার রেস্টুরেন্ট **${resto.restoName}** ইতিমধ্যেই চালু আছে! স্ট্যাটাস দেখতে \`restaurant profile\` লেখো।`);
      }

      const customName = args.slice(1).join(" ") || `${userData.name}'s Kacchi Dine`;
      resto.joined = true;
      resto.restoName = customName;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐍𝐄𝐖 𝐑𝐄𝐒𝐓𝐀𝐔𝐑𝐀𝐍𝐓 𝐎𝐏𝐄𝐍𝐄𝐃 ✦══╗\n` +
        `🏪 𝐍𝐚𝐦𝐞: ${resto.restoName}\n` +
        `👤 𝐎𝐰𝐧𝐞𝐫: ${userData.name}\n` +
        `🎖️ 𝐓𝐢𝐞𝐫: Street Fuchka & Tea Stall (Lv.1)\n` +
        `⭐ 𝐑𝐚𝐭𝐢𝐧𝐠: 3.5 / 5.0\n` +
        `╚══════════════════════════╝\n` +
        `কাস্টমার সার্ভ করতে \`restaurant serve\` লেখো!`
      );
    }

    if (["profile", "serve", "upgrade", "treat"].includes(subCommand) && !resto.joined) {
      return message.reply("⚠️ নিজের রেস্টুরেন্ট খুলতে প্রথমে `restaurant start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tResto = targetData.data.restaurant;

      if (!tResto.joined) {
        return message.reply("❌ এই ইউজার এখনো কোনো রেস্টুরেন্ট খোলেনি!");
      }

      const currentTier = restaurantTiers[tResto.tier - 1] || restaurantTiers[0];

      return message.reply(
        `╔══✦ 𝐑𝐄𝐒𝐓𝐀𝐔𝐑𝐀𝐍𝐓 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `🏪 𝐑𝐞𝐬𝐭𝐚𝐮𝐫𝐚𝐧𝐭: ${tResto.restoName}\n` +
        `👤 𝐎𝐰𝐧𝐞𝐫: ${targetData.name}\n` +
        `🎖️ 𝐓𝐢𝐞𝐫: ${currentTier.name} (Lv.${tResto.tier})\n` +
        `⭐ 𝐑𝐚𝐭𝐢𝐧𝐠: ${tResto.rating.toFixed(1)} / 5.0 ★\n` +
        `👥 𝐂𝐮𝐬𝐭𝐨𝐦𝐞𝐫𝐬 𝐒𝐞𝐫𝐯𝐞𝐝: ${tResto.customersServed}\n` +
        `💰 𝐖𝐚𝐥𝐥𝐞𝐭 𝐁𝐚𝐥𝐚𝐧𝐜𝐞: $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `╚══════════════════════════╝`
      );
    }

    // 3. SERVE CUSTOMERS
    if (subCommand === "serve" || subCommand === "cook") {
      const cooldown = 45 * 1000; // 45 seconds cooldown
      const now = Date.now();
      if (now - resto.lastServe < cooldown) {
        const left = Math.ceil((cooldown - (now - resto.lastServe)) / 1000);
        return message.reply(`⏳ রান্নাঘরে খাবার তৈরি হচ্ছে! পরবর্তী অর্ডার সার্ভ করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const dishes = [
        { name: "🍖 স্পেশাল খাসির কাচ্চি বিরিয়ানি ও বোরহানি", basePay: 350, exp: 70 },
        { name: "🌶️ চটপটি ও স্পাইসি ফুচকা প্লেটার", basePay: 180, exp: 35 },
        { name: "🍔 ডাবল চিজ বিফ বার্গার ও ফ্রেঞ্চ ফ্রাই", basePay: 260, exp: 50 },
        { name: "🍲 গরম গরুর মাংস ও ভুনা খিচুড়ি", basePay: 300, exp: 60 },
        { name: "🍕 BBQ চিকেন চিজ পিজ্জা", basePay: 320, exp: 65 }
      ];

      const currentTier = restaurantTiers[resto.tier - 1] || restaurantTiers[0];
      const dish = dishes[Math.floor(Math.random() * dishes.length)];
      const customers = Math.floor(Math.random() * 4) + 2; // 2 to 5 customers

      const totalEarned = Math.floor(dish.basePay * currentTier.multiplier);
      const tip = Math.floor(Math.random() * 100) + 20;
      const finalMoney = totalEarned + tip;

      resto.customersServed += customers;
      resto.rating = Math.min(5.0, resto.rating + 0.05);
      resto.lastServe = now;

      await usersData.set(senderID, {
        money: userData.money + finalMoney,
        exp: userData.exp + dish.exp,
        data: userData.data
      });

      return message.reply(
        `🍽️ 𝐎𝐑𝐃𝐄𝐑 𝐒𝐄𝐑𝐕𝐄𝐃! (${resto.restoName})\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `👨‍🍳 ডিশ: **${dish.name}**\n` +
        `👥 কাস্টমার: ${customers} জন সন্তুষ্ট হয়েছে!\n` +
        `💰 বিল ইনকাম: +$${totalEarned} | 💵 টিপস: +$${tip}\n` +
        `✨ EXP: +${dish.exp} | ⭐ রেটিং: ${resto.rating.toFixed(1)}★`
      );
    }

    // 4. UPGRADE RESTAURANT
    if (subCommand === "upgrade") {
      if (resto.tier >= restaurantTiers.length) {
        return message.reply("🏨 তোমার রেস্টুরেন্ট ইতিমধ্যেই সর্বোচ্চ লেভেলের **5-Star International Buffet Hotel**!");
      }

      const nextTier = restaurantTiers[resto.tier];
      if (userData.money < nextTier.cost) {
        return message.reply(
          `❌ **${nextTier.name}**-এ আপগ্রেড করতে **$${nextTier.cost}** প্রয়োজন!\n` +
          `তোমার বর্তমান ব্যালেন্স: $${userData.money}`
        );
      }

      resto.tier += 1;
      await usersData.set(senderID, {
        money: userData.money - nextTier.cost,
        data: userData.data
      });

      return message.reply(
        `🎉 𝐑𝐄𝐒𝐓𝐀𝐔𝐑𝐀𝐍𝐓 𝐔𝐏𝐆𝐑𝐀𝐃𝐄𝐃! 🎉\n` +
        `তুমি $${nextTier.cost} খরচ করে তোমার রেস্টুরেন্টকে **${nextTier.name}** (Lv.${resto.tier})-এ উন্নীত করেছো!\n` +
        `এখন প্রতিটি অর্ডারে **${nextTier.multiplier}x** বেশি টাকা ইনকাম হবে!`
      );
    }

    // 5. TREAT A FRIEND
    if (subCommand === "treat") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ কাকে ট্রিট দিতে চাও তাকে মেনশন করো! যেমন: `restaurant treat @user`");
      }
      if (targetID === senderID) {
        return message.reply("😋 নিজের রেস্টুরেন্টে নিজেই ফ্রি খাচ্ছো!");
      }

      const treatCost = 150;
      if (userData.money < treatCost) {
        return message.reply(`❌ বন্ধুকে ট্রিট দিতে অন্তত **$${treatCost}** লাগবে!`);
      }

      const targetData = await getUserData(targetID);
      await usersData.set(senderID, { money: userData.money - treatCost, data: userData.data });

      return message.reply({
        body:
          `🍖 𝐕𝐈𝐏 𝐅𝐎𝐎𝐃 𝐓𝐑𝐄𝐀𝐓! 🍖\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🥳 **${userData.name}** তার রেস্টুরেন্ট (**${resto.restoName}**)-এ **${targetData.name}**-কে পেট ভরে **স্পেশাল কাচ্চি বিরিয়ানি ও বোরহানি** ট্রিট দিলো! 😋🥤`,
        mentions: [
          { tag: userData.name, id: senderID },
          { tag: targetData.name, id: targetID }
        ]
      });
    }

    // DEFAULT HELP MENU
    return message.reply(
      `╔══✦ 𝐑𝐄𝐒𝐓𝐀𝐔𝐑𝐀𝐍𝐓 𝐓𝐘𝐂𝐎𝐎𝐍 𝐒𝐘𝐒𝐓𝐄𝐌 ✦══╗\n` +
      `🔹 restaurant start [নাম] - নিজের রেস্টুরেন্ট খোলো\n` +
      `🔹 restaurant profile - রেটিং, লেভেল ও ইনকাম দেখো\n` +
      `🔹 restaurant serve - কাচ্চি/ফাস্টফুড সার্ভ করে টাকা জেতো\n` +
      `🔹 restaurant upgrade - রেস্টুরেন্ট আপগ্রেড করো\n` +
      `🔹 restaurant treat @mention - বন্ধুকে কাচ্চি ট্রিট দাও\n` +
      `╚═════════════════════════════╝\n` +
      `Powered by Ry Samir`
    );
  }
};

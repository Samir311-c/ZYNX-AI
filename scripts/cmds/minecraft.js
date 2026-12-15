module.exports = {
  config: {
    name: "minecraft",
    aliases: ["mc", "mine", "craft"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Minecraft Mining, Pickaxe Upgrade, Inventory & Mob Hunting RPG"
    },
    category: "game",
    guide: {
      en: "{pn} start - Start your Minecraft survival world\n"
        + "{pn} profile [@mention] - Check your Pickaxe, Ores & stats\n"
        + "{pn} mine - Mine underground for Coal, Iron, Gold & Diamonds\n"
        + "{pn} upgrade - Upgrade your Pickaxe tier for better ores\n"
        + "{pn} sell - Sell all mined ores for money\n"
        + "{pn} hunt - Fight Creeper, Enderman & Ender Dragon"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const pickaxes = [
      { name: "Wooden Pickaxe", level: 1, cost: 0, multiplier: 1 },
      { name: "Stone Pickaxe", level: 2, cost: 800, multiplier: 1.5 },
      { name: "Iron Pickaxe", level: 3, cost: 2000, multiplier: 2.2 },
      { name: "Golden Pickaxe", level: 4, cost: 4500, multiplier: 3 },
      { name: "Diamond Pickaxe", level: 5, cost: 10000, multiplier: 4.5 },
      { name: "Netherite Pickaxe", level: 6, cost: 25000, multiplier: 7 }
    ];

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.minecraft) {
        data.data.minecraft = {
          joined: false,
          pickaxeLevel: 1,
          ores: {
            cobblestone: 0,
            coal: 0,
            iron: 0,
            gold: 0,
            diamond: 0,
            netherite: 0
          },
          blocksMined: 0,
          mobsKilled: 0,
          lastMine: 0,
          lastHunt: 0
        };
      }
      return data;
    };

    const userData = await getUserData(senderID);
    const mc = userData.data.minecraft;

    // 1. START WORLD
    if (subCommand === "start" || subCommand === "join") {
      if (mc.joined) {
        return message.reply("⛏️ তোমার Minecraft সারভাইভাল ওয়ার্ল্ড ইতিমধ্যেই তৈরি আছে! স্ট্যাটাস দেখতে `minecraft profile` লেখো।");
      }

      mc.joined = true;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐌𝐈𝐍𝐄𝐂𝐑𝐀𝐅𝐓 𝐒𝐔𝐑𝐕𝐈𝐕𝐀𝐋 ✦══╗\n` +
        `👤 𝐏𝐥𝐚𝐲𝐞𝐫: ${userData.name}\n` +
        `⛏️ 𝐒𝐭𝐚𝐫𝐭𝐞𝐫 𝐓𝐨𝐨𝐥: Wooden Pickaxe (Lv.1)\n` +
        `🌍 𝐖𝐨𝐫𝐥𝐝: Overworld Seed #${Math.floor(Math.random() * 99999)}\n` +
        `╚══════════════════════╝\n` +
        `মাইনিং শুরু করতে \`minecraft mine\` লেখো!`
      );
    }

    if (["profile", "mine", "upgrade", "sell", "hunt"].includes(subCommand) && !mc.joined) {
      return message.reply("⚠️ Minecraft শুরু করতে প্রথমে `minecraft start` লেখো!");
    }

    // 2. PROFILE & INVENTORY
    if (subCommand === "profile" || subCommand === "inv" || subCommand === "inventory") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tMc = targetData.data.minecraft;

      if (!tMc.joined) {
        return message.reply("❌ এই প্লেয়ার এখনো Minecraft শুরু করেনি!");
      }

      const currentPick = pickaxes[tMc.pickaxeLevel - 1] || pickaxes[0];

      return message.reply(
        `╔══✦ 𝐌𝐈𝐍𝐄𝐂𝐑𝐀𝐅𝐓 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `👤 𝐏𝐥𝐚𝐲𝐞𝐫: ${targetData.name}\n` +
        `⛏️ 𝐏𝐢𝐜𝐤𝐚𝐱𝐞: ${currentPick.name} (Lv.${tMc.pickaxeLevel})\n` +
        `💰 𝐁𝐚𝐥𝐚𝐧𝐜𝐞: $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `🧱 𝐁𝐥𝐨𝐜𝐤𝐬 𝐌𝐢𝐧𝐞𝐝: ${tMc.blocksMined}\n` +
        `⚔️ 𝐌𝐨𝐛𝐬 𝐊𝐢𝐥𝐥𝐞𝐝: ${tMc.mobsKilled}\n` +
        `━━━ 🎒 𝐎𝐫𝐞 𝐈𝐧𝐯𝐞𝐧𝐭𝐨𝐫𝐲 ━━━\n` +
        `🪨 Cobblestone: ${tMc.ores.cobblestone}\n` +
        `⚫ Coal: ${tMc.ores.coal}\n` +
        `⚪ Iron Ingot: ${tMc.ores.iron}\n` +
        `🟡 Gold Ingot: ${tMc.ores.gold}\n` +
        `💎 Diamond: ${tMc.ores.diamond}\n` +
        `🔥 Ancient Debris: ${tMc.ores.netherite}\n` +
        `╚════════════════════════╝`
      );
    }

    // 3. MINE ORES
    if (subCommand === "mine") {
      const cooldown = 45 * 1000; // 45 seconds cooldown
      const now = Date.now();
      if (now - mc.lastMine < cooldown) {
        const left = Math.ceil((cooldown - (now - mc.lastMine)) / 1000);
        return message.reply(`⏳ তোমার পিক্যাক্স ঠান্ডা হচ্ছে! আবার মাইনিং করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const lvl = mc.pickaxeLevel;
      const cobble = Math.floor(Math.random() * 8) + 3;
      const coal = Math.floor(Math.random() * 5) + 1;
      const iron = lvl >= 2 ? Math.floor(Math.random() * 4) + 1 : 0;
      const gold = lvl >= 3 ? Math.floor(Math.random() * 3) : 0;
      const diamond = lvl >= 3 && Math.random() < 0.45 ? Math.floor(Math.random() * 2) + 1 : 0;
      const netherite = lvl >= 5 && Math.random() < 0.25 ? 1 : 0;

      const gainedExp = (cobble * 2) + (coal * 5) + (iron * 10) + (gold * 15) + (diamond * 30) + (netherite * 60);

      mc.ores.cobblestone += cobble;
      mc.ores.coal += coal;
      mc.ores.iron += iron;
      mc.ores.gold += gold;
      mc.ores.diamond += diamond;
      mc.ores.netherite += netherite;
      mc.blocksMined += (cobble + coal + iron + gold + diamond + netherite);
      mc.lastMine = now;

      await usersData.set(senderID, {
        exp: userData.exp + gainedExp,
        data: userData.data
      });

      let lootMsg = `🪨 Cobblestone: +${cobble}\n⚫ Coal: +${coal}`;
      if (iron > 0) lootMsg += `\n⚪ Iron: +${iron}`;
      if (gold > 0) lootMsg += `\n🟡 Gold: +${gold}`;
      if (diamond > 0) lootMsg += `\n💎 Diamond: +${diamond}`;
      if (netherite > 0) lootMsg += `\n🔥 Ancient Debris: +${netherite}`;

      return message.reply(
        `⛏️ 𝐌𝐢𝐧𝐢𝐧𝐠 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐞! (${pickaxes[lvl - 1].name})\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `${lootMsg}\n` +
        `✨ EXP Gained: +${gainedExp}\n` +
        `💡 বিক্রি করতে \`minecraft sell\` লেখো!`
      );
    }

    // 4. SELL ORES
    if (subCommand === "sell") {
      const o = mc.ores;
      const totalMoney =
        (o.cobblestone * 10) +
        (o.coal * 25) +
        (o.iron * 60) +
        (o.gold * 120) +
        (o.diamond * 350) +
        (o.netherite * 1000);

      if (totalMoney === 0) {
        return message.reply("🎒 তোমার ইনভেন্টরিতে বিক্রি করার মতো কোনো Ore নেই! আগে `minecraft mine` করো।");
      }

      mc.ores = { cobblestone: 0, coal: 0, iron: 0, gold: 0, diamond: 0, netherite: 0 };

      await usersData.set(senderID, {
        money: userData.money + totalMoney,
        data: userData.data
      });

      return message.reply(
        `💰 𝐕𝐢𝐥𝐥𝐚𝐠𝐞𝐫 𝐓𝐫𝐚𝐝𝐞 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐞!\n` +
        `তুমি তোমার সব Ores বিক্রি করে **+$${totalMoney}** পেয়েছো!`
      );
    }

    // 5. UPGRADE PICKAXE
    if (subCommand === "upgrade") {
      if (mc.pickaxeLevel >= pickaxes.length) {
        return message.reply("🔥 তোমার কাছে ইতিমধ্যেই সর্বোচ্চ লেভেলের **Netherite Pickaxe** আছে!");
      }

      const nextPick = pickaxes[mc.pickaxeLevel];
      if (userData.money < nextPick.cost) {
        return message.reply(
          `❌ **${nextPick.name}** আপগ্রেড করতে **$${nextPick.cost}** প্রয়োজন!\n` +
          `তোমার বর্তমান ব্যালেন্স: $${userData.money}`
        );
      }

      mc.pickaxeLevel += 1;
      await usersData.set(senderID, {
        money: userData.money - nextPick.cost,
        data: userData.data
      });

      return message.reply(
        `⚒️ 𝐀𝐧𝐯𝐢𝐥 𝐔𝐩𝐠𝐫𝐚𝐝𝐞 𝐒𝐮𝐜𝐜𝐞𝐬𝐬!\n` +
        `তুমি $${nextPick.cost} খরচ করে **${nextPick.name}** (Lv.${mc.pickaxeLevel}) তৈরি করেছো!\n` +
        `এখন তুমি আরও দামি Ores মাইনিং করতে পারবে।`
      );
    }

    // 6. HUNT MOBS
    if (subCommand === "hunt") {
      const cooldown = 90 * 1000;
      const now = Date.now();
      if (now - mc.lastHunt < cooldown) {
        const left = Math.ceil((cooldown - (now - mc.lastHunt)) / 1000);
        return message.reply(`⏳ রাত হওয়ার জন্য অপেক্ষা করো! ${left} সেকেন্ড পর আবার মব হান্ট করতে পারবে।`);
      }

      const mobs = [
        { name: "Zombie & Skeleton", reward: 300, exp: 60 },
        { name: "Charged Creeper", reward: 650, exp: 130 },
        { name: "Enderman", reward: 1000, exp: 200 },
        { name: "Wither Boss", reward: 1800, exp: 380 },
        { name: "Ender Dragon", reward: 3000, exp: 600 }
      ];
      const mob = mobs[Math.floor(Math.random() * mobs.length)];
      const win = Math.random() < 0.75;

      mc.lastHunt = now;

      if (win) {
        mc.mobsKilled += 1;
        await usersData.set(senderID, {
          money: userData.money + mob.reward,
          exp: userData.exp + mob.exp,
          data: userData.data
        });

        return message.reply(
          `🗡️ 𝐒𝐡𝐚𝐫𝐩𝐧𝐞𝐬𝐬 𝐕 𝐒𝐰𝐨𝐫𝐝 𝐒𝐭𝐫𝐢𝐤𝐞!\n` +
          `তুমি সফলভাবে **${mob.name}**-কে পরাজিত করেছো!\n` +
          `💰 Loot: +$${mob.reward} | ✨ EXP: +${mob.exp}`
        );
      } else {
        const lost = Math.min(userData.money, 200);
        await usersData.set(senderID, {
          money: userData.money - lost,
          data: userData.data
        });

        return message.reply(
          `💥 **${mob.name}**-এর আক্রমণে তুমি মারা গিয়েছো (Respawned)!\n` +
          `💸 -$${lost} হারিয়েছো।`
        );
      }
    }

    // DEFAULT HELP MENU
    return message.reply(
      `╔══✦ 𝐌𝐈𝐍𝐄𝐂𝐑𝐀𝐅𝐓 𝐒𝐘𝐒𝐓𝐄𝐌 ✦══╗\n` +
      `🔹 minecraft start - সারভাইভাল ওয়ার্ল্ড শুরু করো\n` +
      `🔹 minecraft profile - পিক্যাক্স ও ইনভেন্টরি দেখো\n` +
      `🔹 minecraft mine - মাটির নিচে Ores মাইনিং করো\n` +
      `🔹 minecraft sell - সব Ores বিক্রি করে টাকা নাও\n` +
      `🔹 minecraft upgrade - পিক্যাক্স আপগ্রেড করো\n` +
      `🔹 minecraft hunt - Creeper ও Ender Dragon মারো\n` +
      `╚═════════════════════════╝\n` +
      `Powered by Ry Samir`
    );
  }
};

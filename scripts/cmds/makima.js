module.exports = {
  config: {
    name: "makima",
    aliases: ["chainsaw", "csm", "controldevil"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Chainsaw Man Makima Control Devil RPG, Devil Hunts & 1v1 Contract Battle"
    },
    category: "game",
    guide: {
      en: "{pn} start - Join Public Safety Devil Hunters & make a Contract\n"
        + "{pn} profile [@mention] - Check Devil Hunter Rank & Contract stats\n"
        + "{pn} train - Train Control Devil powers for Yen and EXP\n"
        + "{pn} hunt - Eliminate Devils (Gun Devil, Darkness Devil, etc.)\n"
        + "{pn} battle @mention - 1v1 Devil Hunter Contract Duel"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.makima) {
        data.data.makima = {
          joined: false,
          rank: "Rookie Devil Hunter",
          division: "None",
          contract: "None",
          controlPower: 100,
          wins: 0,
          losses: 0,
          lastTrain: 0,
          lastHunt: 0
        };
      }
      return data;
    };

    const updateRank = (exp) => {
      if (exp >= 6000) return "Control Devil (Horseman of Conquest)";
      if (exp >= 3500) return "Chief of Public Safety";
      if (exp >= 2000) return "Special Division 4 Captain";
      if (exp >= 1000) return "Elite Devil Hunter";
      if (exp >= 400) return "Senior Devil Hunter";
      return "Rookie Devil Hunter";
    };

    const userData = await getUserData(senderID);
    const hunter = userData.data.makima;

    // 1. START / MAKE CONTRACT
    if (subCommand === "start" || subCommand === "join") {
      if (hunter.joined) {
        return message.reply("👁️ তুমি ইতিমধ্যেই Public Safety Devil Hunter হিসেবে কাজ করছো! স্ট্যাটাস দেখতে `makima profile` লেখো।");
      }

      const divisions = [
        "Tokyo Special Division 4 👔",
        "Tokyo Special Division 1 🛡️",
        "Kyoto Devil Hunters ⛩️",
        "Private Sector Hunters 💼"
      ];
      const contracts = [
        "Control Devil Contract 👁️",
        "Chainsaw Devil (Pochita) 🪚",
        "Fox Devil (Kon) 🦊",
        "Future Devil 🔮",
        "Angel Devil 👼",
        "Curse Devil 🗡️"
      ];

      const chosenDiv = divisions[Math.floor(Math.random() * divisions.length)];
      const chosenContract = contracts[Math.floor(Math.random() * contracts.length)];

      hunter.joined = true;
      hunter.division = chosenDiv;
      hunter.contract = chosenContract;
      hunter.controlPower = 500;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐏𝐔𝐁𝐋𝐈𝐂 𝐒𝐀𝐅𝐄𝐓𝐘 𝐂𝐎𝐍𝐓𝐑𝐀𝐂𝐓 ✦══╗\n` +
        `👤 𝐇𝐮𝐧𝐭𝐞𝐫: ${userData.name}\n` +
        `🏢 𝐃𝐢𝐯𝐢𝐬𝐢𝐨𝐧: ${chosenDiv}\n` +
        `📜 𝐃𝐞𝐯𝐢𝐥 𝐂𝐨𝐧𝐭𝐫𝐚𝐜𝐭: ${chosenContract}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${hunter.rank}\n` +
        `👁️ 𝐂𝐨𝐧𝐭𝐫𝐨𝐥 𝐏𝐨𝐰𝐞𝐫: 500 CP\n` +
        `╚═════════════════════════╝\n` +
        `"A corpse is talking."`
      );
    }

    if (["profile", "train", "hunt", "battle"].includes(subCommand) && !hunter.joined) {
      return message.reply("⚠️ ডেভিল হান্টার হতে এবং কন্ট্রাক্ট করতে প্রথমে `makima start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tStats = targetData.data.makima;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো Public Safety-তে জয়েন করেনি!");
      }

      tStats.rank = updateRank(targetData.exp);
      await usersData.set(targetID, { data: targetData.data });

      return message.reply(
        `╔══✦ 𝐃𝐄𝐕𝐈𝐋 𝐇𝐔𝐍𝐓𝐄𝐑 𝐈𝐃 𝐂𝐀𝐑𝐃 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${targetData.name}\n` +
        `🏢 𝐃𝐢𝐯𝐢𝐬𝐢𝐨𝐧: ${tStats.division}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${tStats.rank}\n` +
        `📜 𝐂𝐨𝐧𝐭𝐫𝐚𝐜𝐭: ${tStats.contract}\n` +
        `👁️ 𝐂𝐨𝐧𝐭𝐫𝐨𝐥 𝐏𝐨𝐰𝐞𝐫: ${tStats.controlPower} CP\n` +
        `💰 𝐘𝐞𝐧 (Money): $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `⚔️ 𝐖𝐢𝐧𝐬 / 𝐋𝐨𝐬𝐬𝐞𝐬: ${tStats.wins}W - ${tStats.losses}L\n` +
        `╚═════════════════════════╝`
      );
    }

    // 3. TRAIN
    if (subCommand === "train") {
      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - hunter.lastTrain < cooldown) {
        const left = Math.ceil((cooldown - (now - hunter.lastTrain)) / 1000);
        return message.reply(`⏳ Kishibe Sensei বিশ্রাম নিচ্ছেন! আবার ট্রেনিং করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const earnedMoney = Math.floor(Math.random() * 450) + 200;
      const earnedExp = Math.floor(Math.random() * 90) + 40;
      const earnedCP = Math.floor(Math.random() * 60) + 25;

      hunter.lastTrain = now;
      hunter.controlPower += earnedCP;
      const newMoney = userData.money + earnedMoney;
      const newExp = userData.exp + earnedExp;
      hunter.rank = updateRank(newExp);

      await usersData.set(senderID, {
        money: newMoney,
        exp: newExp,
        data: userData.data
      });

      return message.reply(
        `👁️ 𝐂𝐨𝐧𝐭𝐫𝐨𝐥 𝐃𝐞𝐯𝐢𝐥 & 𝐂𝐨𝐦𝐛𝐚𝐭 𝐓𝐫𝐚𝐢𝐧𝐢𝐧𝐠 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐞!\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `💰 Yen Earned: +$${earnedMoney}\n` +
        `✨ EXP Gained: +${earnedExp}\n` +
        `👁️ Control Power: +${earnedCP} CP\n` +
        `🎖️ Current Rank: ${hunter.rank}`
      );
    }

    // 4. HUNT DEVILS
    if (subCommand === "hunt") {
      const cooldown = 90 * 1000;
      const now = Date.now();
      if (now - hunter.lastHunt < cooldown) {
        const left = Math.ceil((cooldown - (now - hunter.lastHunt)) / 1000);
        return message.reply(`⏳ নতুন কোনো Devil-এর খবর এখনো আসেনি! ${left} সেকেন্ড পর আবার হান্ট করো।`);
      }

      const devils = [
        { name: "Bat Devil", reward: 500, exp: 100 },
        { name: "Eternity Devil", reward: 1050, exp: 210 },
        { name: "Katana Man (Hybrid)", reward: 1450, exp: 290 },
        { name: "Bomb Devil (Reze)", reward: 1900, exp: 380 },
        { name: "Gun Devil (20% Fragment)", reward: 2600, exp: 520 },
        { name: "Darkness Devil (Primal Fear)", reward: 3200, exp: 650 }
      ];
      const enemy = devils[Math.floor(Math.random() * devils.length)];
      const success = Math.random() < 0.76;

      hunter.lastHunt = now;

      if (success) {
        const newMoney = userData.money + enemy.reward;
        const newExp = userData.exp + enemy.exp;
        hunter.rank = updateRank(newExp);

        await usersData.set(senderID, {
          money: newMoney,
          exp: newExp,
          data: userData.data
        });

        return message.reply(
          `👉 𝐁𝐚𝐧𝐠! 𝐂𝐨𝐧𝐭𝐫𝐨𝐥 𝐃𝐞𝐯𝐢𝐥 𝐄𝐱𝐞𝐜𝐮𝐭𝐢𝐨𝐧!\n` +
          `🪚 তুমি সফলভাবে **${enemy.name}**-কে ধ্বংস করেছো!\n` +
          `💰 Bounty Reward: +$${enemy.reward}\n` +
          `✨ EXP: +${enemy.exp}`
        );
      } else {
        const lostMoney = Math.min(userData.money, 250);
        await usersData.set(senderID, {
          money: userData.money - lostMoney,
          data: userData.data
        });

        return message.reply(
          `🩸 **${enemy.name}**-এর আক্রমণে তুমি গুরুতর আহত হয়েছো!\n` +
          `🏥 রক্ত ও চিকিৎসার জন্য -$${lostMoney} Yen খরচ হয়েছে।`
        );
      }
    }

    // 5. 1v1 CONTRACT DUEL
    if (subCommand === "battle" || subCommand === "fight") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ফাইট করতে চাও তাকে মেনশন করো! যেমন: `makima battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজের সাথে ফাইট করতে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tStats = targetData.data.makima;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো `makima start` দিয়ে Devil Hunter হয়নি!");
      }

      const moves = [
        "Makima's Finger Gun: Bang! 👉",
        "Chainsaw Man: Hero of Hell Slash 🪚",
        "Fox Devil: Kon! 🦊",
        "Ritual Crush Force 👁️",
        "Angel Devil: 1000-Year Spear 🗡️"
      ];
      const winMove = moves[Math.floor(Math.random() * moves.length)];

      const userPower = hunter.controlPower + Math.floor(Math.random() * 450);
      const enemyPower = tStats.controlPower + Math.floor(Math.random() * 450);
      const prize = 600;

      if (userPower >= enemyPower) {
        hunter.wins += 1;
        tStats.losses += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `👁️ 𝐃𝐄𝐕𝐈𝐋 𝐇𝐔𝐍𝐓𝐄𝐑 𝐒𝐇𝐎𝐖𝐃𝐎𝐖𝐍! 👁️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${hunter.contract}) — ${userPower} Power\n` +
          `💥 ফিনিশিং অ্যাটাক: **${winMove}**\n` +
          `💀 পরাজিত: **${targetData.name}** (${enemyPower} Power)\n` +
          `💰 পুরস্কার: +$${prize} Yen`
        );
      } else {
        hunter.losses += 1;
        tStats.wins += 1;
        await usersData.set(senderID, { data: userData.data });
        await usersData.set(targetID, { money: targetData.money + prize, data: targetData.data });

        return message.reply(
          `👁️ 𝐃𝐄𝐕𝐈𝐋 𝐇𝐔𝐍𝐓𝐄𝐑 𝐒𝐇𝐎𝐖𝐃𝐎𝐖𝐍! 👁️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${targetData.name}** (${tStats.contract}) — ${enemyPower} Power\n` +
          `💥 ফিনিশিং অ্যাটাক: **${winMove}**\n` +
          `💀 পরাজিত: **${userData.name}** (${userPower} Power)\n` +

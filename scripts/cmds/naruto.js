module.exports = {
  config: {
    name: "naruto",
    aliases: ["shinobi", "hokage"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Naruto Shinobi RPG, Missions & 1v1 Jutsu Battle System"
    },
    category: "game",
    guide: {
      en: "{pn} start - Join Konoha & awaken your Clan/Nature\n"
        + "{pn} profile [@mention] - Check Shinobi stats\n"
        + "{pn} train - Train Chakra & Jutsu for Ryo and EXP\n"
        + "{pn} mission - Complete Shinobi Missions for rewards\n"
        + "{pn} battle @mention - 1v1 Shinobi Jutsu Duel"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.naruto) {
        data.data.naruto = {
          joined: false,
          rank: "Academy Student",
          clan: "None",
          nature: "None",
          chakra: 100,
          wins: 0,
          losses: 0,
          lastTrain: 0,
          lastMission: 0
        };
      }
      return data;
    };

    const updateRank = (exp) => {
      if (exp >= 6000) return "Hokage (Shadow of Fire)";
      if (exp >= 3500) return "Kage / Sannin";
      if (exp >= 2000) return "ANBU Black Ops";
      if (exp >= 1000) return "Jonin";
      if (exp >= 400) return "Chunin";
      if (exp >= 150) return "Genin";
      return "Academy Student";
    };

    const userData = await getUserData(senderID);
    const shinobi = userData.data.naruto;

    // 1. START / AWAKEN
    if (subCommand === "start" || subCommand === "join") {
      if (shinobi.joined) {
        return message.reply("🍥 তুমি ইতিমধ্যেই Hidden Leaf Village-এর শিনোবি! প্রোফাইল দেখতে `naruto profile` লেখো।");
      }

      const clans = ["Uzumaki", "Uchiha", "Hyuga", "Hatake", "Senju", "Nara"];
      const natures = [
        "🔥 Fire Release (Katon)",
        "⚡ Lightning Release (Raiton)",
        "🌪️ Wind Release (Futon)",
        "💧 Water Release (Suiton)",
        "🪨 Earth Release (Doton)"
      ];

      const chosenClan = clans[Math.floor(Math.random() * clans.length)];
      const chosenNature = natures[Math.floor(Math.random() * natures.length)];

      shinobi.joined = true;
      shinobi.clan = chosenClan;
      shinobi.nature = chosenNature;
      shinobi.chakra = 500;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐊𝐎𝐍𝐎𝐇𝐀 𝐒𝐇𝐈𝐍𝐎𝐁𝐈 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${userData.name}\n` +
        `🧬 𝐂𝐥𝐚𝐧: ${chosenClan} Clan\n` +
        `🌀 𝐂𝐡𝐚𝐤𝐫𝐚 𝐍𝐚𝐭𝐮𝐫𝐞: ${chosenNature}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${shinobi.rank}\n` +
        `💠 𝐂𝐡𝐚𝐤𝐫𝐚: 500 CP\n` +
        `╚══════════════════════╝\n` +
        `"I never go back on my word! That's my nindo: my ninja way!"`
      );
    }

    if (["profile", "train", "mission", "battle"].includes(subCommand) && !shinobi.joined) {
      return message.reply("⚠️ শিনোবি জার্নি শুরু করতে প্রথমে `naruto start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tStats = targetData.data.naruto;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো শিনোবি হিসেবে জয়েন করেনি!");
      }

      tStats.rank = updateRank(targetData.exp);
      await usersData.set(targetID, { data: targetData.data });

      return message.reply(
        `╔══✦ 𝐒𝐇𝐈𝐍𝐎𝐁𝐈 𝐍𝐈𝐍𝐉𝐀 𝐂𝐀𝐑𝐃 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${targetData.name}\n` +
        `🧬 𝐂𝐥𝐚𝐧: ${tStats.clan}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${tStats.rank}\n` +
        `🌀 𝐍𝐚𝐭𝐮𝐫𝐞: ${tStats.nature}\n` +
        `💠 𝐂𝐡𝐚𝐤𝐫𝐚: ${tStats.chakra} CP\n` +
        `💰 𝐑𝐲𝐨 (Money): $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `⚔️ 𝐖𝐢𝐧𝐬 / 𝐋𝐨𝐬𝐬𝐞𝐬: ${tStats.wins}W - ${tStats.losses}L\n` +
        `╚════════════════════════╝`
      );
    }

    // 3. TRAIN
    if (subCommand === "train") {
      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - shinobi.lastTrain < cooldown) {
        const left = Math.ceil((cooldown - (now - shinobi.lastTrain)) / 1000);
        return message.reply(`⏳ Kakashi Sensei বিশ্রাম নিচ্ছেন! আবার ট্রেনিং করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const earnedMoney = Math.floor(Math.random() * 450) + 200;
      const earnedExp = Math.floor(Math.random() * 90) + 40;
      const earnedChakra = Math.floor(Math.random() * 60) + 25;

      shinobi.lastTrain = now;
      shinobi.chakra += earnedChakra;
      const newMoney = userData.money + earnedMoney;
      const newExp = userData.exp + earnedExp;
      shinobi.rank = updateRank(newExp);

      await usersData.set(senderID, {
        money: newMoney,
        exp: newExp,
        data: userData.data
      });

      return message.reply(
        `🍥 𝐑𝐚𝐬𝐞𝐧𝐠𝐚𝐧 & 𝐂𝐡𝐚𝐤𝐫𝐚 𝐓𝐫𝐚𝐢𝐧𝐢𝐧𝐠 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐞!\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `💰 Ryo Earned: +$${earnedMoney}\n` +
        `✨ EXP Gained: +${earnedExp}\n` +
        `💠 Chakra: +${earnedChakra} CP\n` +
        `🎖️ Current Rank: ${shinobi.rank}`
      );
    }

    // 4. MISSION
    if (subCommand === "mission") {
      const cooldown = 90 * 1000;
      const now = Date.now();
      if (now - shinobi.lastMission < cooldown) {
        const left = Math.ceil((cooldown - (now - shinobi.lastMission)) / 1000);
        return message.reply(`⏳ Hokage অফিসে এখন কোনো নতুন মিশন নেই! ${left} সেকেন্ড পর আবার এসো।`);
      }

      const missions = [
        { name: "D-Rank: Find Lost Tora Cat", reward: 400, exp: 80 },
        { name: "C-Rank: Escort Bridge Builder Tazuna", reward: 800, exp: 160 },
        { name: "B-Rank: Capture Rogue Ninja Zabuza", reward: 1200, exp: 250 },
        { name: "A-Rank: Defend Konoha from Akatsuki", reward: 1700, exp: 350 },
        { name: "S-Rank: Seal Kaguya Otsutsuki", reward: 2500, exp: 500 }
      ];
      const mission = missions[Math.floor(Math.random() * missions.length)];
      const success = Math.random() < 0.78;

      shinobi.lastMission = now;

      if (success) {
        const newMoney = userData.money + mission.reward;
        const newExp = userData.exp + mission.exp;
        shinobi.rank = updateRank(newExp);

        await usersData.set(senderID, {
          money: newMoney,
          exp: newExp,
          data: userData.data
        });

        return message.reply(
          `📜 𝐌𝐢𝐬𝐬𝐢𝐨𝐧 𝐀𝐜𝐜𝐨𝐦𝐩𝐥𝐢𝐬𝐡𝐞𝐝!\n` +
          `🎯 Task: **${mission.name}**\n` +
          `💰 Reward: +$${mission.reward}\n` +
          `✨ EXP: +${mission.exp}`
        );
      } else {
        const lostMoney = Math.min(userData.money, 250);
        await usersData.set(senderID, {
          money: userData.money - lostMoney,
          data: userData.data
        });

        return message.reply(
          `💥 **${mission.name}** মিশনে Akatsuki অ্যাম্বুশ করেছিল!\n` +
          `🏥 Tsunade-র কাছে চিকিৎসার জন্য -$${lostMoney} খরচ হয়েছে।`
        );
      }
    }

    // 5. 1v1 JUTSU BATTLE
    if (subCommand === "battle" || subCommand === "fight") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ফাইট করতে চাও তাকে মেনশন করো! যেমন: `naruto battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজের Shadow Clone-এর সাথে ফাইট করতে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tStats = targetData.data.naruto;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো `naruto start` দিয়ে শিনোবি হয়নি!");
      }

      const jutsus = [
        "Rasenshuriken",
        "Chidori",
        "Amaterasu",
        "Tailed Beast Bomb",
        "Susanoo Slash",
        "Eight Gates: Night Guy"
      ];
      const winJutsu = jutsus[Math.floor(Math.random() * jutsus.length)];

      const userPower = shinobi.chakra + Math.floor(Math.random() * 450);
      const enemyPower = tStats.chakra + Math.floor(Math.random() * 450);
      const prize = 600;

      if (userPower >= enemyPower) {
        shinobi.wins += 1;
        tStats.losses += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `🍥 𝐒𝐇𝐈𝐍𝐎𝐁𝐈 𝐉𝐔𝐓𝐒𝐔 𝐂𝐋𝐀𝐒𝐇! 🍥\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${shinobi.clan}) — ${userPower} Power\n` +
          `⚡ ফিনিশিং জুতসু: **${winJutsu}**\n` +
          `💀 পরাজিত: **${targetData.name}** (${enemyPower} Power)\n` +
          `💰 পুরস্কার: +$${prize}`
        );
      } else {
        shinobi.losses += 1;
        tStats.wins += 1;
        await usersData.set(senderID, { data: userData.data });
        await usersData.set(targetID, { money: targetData.money + prize, data: targetData.data });

        return message.reply(
          `🍥 𝐒𝐇𝐈𝐍𝐎𝐁𝐈 𝐉𝐔𝐓𝐒𝐔 𝐂𝐋𝐀𝐒𝐇! 🍥\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${targetData.name}** (${tStats.clan}) — ${enemyPower} Power\n` +
          `⚡ ফিনিশিং জুতসু: **${winJutsu}**\n` +
          `💀 পরাজিত: **${userData.name}** (${userPower} Power)\n` +
          `💰 **${targetData.name}** জিতে নিয়েছে +$${prize}!`
        );
      }
    }

    // DEFAULT HELP MENU
    return message.reply(
      `╔══✦ 𝐍𝐀𝐑𝐔𝐓𝐎 𝐒𝐇𝐈𝐍𝐎𝐁𝐈 𝐒𝐘𝐒𝐓𝐄𝐌 ✦══╗\n` +
      `🔹 naruto start - শিনোবি হিসেবে জয়েন করো\n` +
      `🔹 naruto profile - তোমার নিনজা কার্ড দেখো\n` +
      `🔹 naruto train - চক্র ও জুতসু ট্রেনিং করো\n` +
      `🔹 naruto mission - মিশন কমপ্লিট করে Ryo জেতো\n` +
      `🔹 naruto battle @mention - ১v১ জুতসু ব্যাটল করো\n` +

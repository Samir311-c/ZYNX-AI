module.exports = {
  config: {
    name: "luffy",
    aliases: ["onepiece", "pirate", "nika"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "One Piece Luffy Pirate RPG, Bounty Hunts & 1v1 Haki Battle"
    },
    category: "game",
    guide: {
      en: "{pn} start - Set sail & awaken your Devil Fruit\n"
        + "{pn} profile [@mention] - Check Pirate Wanted Poster & stats\n"
        + "{pn} train - Train Haki & Gear mastery for Berries and Bounty\n"
        + "{pn} hunt - Raid Marines & Warlords for huge Bounty\n"
        + "{pn} battle @mention - 1v1 Pirate Clash"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.luffy) {
        data.data.luffy = {
          joined: false,
          rank: "Rookie Pirate",
          crew: "None",
          fruit: "None",
          bounty: 30000000,
          haki: 100,
          wins: 0,
          losses: 0,
          lastTrain: 0,
          lastHunt: 0
        };
      }
      return data;
    };

    const updateRank = (exp) => {
      if (exp >= 6000) return "Pirate King (Sun God Nika)";
      if (exp >= 3500) return "Yonko (Four Emperors)";
      if (exp >= 2000) return "Worst Generation Supernova";
      if (exp >= 1000) return "Grand Line Captain";
      if (exp >= 400) return "East Blue Pirate";
      return "Rookie Pirate";
    };

    const userData = await getUserData(senderID);
    const pirate = userData.data.luffy;

    // 1. START / SET SAIL
    if (subCommand === "start" || subCommand === "join") {
      if (pirate.joined) {
        return message.reply("🏴‍☠️ তুমি ইতিমধ্যেই সমুদ্রে যাত্রা শুরু করেছো! ওয়ান্টেড পোস্টার দেখতে `luffy profile` লেখো।");
      }

      const crews = [
        "Straw Hat Pirates 👒",
        "Heart Pirates 💛",
        "Kid Pirates ⚙️",
        "Red Hair Pirates 🚩",
        "Whitebeard Pirates 🌙",
        "Cross Guild 🤡"
      ];
      const fruits = [
        "Hito Hito no Mi, Model: Nika (Gear 5)",
        "Gomu Gomu no Mi",
        "Mera Mera no Mi (Flame)",
        "Ope Ope no Mi (Room)",
        "Gura Gura no Mi (Quake)",
        "Yami Yami no Mi (Darkness)"
      ];

      const chosenCrew = crews[Math.floor(Math.random() * crews.length)];
      const chosenFruit = fruits[Math.floor(Math.random() * fruits.length)];

      pirate.joined = true;
      pirate.crew = chosenCrew;
      pirate.fruit = chosenFruit;
      pirate.bounty = 30000000;
      pirate.haki = 500;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐏𝐈𝐑𝐀𝐓𝐄 𝐀𝐖𝐀𝐊𝐄𝐍𝐈𝐍𝐆 ✦══╗\n` +
        `👤 𝐂𝐚𝐩𝐭𝐚𝐢𝐧: ${userData.name}\n` +
        `🏴‍☠️ 𝐂𝐫𝐞𝐰: ${chosenCrew}\n` +
        `🍈 𝐃𝐞𝐯𝐢𝐥 𝐅𝐫𝐮𝐢𝐭: ${chosenFruit}\n` +
        `🎖️ 𝐓𝐢𝐭𝐥𝐞: ${pirate.rank}\n` +
        `📜 𝐈𝐧𝐢𝐭𝐢𝐚𝐥 𝐁𝐨𝐮𝐧𝐭𝐲: ฿30,000,000\n` +
        `⚡ 𝐇𝐚𝐤𝐢 𝐏𝐨𝐰𝐞𝐫: 500 HP\n` +
        `╚══════════════════════╝\n` +
        `"Kaizoku ou ni, ore wa naru!"`
      );
    }

    if (["profile", "train", "hunt", "battle"].includes(subCommand) && !pirate.joined) {
      return message.reply("⚠️ পাইরেট জার্নি শুরু করতে এবং ডেভিল ফ্রুট পেতে প্রথমে `luffy start` লেখো!");
    }

    // 2. PROFILE / WANTED POSTER
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tStats = targetData.data.luffy;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো সমুদ্রে যাত্রা শুরু করেনি!");
      }

      tStats.rank = updateRank(targetData.exp);
      await usersData.set(targetID, { data: targetData.data });

      return message.reply(
        `╔══✦ 𝐖𝐀𝐍𝐓𝐄𝐃: 𝐃𝐄𝐀𝐃 𝐎𝐑 𝐀𝐋𝐈𝐕𝐄 ✦══╗\n` +
        `👤 𝐏𝐢𝐫𝐚𝐭𝐞: ${targetData.name}\n` +
        `🏴‍☠️ 𝐂𝐫𝐞𝐰: ${tStats.crew}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${tStats.rank}\n` +
        `🍈 𝐅𝐫𝐮𝐢𝐭: ${tStats.fruit}\n` +
        `📜 𝐁𝐨𝐮𝐧𝐭𝐲: ฿${tStats.bounty.toLocaleString()}\n` +
        `⚡ 𝐇𝐚𝐤𝐢: ${tStats.haki} HP\n` +
        `💰 𝐁𝐞𝐫𝐫𝐢𝐞𝐬 (Money): $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `⚔️ 𝐖𝐢𝐧𝐬 / 𝐋𝐨𝐬𝐬𝐞𝐬: ${tStats.wins}W - ${tStats.losses}L\n` +
        `╚═════════════════════════╝`
      );
    }

    // 3. TRAIN HAKI & GEARS
    if (subCommand === "train") {
      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - pirate.lastTrain < cooldown) {
        const left = Math.ceil((cooldown - (now - pirate.lastTrain)) / 1000);
        return message.reply(`⏳ Rayleigh বলছেন একটু বিশ্রাম নিতে! আবার হাকি ট্রেনিং করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const earnedMoney = Math.floor(Math.random() * 450) + 200;
      const earnedExp = Math.floor(Math.random() * 90) + 40;
      const earnedHaki = Math.floor(Math.random() * 60) + 25;
      const bountyGain = (Math.floor(Math.random() * 15) + 5) * 1000000;

      pirate.lastTrain = now;
      pirate.haki += earnedHaki;
      pirate.bounty += bountyGain;
      const newMoney = userData.money + earnedMoney;
      const newExp = userData.exp + earnedExp;
      pirate.rank = updateRank(newExp);

      await usersData.set(senderID, {
        money: newMoney,
        exp: newExp,
        data: userData.data
      });

      return message.reply(
        `⚡ 𝐂𝐨𝐧𝐪𝐮𝐞𝐫𝐨𝐫'𝐬 𝐇𝐚𝐤𝐢 & 𝐆𝐞𝐚𝐫 𝐓𝐫𝐚𝐢𝐧𝐢𝐧𝐠 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐞!\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `💰 Berries Earned: +$${earnedMoney}\n` +
        `📜 Bounty Increased: +฿${bountyGain.toLocaleString()}\n` +
        `✨ EXP Gained: +${earnedExp}\n` +
        `⚡ Haki Power: +${earnedHaki} HP\n` +
        `🎖️ Current Title: ${pirate.rank}`
      );
    }

    // 4. HUNT MARINES & YONKO
    if (subCommand === "hunt") {
      const cooldown = 90 * 1000;
      const now = Date.now();
      if (now - pirate.lastHunt < cooldown) {
        const left = Math.ceil((cooldown - (now - pirate.lastHunt)) / 1000);
        return message.reply(`⏳ নতুন কোনো শত্রু জাহাজ এখনো দেখা যায়নি! ${left} সেকেন্ড পর আবার হান্ট করো।`);
      }

      const enemies = [
        { name: "Marine Captain Smoker", reward: 550, exp: 110, bounty: 25000000 },
        { name: "Donquixote Doflamingo", reward: 1100, exp: 230, bounty: 60000000 },
        { name: "Charlotte Katakuri", reward: 1500, exp: 310, bounty: 100000000 },
        { name: "Admiral Kizaru", reward: 1950, exp: 390, bounty: 150000000 },
        { name: "Kaido of the Beasts (Yonko)", reward: 2700, exp: 550, bounty: 300000000 }
      ];
      const enemy = enemies[Math.floor(Math.random() * enemies.length)];
      const success = Math.random() < 0.76;

      pirate.lastHunt = now;

      if (success) {
        const newMoney = userData.money + enemy.reward;
        const newExp = userData.exp + enemy.exp;
        pirate.bounty += enemy.bounty;
        pirate.rank = updateRank(newExp);

        await usersData.set(senderID, {
          money: newMoney,
          exp: newExp,
          data: userData.data
        });

        return message.reply(
          `🥁 𝐆𝐞𝐚𝐫 𝟓: 𝐁𝐚𝐣𝐫𝐚𝐧𝐠 𝐆𝐮𝐧!\n` +
          `🏴‍☠️ তুমি সফলভাবে **${enemy.name}**-কে পরাজিত করেছো!\n` +
          `💰 Loot: +$${enemy.reward}\n` +
          `📜 Bounty Up: +฿${enemy.bounty.toLocaleString()}\n` +
          `✨ EXP: +${enemy.exp}`
        );
      } else {
        const lostMoney = Math.min(userData.money, 250);
        await usersData.set(senderID, {
          money: userData.money - lostMoney,
          data: userData.data
        });

        return message.reply(
          `💥 **${enemy.name}**-এর আক্রমণে তোমার জাহাজ ক্ষতিগ্রস্ত হয়েছে!\n` +
          `🩺 Chopper-এর চিকিৎসার জন্য -$${lostMoney} Berries খরচ হয়েছে।`
        );
      }
    }

    // 5. 1v1 PIRATE CLASH
    if (subCommand === "battle" || subCommand === "fight") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ফাইট করতে চাও তাকে মেনশন করো! যেমন: `luffy battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজের সাথে ফাইট করতে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tStats = targetData.data.luffy;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো `luffy start` দিয়ে পাইরেট হয়নি!");
      }

      const attacks = [
        "Gomu Gomu no Bajrang Gun",
        "Gomu Gomu no Red Roc",
        "King Kong Gun",
        "Divine Departure (Kamusari)",
        "Room: Shock Wille"
      ];
      const winAttack = attacks[Math.floor(Math.random() * attacks.length)];

      const userPower = pirate.haki + Math.floor(Math.random() * 450);
      const enemyPower = tStats.haki + Math.floor(Math.random() * 450);
      const prize = 600;
      const bountyWin = 20000000;

      if (userPower >= enemyPower) {
        pirate.wins += 1;
        pirate.bounty += bountyWin;
        tStats.losses += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `🏴‍☠️ 𝐆𝐑𝐀𝐍𝐃 𝐋𝐈𝐍𝐄 𝐏𝐈𝐑𝐀𝐓𝐄 𝐂𝐋𝐀𝐒𝐇! 🏴‍☠️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${pirate.crew}) — ${userPower} Power\n` +
          `💥 ফিনিশিং মুভ: **${winAttack}**\n` +
          `💀 পরাজিত: **${targetData.name}** (${enemyPower} Power)\n` +
          `💰 পুরস্কার: +$${prize} | 📜 Bounty: +฿${bountyWin.toLocaleString()}`
        );
      } else {
        pirate.losses += 1;
        tStats.wins += 1;
        tStats.bounty += bountyWin;
        await usersData.set(senderID, { data: userData.data });

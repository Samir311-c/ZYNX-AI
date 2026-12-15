module.exports = {
  config: {
    name: "jinwoo",
    aliases: ["sololeveling", "monarch", "shadow"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Solo Leveling Sung Jinwoo Hunter RPG, Dungeon Raids & Shadow Extraction"
    },
    category: "game",
    guide: {
      en: "{pn} start - Awaken as a Player of the System\n"
        + "{pn} profile [@mention] - Check Hunter Rank, Shadows & stats\n"
        + "{pn} train - Complete Daily Quest (100 Push-ups, 10km Run)\n"
        + "{pn} raid - Clear Red Gate Dungeons & extract Shadows\n"
        + "{pn} battle @mention - 1v1 Shadow Monarch Duel"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.jinwoo) {
        data.data.jinwoo = {
          joined: false,
          rank: "E-Rank Hunter",
          class: "None",
          shadows: [],
          shadowPower: 100,
          wins: 0,
          losses: 0,
          lastTrain: 0,
          lastRaid: 0
        };
      }
      return data;
    };

    const updateRank = (exp) => {
      if (exp >= 6000) return "Shadow Monarch (King of the Dead)";
      if (exp >= 3500) return "National Level Hunter";
      if (exp >= 2000) return "S-Rank Hunter";
      if (exp >= 1000) return "A-Rank Hunter";
      if (exp >= 400) return "B-Rank Hunter";
      if (exp >= 150) return "C-Rank Hunter";
      return "E-Rank Hunter";
    };

    const userData = await getUserData(senderID);
    const hunter = userData.data.jinwoo;

    // 1. START / AWAKEN
    if (subCommand === "start" || subCommand === "awaken") {
      if (hunter.joined) {
        return message.reply("🗡️ তুমি ইতিমধ্যেই System-এর Player হিসেবে জেগে উঠেছো! স্ট্যাটাস দেখতে `jinwoo profile` লেখো।");
      }

      const classes = [
        "Shadow Monarch 👑",
        "Assassin (Dagger Master) 🗡️",
        "Necromancer 💀",
        "Mage (Elemental) 🔮",
        "Tank (Heavy Shield) 🛡️"
      ];
      const chosenClass = classes[Math.floor(Math.random() * classes.length)];

      hunter.joined = true;
      hunter.class = chosenClass;
      hunter.shadows = ["Igris (Knight)"];
      hunter.shadowPower = 500;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐒𝐘𝐒𝐓𝐄𝐌 𝐀𝐖𝐀𝐊𝐄𝐍𝐈𝐍𝐆 ✦══╗\n` +
        `👤 𝐏𝐥𝐚𝐲𝐞𝐫: ${userData.name}\n` +
        `⚔️ 𝐂𝐥𝐚𝐬𝐬: ${chosenClass}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${hunter.rank}\n` +
        `👥 𝐒𝐭𝐚𝐫𝐭𝐞𝐫 𝐒𝐡𝐚𝐝𝐨𝐰: Igris (Knight)\n` +
        `🖤 𝐒𝐡𝐚𝐝𝐨𝐰 𝐏𝐨𝐰𝐞𝐫: 500 SP\n` +
        `╚══════════════════════╝\n` +
        `"Arise."`
      );
    }

    if (["profile", "train", "raid", "battle"].includes(subCommand) && !hunter.joined) {
      return message.reply("⚠️ হান্টার হিসেবে জাগতে এবং সিস্টেম আনলক করতে প্রথমে `jinwoo start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tStats = targetData.data.jinwoo;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো System-এ জয়েন করেনি!");
      }

      tStats.rank = updateRank(targetData.exp);
      await usersData.set(targetID, { data: targetData.data });

      const shadowList = tStats.shadows.length > 0 ? tStats.shadows.join(", ") : "None";

      return message.reply(
        `╔══✦ 𝐇𝐔𝐍𝐓𝐄𝐑 𝐒𝐓𝐀𝐓𝐔𝐒 𝐖𝐈𝐍𝐃𝐎𝐖 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${targetData.name}\n` +
        `⚔️ 𝐂𝐥𝐚𝐬𝐬: ${tStats.class}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${tStats.rank}\n` +
        `🖤 𝐒𝐡𝐚𝐝𝐨𝐰 𝐏𝐨𝐰𝐞𝐫: ${tStats.shadowPower} SP\n` +
        `👥 𝐒𝐡𝐚𝐝𝐨𝐰 𝐀𝐫𝐦𝐲 (${tStats.shadows.length}): ${shadowList}\n` +
        `💰 𝐆𝐨𝐥𝐝 (Money): $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `🏆 𝐖𝐢𝐧𝐬 / 𝐋𝐨𝐬𝐬𝐞𝐬: ${tStats.wins}W - ${tStats.losses}L\n` +
        `╚═══════════════════════════╝`
      );
    }

    // 3. TRAIN (DAILY QUEST)
    if (subCommand === "train") {
      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - hunter.lastTrain < cooldown) {
        const left = Math.ceil((cooldown - (now - hunter.lastTrain)) / 1000);
        return message.reply(`⏳ ডেইলি কোয়েস্ট কুলডাউন চলছে! আবার ট্রেনিং করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const earnedMoney = Math.floor(Math.random() * 450) + 200;
      const earnedExp = Math.floor(Math.random() * 90) + 40;
      const earnedSP = Math.floor(Math.random() * 60) + 25;

      hunter.lastTrain = now;
      hunter.shadowPower += earnedSP;
      const newMoney = userData.money + earnedMoney;
      const newExp = userData.exp + earnedExp;
      hunter.rank = updateRank(newExp);

      await usersData.set(senderID, {
        money: newMoney,
        exp: newExp,
        data: userData.data
      });

      return message.reply(
        `💪 𝐃𝐚𝐢𝐥𝐲 𝐐𝐮𝐞𝐬𝐭: 𝐒𝐭𝐫𝐞𝐧𝐠𝐭𝐡 𝐓𝐫𝐚𝐢𝐧𝐢𝐧𝐠 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐞!\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `💰 Gold Earned: +$${earnedMoney}\n` +
        `✨ EXP Gained: +${earnedExp}\n` +
        `🖤 Shadow Power: +${earnedSP} SP\n` +
        `🎖️ Current Rank: ${hunter.rank}`
      );
    }

    // 4. DUNGEON RAID & SHADOW EXTRACTION
    if (subCommand === "raid") {
      const cooldown = 90 * 1000;
      const now = Date.now();
      if (now - hunter.lastRaid < cooldown) {
        const left = Math.ceil((cooldown - (now - hunter.lastRaid)) / 1000);
        return message.reply(`⏳ নতুন কোনো Dungeon Gate এখনো খোলেনি! ${left} সেকেন্ড পর আবার রেইড করো।`);
      }

      const bosses = [
        { name: "Steel-Fanged Lycan", shadow: "Tank (Ice Bear)", reward: 500, exp: 100 },
        { name: "High Orc Warlord Kargalgan", shadow: "Tusk (High Orc)", reward: 1100, exp: 220 },
        { name: "Ice Elf Barca", shadow: "Iron (Shadow Knight)", reward: 1500, exp: 300 },
        { name: "Ant King Beru (Jeju Island)", shadow: "Beru (Marshal Grade)", reward: 2200, exp: 450 },
        { name: "Dragon Monarch Antares", shadow: "Kaisel (Sky Dragon)", reward: 3000, exp: 600 }
      ];
      const boss = bosses[Math.floor(Math.random() * bosses.length)];
      const success = Math.random() < 0.76;

      hunter.lastRaid = now;

      if (success) {
        const newMoney = userData.money + boss.reward;
        const newExp = userData.exp + boss.exp;
        hunter.rank = updateRank(newExp);

        let extractMsg = "";
        if (!hunter.shadows.includes(boss.shadow) && Math.random() < 0.5) {
          hunter.shadows.push(boss.shadow);
          hunter.shadowPower += 150;
          extractMsg = `\n👥 𝐀𝐑𝐈𝐒𝐄! নতুন শ্যাডো আনলক হয়েছে: **${boss.shadow}** (+150 SP)!`;
        }

        await usersData.set(senderID, {
          money: newMoney,
          exp: newExp,
          data: userData.data
        });

        return message.reply(
          `🗡️ 𝐃𝐔𝐍𝐆𝐄𝐎𝐍 𝐂𝐋𝐄𝐀𝐑𝐄𝐃!\n` +
          `তুমি সফলভাবে **${boss.name}**-কে পরাজিত করেছো!\n` +
          `💰 Reward: +$${boss.reward} | ✨ EXP: +${boss.exp}${extractMsg}`
        );
      } else {
        const lostMoney = Math.min(userData.money, 250);
        await usersData.set(senderID, {
          money: userData.money - lostMoney,
          data: userData.data
        });

        return message.reply(
          `💀 Red Gate ডানজনে **${boss.name}**-এর কাছে তুমি পরাজিত হয়েছো!\n` +
          `🧪 Healing Potion কিনতে -$${lostMoney} Gold খরচ হয়েছে।`
        );
      }
    }

    // 5. 1v1 SHADOW MONARCH DUEL
    if (subCommand === "battle" || subCommand === "fight") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ডুয়েল লড়তে চাও তাকে মেনশন করো! যেমন: `jinwoo battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজের শ্যাডোর সাথে লড়তে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tStats = targetData.data.jinwoo;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো `jinwoo start` দিয়ে হান্টার হয়নি!");
      }

      const skills = [
        "Ruler's Authority",
        "Mutilation (Kamish's Wrath)",
        "Monarch's Domain: Shadow Swarm",
        "Dragon's Fear Roar",
        "Beru's Gluttony Slash"
      ];
      const winSkill = skills[Math.floor(Math.random() * skills.length)];

      const userPower = hunter.shadowPower + Math.floor(Math.random() * 450);
      const enemyPower = tStats.shadowPower + Math.floor(Math.random() * 450);
      const prize = 600;

      if (userPower >= enemyPower) {
        hunter.wins += 1;
        tStats.losses += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `👑 𝐒𝐇𝐀𝐃𝐎𝐖 𝐌𝐎𝐍𝐀𝐑𝐂𝐇 𝐃𝐔𝐄𝐋! 👑\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${hunter.rank}) — ${userPower} Power\n` +
          `🗡️ ফিনিশিং স্কিল: **${winSkill}**\n` +
          `💀 পরাজিত: **${targetData.name}** (${enemyPower} Power)\n` +
          `💰 পুরস্কার: +$${prize} Gold`
        );
      } else {
        hunter.losses += 1;
        tStats.wins += 1;
        await usersData.set(senderID, { data: userData.data });
        await usersData.set(targetID, { money: targetData.money + prize, data: targetData.data });

        return message.reply(
          `👑 𝐒𝐇𝐀𝐃𝐎𝐖 𝐌𝐎𝐍𝐀𝐑𝐂𝐇 𝐃𝐔𝐄𝐋! 👑\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${targetData.name}** (${tStats.rank}) — ${enemyPower} Power\n` +
          `🗡️ ফিনিশিং স্কিল: **${winSkill}**\n` +

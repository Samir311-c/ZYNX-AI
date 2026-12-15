module.exports = {
  config: {
    name: "asta",
    aliases: ["blackclover", "antimagic"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Black Clover Asta Anti-Magic RPG, Devil Hunts & 1v1 Battle"
    },
    category: "game",
    guide: {
      en: "{pn} start - Receive your 5-Leaf Grimoire & join a Squad\n"
        + "{pn} profile [@mention] - Check Magic Knight stats\n"
        + "{pn} train - Train Physical Strength & Anti-Magic\n"
        + "{pn} hunt - Defeat Devils & Rogue Mages\n"
        + "{pn} battle @mention - 1v1 Magic Knight Duel"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.asta) {
        data.data.asta = {
          joined: false,
          rank: "Junior Magic Knight",
          squad: "None",
          sword: "None",
          antiMagic: 100,
          wins: 0,
          losses: 0,
          lastTrain: 0,
          lastHunt: 0
        };
      }
      return data;
    };

    const updateRank = (exp) => {
      if (exp >= 6000) return "Wizard King (Magic Emperor)";
      if (exp >= 3500) return "Grand Magic Knight (Captain)";
      if (exp >= 2000) return "Senior Magic Knight (1st Class)";
      if (exp >= 1000) return "Intermediate Magic Knight";
      if (exp >= 400) return "Junior Magic Knight (1st Class)";
      return "Junior Magic Knight";
    };

    const userData = await getUserData(senderID);
    const knight = userData.data.asta;

    // 1. START / AWAKEN
    if (subCommand === "start" || subCommand === "join") {
      if (knight.joined) {
        return message.reply("♣️ তুমি ইতিমধ্যেই Clover Kingdom-এর একজন Magic Knight! স্ট্যাটাস দেখতে `asta profile` লেখো।");
      }

      const squads = [
        "Black Bulls 🐂",
        "Golden Dawn 🌟",
        "Silver Eagles 🦅",
        "Crimson Lion Kings 🦁",
        "Blue Rose Knights 🌹",
        "Green Mantises 🦗"
      ];
      const swords = [
        "Demon-Slayer Sword",
        "Demon-Dweller Sword",
        "Demon-Destroyer Sword",
        "Demon-Slasher Katana"
      ];

      const chosenSquad = squads[Math.floor(Math.random() * squads.length)];
      const chosenSword = swords[Math.floor(Math.random() * swords.length)];

      knight.joined = true;
      knight.squad = chosenSquad;
      knight.sword = chosenSword;
      knight.antiMagic = 500;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝟓-𝐋𝐄𝐀𝐅 𝐆𝐑𝐈𝐌𝐎𝐈𝐑𝐄 ✦══╗\n` +
        `👤 𝐊𝐧𝐢𝐠𝐡𝐭: ${userData.name}\n` +
        `🛡️ 𝐒𝐪𝐮𝐚𝐝: ${chosenSquad}\n` +
        `🗡️ 𝐖𝐞𝐚𝐩𝐨𝐧: ${chosenSword}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${knight.rank}\n` +
        `🖤 𝐀𝐧𝐭𝐢-𝐌𝐚𝐠𝐢𝐜: 500 AM\n` +
        `╚══════════════════════╝\n` +
        `"My magic is never giving up!"`
      );
    }

    if (["profile", "train", "hunt", "battle"].includes(subCommand) && !knight.joined) {
      return message.reply("⚠️ Magic Knight হতে এবং ৫-পাতার গ্রিমোয়ার পেতে প্রথমে `asta start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tStats = targetData.data.asta;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো Magic Knight হিসেবে জয়েন করেনি!");
      }

      tStats.rank = updateRank(targetData.exp);
      await usersData.set(targetID, { data: targetData.data });

      return message.reply(
        `╔══✦ 𝐌𝐀𝐆𝐈𝐂 𝐊𝐍𝐈𝐆𝐇𝐓 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${targetData.name}\n` +
        `🛡️ 𝐒𝐪𝐮𝐚𝐝: ${tStats.squad}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${tStats.rank}\n` +
        `🗡️ 𝐒𝐰𝐨𝐫𝐝: ${tStats.sword}\n` +
        `🖤 𝐀𝐧𝐭𝐢-𝐌𝐚𝐠𝐢𝐜: ${tStats.antiMagic} AM\n` +
        `💰 𝐘𝐮𝐥 (Money): $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `⚔️ 𝐖𝐢𝐧𝐬 / 𝐋𝐨𝐬𝐬𝐞𝐬: ${tStats.wins}W - ${tStats.losses}L\n` +
        `╚═════════════════════════╝`
      );
    }

    // 3. TRAIN
    if (subCommand === "train") {
      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - knight.lastTrain < cooldown) {
        const left = Math.ceil((cooldown - (now - knight.lastTrain)) / 1000);
        return message.reply(`⏳ Captain Yami বলছেন একটু বিশ্রাম নিতে! আবার ট্রেনিং করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const earnedMoney = Math.floor(Math.random() * 450) + 200;
      const earnedExp = Math.floor(Math.random() * 90) + 40;
      const earnedAM = Math.floor(Math.random() * 60) + 25;

      knight.lastTrain = now;
      knight.antiMagic += earnedAM;
      const newMoney = userData.money + earnedMoney;
      const newExp = userData.exp + earnedExp;
      knight.rank = updateRank(newExp);

      await usersData.set(senderID, {
        money: newMoney,
        exp: newExp,
        data: userData.data
      });

      return message.reply(
        `💪 𝟏,𝟎𝟎𝟎 𝐏𝐮𝐬𝐡-𝐮𝐩𝐬 & 𝐀𝐧𝐭𝐢-𝐌𝐚𝐠𝐢𝐜 𝐓𝐫𝐚𝐢𝐧𝐢𝐧𝐠 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐞!\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `💰 Yul Earned: +$${earnedMoney}\n` +
        `✨ EXP Gained: +${earnedExp}\n` +
        `🖤 Anti-Magic: +${earnedAM} AM\n` +
        `🎖️ Current Rank: ${knight.rank}`
      );
    }

    // 4. HUNT DEVILS
    if (subCommand === "hunt") {
      const cooldown = 90 * 1000;
      const now = Date.now();
      if (now - knight.lastHunt < cooldown) {
        const left = Math.ceil((cooldown - (now - knight.lastHunt)) / 1000);
        return message.reply(`⏳ নতুন কোনো Devil এখনো দেখা যায়নি! ${left} সেকেন্ড পর আবার হান্ট করো।`);
      }

      const devils = [
        { name: "Eye of the Midnight Sun Mage", reward: 500, exp: 100 },
        { name: "Zagred (Word Soul Devil)", reward: 1100, exp: 220 },
        { name: "Dante Zogratis (Dark Triad)", reward: 1500, exp: 300 },
        { name: "Lilith & Naamah (Twin Devils)", reward: 1900, exp: 380 },
        { name: "Lucifero (King of Devils)", reward: 2600, exp: 520 }
      ];
      const enemy = devils[Math.floor(Math.random() * devils.length)];
      const success = Math.random() < 0.76;

      knight.lastHunt = now;

      if (success) {
        const newMoney = userData.money + enemy.reward;
        const newExp = userData.exp + enemy.exp;
        knight.rank = updateRank(newExp);

        await usersData.set(senderID, {
          money: newMoney,
          exp: newExp,
          data: userData.data
        });

        return message.reply(
          `🖤 𝐃𝐞𝐯𝐢𝐥 𝐔𝐧𝐢𝐨𝐧: 𝐁𝐥𝐚𝐜𝐤 𝐃𝐢𝐯𝐢𝐝𝐞𝐫!\n` +
          `⚔️ তুমি সফলভাবে **${enemy.name}**-কে পরাজিত করেছো!\n` +
          `💰 Reward: +$${enemy.reward}\n` +
          `✨ EXP: +${enemy.exp}`
        );
      } else {
        const lostMoney = Math.min(userData.money, 250);
        await usersData.set(senderID, {
          money: userData.money - lostMoney,
          data: userData.data
        });

        return message.reply(
          `💀 **${enemy.name}**-এর ডার্ক ম্যাজিকে তুমি আহত হয়েছো!\n` +
          `🏥 Mimosa-র হিলিং ম্যাজিকের জন্য -$${lostMoney} Yul খরচ হয়েছে।`
        );
      }
    }

    // 5. 1v1 DUEL
    if (subCommand === "battle" || subCommand === "fight") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ডুয়েল লড়তে চাও তাকে মেনশন করো! যেমন: `asta battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজের সাথে ডুয়েল লড়তে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tStats = targetData.data.asta;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো `asta start` দিয়ে Magic Knight হয়নি!");
      }

      const moves = [
        "Black Meteorite",
        "Black Hurricane",
        "Black Divider",
        "Infinite Slash: Equinox",
        "Zetten: Anti-Magic Strike"
      ];
      const winMove = moves[Math.floor(Math.random() * moves.length)];

      const userPower = knight.antiMagic + Math.floor(Math.random() * 450);
      const enemyPower = tStats.antiMagic + Math.floor(Math.random() * 450);
      const prize = 600;

      if (userPower >= enemyPower) {
        knight.wins += 1;
        tStats.losses += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `♣️ 𝐌𝐀𝐆𝐈𝐂 𝐊𝐍𝐈𝐆𝐇𝐓 𝐃𝐔𝐄𝐋! ♣️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${knight.squad}) — ${userPower} Power\n` +
          `🗡️ ফিনিশিং অ্যাটাক: **${winMove}**\n` +
          `💀 পরাজিত: **${targetData.name}** (${enemyPower} Power)\n` +
          `💰 পুরস্কার: +$${prize} Yul`
        );
      } else {
        knight.losses += 1;
        tStats.wins += 1;
        await usersData.set(senderID, { data: userData.data });
        await usersData.set(targetID, { money: targetData.money + prize, data: targetData.data });

        return message.reply(
          `♣️ 𝐌𝐀𝐆𝐈𝐂 𝐊𝐍𝐈𝐆𝐇𝐓 𝐃𝐔𝐄𝐋! ♣️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${targetData.name}** (${tStats.squad}) — ${enemyPower} Power\n` +
          `🗡️ ফিনিশিং অ্যাটাক: **${winMove}**\n` +
          `💀 পরাজিত: **${userData.name}** (${userPower} Power)\n` +
          `💰 **${targetData.name}** জিতে নিয়েছে +$${prize} Yul!`
        );
      }
    }

    // DEFAULT HELP MENU
    return message.reply(
      `╔══✦ 𝐀𝐒𝐓𝐀 𝐀𝐍𝐓𝐈-𝐌𝐀𝐆𝐈𝐂 𝐒𝐘𝐒𝐓𝐄𝐌 ✦══╗\n` +
      `🔹 asta start - ৫-পাতার গ্রিমোয়ার ও স্কোয়াড নাও\n` +
      `🔹 asta profile - তোমার Magic Knight কার্ড দেখো\n` +

module.exports = {
  config: {
    name: "gojo",
    aliases: ["satoru", "jjk"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Jujutsu Kaisen Gojo Satoru RPG & Battle System"
    },
    category: "game",
    guide: {
      en: "{pn} start - Awaken as a Jujutsu Sorcerer\n"
        + "{pn} profile [@mention] - Check sorcerer stats\n"
        + "{pn} train - Train Six Eyes & Limitless for money and EXP\n"
        + "{pn} hunt - Exorcise Cursed Spirits\n"
        + "{pn} battle @mention - 1v1 Jujutsu Sorcerer Duel"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.gojo) {
        data.data.gojo = {
          joined: false,
          grade: "Grade 4",
          technique: "None",
          cursedEnergy: 100,
          wins: 0,
          losses: 0,
          lastTrain: 0,
          lastHunt: 0
        };
      }
      return data;
    };

    const updateGrade = (exp) => {
      if (exp >= 5000) return "Special Grade (Honored One)";
      if (exp >= 2500) return "Grade 1";
      if (exp >= 1000) return "Semi-Grade 1";
      if (exp >= 500) return "Grade 2";
      if (exp >= 200) return "Grade 3";
      return "Grade 4";
    };

    const userData = await getUserData(senderID);
    const gojoStats = userData.data.gojo;

    // 1. START / AWAKEN
    if (subCommand === "start" || subCommand === "awaken") {
      if (gojoStats.joined) {
        return message.reply("👁️ তুমি ইতিমধ্যেই Jujutsu High-এ জয়েন করেছো! প্রোফাইল দেখতে `gojo profile` ব্যবহার করো।");
      }

      const techniques = [
        "Limitless & Six Eyes",
        "Cursed Technique Lapse: Blue",
        "Cursed Technique Reversal: Red",
        "Hollow Technique: Purple",
        "Unlimited Void (Domain)"
      ];
      const chosenTech = techniques[Math.floor(Math.random() * techniques.length)];

      gojoStats.joined = true;
      gojoStats.technique = chosenTech;
      gojoStats.cursedEnergy = 500;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐉𝐔𝐉𝐔𝐓𝐒𝐔 𝐀𝐖𝐀𝐊𝐄𝐍𝐈𝐍𝐆 ✦══╗\n` +
        `👤 𝐒𝐨𝐫𝐜𝐞𝐫𝐞𝐫: ${userData.name}\n` +
        `🎖️ 𝐆𝐫𝐚𝐝𝐞: ${gojoStats.grade}\n` +
        `⚡ 𝐓𝐞𝐜𝐡𝐧𝐢𝐪𝐮𝐞: ${chosenTech}\n` +
        `💠 𝐂𝐮𝐫𝐬𝐞𝐝 𝐄𝐧𝐞𝐫𝐠𝐲: 500 CE\n` +
        `╚══════════════════════╝\n` +
        `"Throughout Heaven and Earth, I alone am the honored one."`
      );
    }

    // Check if user has started before running other commands
    if (["profile", "train", "hunt", "battle"].includes(subCommand) && !gojoStats.joined) {
      return message.reply("⚠️ তোমার সোরসারার জার্নি শুরু করতে প্রথমে `gojo start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tStats = targetData.data.gojo;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো Jujutsu High-এ জয়েন করেনি!");
      }

      tStats.grade = updateGrade(targetData.exp);
      await usersData.set(targetID, { data: targetData.data });

      return message.reply(
        `╔══✦ 𝐒𝐎𝐑𝐂𝐄𝐑𝐄𝐑 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${targetData.name}\n` +
        `🎖️ 𝐆𝐫𝐚𝐝𝐞: ${tStats.grade}\n` +
        `🔮 𝐓𝐞𝐜𝐡𝐧𝐢𝐪𝐮𝐞: ${tStats.technique}\n` +
        `💠 𝐂𝐮𝐫𝐬𝐞𝐝 𝐄𝐧𝐞𝐫𝐠𝐲: ${tStats.cursedEnergy} CE\n` +
        `💰 𝐁𝐚𝐥𝐚𝐧𝐜𝐞: $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `⚔️ 𝐖𝐢𝐧𝐬 / 𝐋𝐨𝐬𝐬𝐞𝐬: ${tStats.wins}W - ${tStats.losses}L\n` +
        `╚══════════════════════╝`
      );
    }

    // 3. TRAIN
    if (subCommand === "train") {
      const cooldown = 60 * 1000; // 1 minute cooldown
      const now = Date.now();
      if (now - gojoStats.lastTrain < cooldown) {
        const left = Math.ceil((cooldown - (now - gojoStats.lastTrain)) / 1000);
        return message.reply(`⏳ Gojo Sensei বিশ্রাম নিচ্ছেন! আবার ট্রেনিং করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const earnedMoney = Math.floor(Math.random() * 400) + 200;
      const earnedExp = Math.floor(Math.random() * 80) + 40;
      const earnedCE = Math.floor(Math.random() * 50) + 25;

      gojoStats.lastTrain = now;
      gojoStats.cursedEnergy += earnedCE;
      const newMoney = userData.money + earnedMoney;
      const newExp = userData.exp + earnedExp;
      gojoStats.grade = updateGrade(newExp);

      await usersData.set(senderID, {
        money: newMoney,
        exp: newExp,
        data: userData.data
      });

      return message.reply(
        `👁️ 𝐒𝐢𝐱 𝐄𝐲𝐞𝐬 & 𝐋𝐢𝐦𝐢𝐭𝐥𝐞𝐬𝐬 𝐓𝐫𝐚𝐢𝐧𝐢𝐧𝐠 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐞!\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `💰 Money Earned: +$${earnedMoney}\n` +
        `✨ EXP Gained: +${earnedExp}\n` +
        `💠 Cursed Energy: +${earnedCE} CE\n` +
        `🎖️ Current Grade: ${gojoStats.grade}`
      );
    }

    // 4. HUNT CURSED SPIRITS
    if (subCommand === "hunt") {
      const cooldown = 90 * 1000; // 1.5 minutes cooldown
      const now = Date.now();
      if (now - gojoStats.lastHunt < cooldown) {
        const left = Math.ceil((cooldown - (now - gojoStats.lastHunt)) / 1000);
        return message.reply(`⏳ নতুন কোনো Cursed Spirit এখনো ধরা পড়েনি! ${left} সেকেন্ড পর আবার চেষ্টা করো।`);
      }

      const curses = [
        { name: "Finger Bearer", reward: 600, exp: 120 },
        { name: "Jogo (Disaster Curse)", reward: 1200, exp: 250 },
        { name: "Hanami", reward: 1000, exp: 200 },
        { name: "Mahito", reward: 1500, exp: 300 },
        { name: "Ryomen Sukuna (3 Fingers)", reward: 2000, exp: 400 }
      ];
      const enemy = curses[Math.floor(Math.random() * curses.length)];
      const winChance = Math.random() < 0.75; // 75% win rate

      gojoStats.lastHunt = now;

      if (winChance) {
        const newMoney = userData.money + enemy.reward;
        const newExp = userData.exp + enemy.exp;
        gojoStats.grade = updateGrade(newExp);

        await usersData.set(senderID, {
          money: newMoney,
          exp: newExp,
          data: userData.data
        });

        return message.reply(
          `🟣 𝐇𝐨𝐥𝐥𝐨𝐰 𝐏𝐮𝐫𝐩𝐥𝐞! তুমি সফলভাবে **${enemy.name}**-কে ধ্বংস করেছো!\n` +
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
          `💀 **${enemy.name}** তোমাকে আক্রমণ করে পালিয়ে গেছে!\n` +
          `💸 চিকিৎসার জন্য তোমার -$${lostMoney} খরচ হয়েছে।`
        );
      }
    }

    // 5. 1v1 BATTLE
    if (subCommand === "battle" || subCommand === "fight") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ফাইট করতে চাও তাকে মেনশন করো! যেমন: `gojo battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজের সাথে ফাইট করতে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tStats = targetData.data.gojo;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো `gojo start` দিয়ে সোরসারার হয়নি!");
      }

      const userPower = gojoStats.cursedEnergy + Math.floor(Math.random() * 400);
      const enemyPower = tStats.cursedEnergy + Math.floor(Math.random() * 400);
      const prize = 500;

      if (userPower >= enemyPower) {
        gojoStats.wins += 1;
        tStats.losses += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `🤞 𝐃𝐨𝐦𝐚𝐢𝐧 𝐄𝐱𝐩𝐚𝐧𝐬𝐢𝐨𝐧: 𝐔𝐧𝐥𝐢𝐦𝐢𝐭𝐞𝐝 𝐕𝐨𝐢𝐝!\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${userPower} Power)\n` +
          `💀 পরাজিত: **${targetData.name}** (${enemyPower} Power)\n` +
          `💰 পুরস্কার: +$${prize}`
        );
      } else {
        gojoStats.losses += 1;
        tStats.wins += 1;
        await usersData.set(senderID, { data: userData.data });
        await usersData.set(targetID, { money: targetData.money + prize, data: targetData.data });

        return message.reply(
          `🤞 𝐃𝐨𝐦𝐚𝐢𝐧 𝐄𝐱𝐩𝐚𝐧𝐬𝐢𝐨𝐧: 𝐔𝐧𝐥𝐢𝐦𝐢𝐭𝐞𝐝 𝐕𝐨𝐢𝐝!\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${targetData.name}** (${enemyPower} Power)\n` +
          `💀 পরাজিত: **${userData.name}** (${userPower} Power)\n` +
          `💰 **${targetData.name}** জিতে নিয়েছে +$${prize}!`
        );
      }
    }

    // DEFAULT HELP MENU
    return message.reply(
      `╔══✦ 𝐆𝐎𝐉𝐎 𝐒𝐀𝐓𝐎𝐑𝐔 𝐒𝐘𝐒𝐓𝐄𝐌 ✦══╗\n` +
      `🔹 gojo start - সোরসারার হিসেবে শুরু করো\n` +
      `🔹 gojo profile - তোমার স্ট্যাটাস দেখো\n` +
      `🔹 gojo train - ট্রেনিং করে টাকা ও EXP বাড়াও\n` +
      `🔹 gojo hunt - Cursed Spirit শিকার করো\n` +
      `🔹 gojo battle @mention - ১v১ ডোমেইন ফাইট করো\n` +
      `╚══════════════════════╝\n` +
      `Powered by Ry Samir`
    );
  }
};

module.exports = {
  config: {
    name: "mlbb",
    aliases: ["mobilelegends", "ml", "landofdawn"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Mobile Legends: Bang Bang Ranked Match, Hero Mastery & 1v1 Duel"
    },
    category: "game",
    guide: {
      en: "{pn} start - Enter the Land of Dawn & get your Main Hero\n"
        + "{pn} profile [@mention] - Check MLBB Rank, Stars, Winrate & Main Hero\n"
        + "{pn} rank - Play a 5v5 Ranked Match to earn Battle Points & Stars\n"
        + "{pn} hero - Switch or unlock a new Hero Role\n"
        + "{pn} battle @mention - 1v1 Custom Mid-Lane Duel"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const heroes = [
      { name: "Gusion (Assassin) 🗡️", power: 550 },
      { name: "Fanny (Assassin) ⚔️", power: 600 },
      { name: "Miya (Marksman) 🏹", power: 500 },
      { name: "Layla (Marksman) 🔫", power: 480 },
      { name: "Kagura (Mage) ☂️", power: 540 },
      { name: "Chou (Fighter) 🥋", power: 560 },
      { name: "Alucard (Fighter) 🧛", power: 520 },
      { name: "Tigreal (Tank) 🛡️", power: 510 },
      { name: "Ling (Assassin) 🐉", power: 580 },
      { name: "Beatrix (Marksman) 🎯", power: 550 }
    ];

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.mlbb) {
        data.data.mlbb = {
          joined: false,
          rank: "Warrior III",
          stars: 1,
          hero: "Layla (Marksman) 🔫",
          heroPower: 480,
          matches: 0,
          wins: 0,
          mvps: 0,
          lastRank: 0
        };
      }
      return data;
    };

    const updateRank = (stars) => {
      if (stars >= 100) return `Mythical Immortal (${stars}★)`;
      if (stars >= 50) return `Mythical Glory (${stars}★)`;
      if (stars >= 25) return `Mythical Honor (${stars}★)`;
      if (stars >= 15) return `Mythic (${stars}★)`;
      if (stars >= 10) return `Legend (${stars}★)`;
      if (stars >= 6) return `Epic (${stars}★)`;
      if (stars >= 3) return `Grandmaster (${stars}★)`;
      return `Warrior (${stars}★)`;
    };

    const userData = await getUserData(senderID);
    const ml = userData.data.mlbb;

    // 1. START / ENTER LAND OF DAWN
    if (subCommand === "start" || subCommand === "join") {
      if (ml.joined) {
        return message.reply("⚔️ তুমি ইতিমধ্যেই Land of Dawn-এ জয়েন করেছো! প্রোফাইল দেখতে `mlbb profile` লেখো।");
      }

      const starterHero = heroes[Math.floor(Math.random() * heroes.length)];
      ml.joined = true;
      ml.hero = starterHero.name;
      ml.heroPower = starterHero.power;
      ml.stars = 1;
      ml.rank = updateRank(ml.stars);

      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐖𝐄𝐋𝐂𝐎𝐌𝐄 𝐓𝐎 𝐌𝐋𝐁𝐁 ✦══╗\n` +
        `👤 𝐏𝐥𝐚𝐲𝐞𝐫: ${userData.name}\n` +
        `🦸 𝐌𝐚𝐢𝐧 𝐇𝐞𝐫𝐨: ${ml.hero}\n` +
        `🎖️ 𝐒𝐭𝐚𝐫𝐭𝐢𝐧𝐠 𝐑𝐚𝐧𝐤: ${ml.rank}\n` +
        `⚡ 𝐇𝐞𝐫𝐨 𝐏𝐨𝐰𝐞𝐫: ${ml.heroPower} BP\n` +
        `╚══════════════════════╝\n` +
        `"Welcome to Mobile Legends!"`
      );
    }

    if (["profile", "rank", "hero", "battle"].includes(subCommand) && !ml.joined) {
      return message.reply("⚠️ Land of Dawn-এ প্রবেশ করতে প্রথমে `mlbb start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tMl = targetData.data.mlbb;

      if (!tMl.joined) {
        return message.reply("❌ এই প্লেয়ার এখনো Mobile Legends শুরু করেনি!");
      }

      tMl.rank = updateRank(tMl.stars);
      const winrate = tMl.matches === 0 ? "0%" : `${((tMl.wins / tMl.matches) * 100).toFixed(1)}%`;

      return message.reply(
        `╔══✦ 𝐌𝐋𝐁𝐁 𝐏𝐋𝐀𝐘𝐄𝐑 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${targetData.name}\n` +
        `🎖️ 𝐂𝐮𝐫𝐫𝐞𝐧𝐭 𝐑𝐚𝐧𝐤: ${tMl.rank}\n` +
        `🦸 𝐌𝐚𝐢𝐧 𝐇𝐞𝐫𝐨: ${tMl.hero}\n` +
        `⚡ 𝐇𝐞𝐫𝐨 𝐏𝐨𝐰𝐞𝐫: ${tMl.heroPower} BP\n` +
        `💰 𝐁𝐚𝐭𝐭𝐥𝐞 𝐏𝐨𝐢𝐧𝐭𝐬 (Money): $${targetData.money}\n` +
        `📊 𝐌𝐚𝐭𝐜𝐡𝐞𝐬: ${tMl.matches} | 𝐖𝐢𝐧𝐫𝐚𝐭𝐞: ${winrate}\n` +
        `🏅 𝐌𝐕𝐏 𝐂𝐨𝐮𝐧𝐭: ${tMl.mvps}\n` +
        `╚═════════════════════════╝`
      );
    }

    // 3. RANKED MATCH
    if (subCommand === "rank" || subCommand === "play") {
      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - ml.lastRank < cooldown) {
        const left = Math.ceil((cooldown - (now - ml.lastRank)) / 1000);
        return message.reply(`⏳ ম্যাচমেকিং চলছে! পরবর্তী র‍্যাঙ্কড ম্যাচের জন্য ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      ml.lastRank = now;
      ml.matches += 1;

      const isWin = Math.random() < 0.72; // 72% win chance
      const kills = Math.floor(Math.random() * 14) + 2;
      const deaths = Math.floor(Math.random() * 6);
      const assists = Math.floor(Math.random() * 12) + 3;

      if (isWin) {
        const isMVP = kills >= 9 && deaths <= 2;
        const starGain = isMVP ? 2 : 1;
        const earnedMoney = isMVP ? 850 : 500;
        const earnedExp = isMVP ? 180 : 100;

        ml.stars += starGain;
        ml.wins += 1;
        if (isMVP) ml.mvps += 1;
        ml.rank = updateRank(ml.stars);

        await usersData.set(senderID, {
          money: userData.money + earnedMoney,
          exp: userData.exp + earnedExp,
          data: userData.data
        });

        return message.reply(
          `🏆 𝐕𝐈𝐂𝐓𝐎𝐑𝐘! (${ml.hero})\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `📊 KDA: ${kills}/${deaths}/${assists} ${isMVP ? "🏅 [MVP!]" : ""}\n` +
          `⭐ Stars: +${starGain}★ (${ml.rank})\n` +
          `💰 Battle Points: +$${earnedMoney}\n` +
          `✨ EXP: +${earnedExp}`
        );
      } else {
        ml.stars = Math.max(0, ml.stars - 1);
        ml.rank = updateRank(ml.stars);

        await usersData.set(senderID, { data: userData.data });

        return message.reply(
          `💔 𝐃𝐄𝐅𝐄𝐀𝐓! (${ml.hero})\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `📊 KDA: ${kills}/${deaths}/${assists} (Dark System Teammates! 😭)\n` +
          `⭐ Stars: -1★ (${ml.rank})`
        );
      }
    }

    // 4. CHANGE / SUMMON NEW HERO
    if (subCommand === "hero" || subCommand === "change") {
      const cost = 400;
      if (userData.money < cost) {
        return message.reply(`❌ নতুন হিরো রোল করতে **$${cost}** প্রয়োজন! তোমার ব্যালেন্স: $${userData.money}`);
      }

      const newHero = heroes[Math.floor(Math.random() * heroes.length)];
      ml.hero = newHero.name;
      ml.heroPower = newHero.power;

      await usersData.set(senderID, {
        money: userData.money - cost,
        data: userData.data
      });

      return message.reply(
        `🦸 𝐍𝐄𝐖 𝐇𝐄𝐑𝐎 𝐒𝐄𝐋𝐄𝐂𝐓𝐄𝐃!\n` +
        `তুমি $${cost} খরচ করে নতুন হিরো নিয়েছো: **${newHero.name}** (${newHero.power} BP)`
      );
    }

    // 5. 1v1 CUSTOM DUEL
    if (subCommand === "battle" || subCommand === "1v1") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ১v১ কাস্টম খেলতে চাও তাকে মেনশন করো! যেমন: `mlbb battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ নিজের সাথে ১v১ খেলতে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tMl = targetData.data.mlbb;

      if (!tMl.joined) {
        return message.reply("❌ এই ইউজার এখনো `mlbb start` দিয়ে গেমে জয়েন করেনি!");
      }

      const userScore = ml.heroPower + (ml.stars * 5) + Math.floor(Math.random() * 300);
      const enemyScore = tMl.heroPower + (tMl.stars * 5) + Math.floor(Math.random() * 300);
      const prize = 600;

      if (userScore >= enemyScore) {
        ml.wins += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });

        return message.reply(
          `⚔️ 𝟏𝐯𝟏 𝐌𝐈𝐃-𝐋𝐀𝐍𝐄 𝐂𝐔𝐒𝐓𝐎𝐌 𝐃𝐔𝐄𝐋! ⚔️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${ml.hero}) — ${userScore} Power\n` +
          `💀 পরাজিত: **${targetData.name}** (${tMl.hero}) — ${enemyScore} Power\n` +
          `💰 পুরস্কার: +$${prize} BP`
        );
      } else {
        tMl.wins += 1;
        await usersData.set(targetID, { money: targetData.money + prize, data: targetData.data });

        return message.reply(
          `⚔️ 𝟏𝐯𝟏 𝐌𝐈𝐃-𝐋𝐀𝐍𝐄 𝐂𝐔𝐒𝐓𝐎𝐌 𝐃𝐔𝐄𝐋! ⚔️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${targetData.name}** (${tMl.hero}) — ${enemyScore} Power\n` +
          `💀 পরাজিত: **${userData.name}** (${ml.hero}) — ${userScore} Power\n` +
          `💰 **${targetData.name}** জিতে নিয়েছে +$${prize} BP!`
        );
      }
    }

    // DEFAULT HELP MENU
    return message.reply(
      `╔══✦ 𝐌𝐎𝐁𝐈𝐋𝐄 𝐋𝐄𝐆𝐄𝐍𝐃𝐒 𝐒𝐘𝐒𝐓𝐄𝐌 ✦══╗\n` +
      `🔹 mlbb start - Land of Dawn-এ জয়েন করো\n` +
      `🔹 mlbb profile - র‍্যাঙ্ক, স্টার ও Winrate দেখো\n` +
      `🔹 mlbb rank - ৫v৫ র‍্যাঙ্কড ম্যাচ খেলে স্টার বাড়াও\n` +
      `🔹 mlbb hero - নতুন হিরো পরিবর্তন করো ($400)\n` +
      `🔹 mlbb battle @mention - ১v১ মিড-লেন ডুয়েল লড়ো\n` +
      `╚═════════════════════════╝\n` +
      `Powered by Ry Samir`
    );
  }
};

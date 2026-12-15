module.exports = {
  config: {
    name: "zoro",
    aliases: ["roronoa", "santoryu", "swordsman"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "One Piece Roronoa Zoro Swordsman RPG, Cursed Swords & 1v1 Santoryu Duel"
    },
    category: "game",
    guide: {
      en: "{pn} start - Begin your path to become the World's Greatest Swordsman\n"
        + "{pn} profile [@mention] - Check Swordsman Rank, Bounty & Swords\n"
        + "{pn} train - Train Santoryu & Conqueror's Haki for Berries and Bounty\n"
        + "{pn} hunt - Challenge Mihawk, King, Kaku & Marine Admirals\n"
        + "{pn} battle @mention - 1v1 Three-Sword Style Duel"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.zoro) {
        data.data.zoro = {
          joined: false,
          rank: "East Blue Bounty Hunter",
          style: "None",
          sword: "None",
          bounty: 60000000,
          swordsmanship: 100,
          wins: 0,
          losses: 0,
          lastTrain: 0,
          lastHunt: 0
        };
      }
      return data;
    };

    const updateRank = (exp) => {
      if (exp >= 6000) return "World's Greatest Swordsman (King of Hell)";
      if (exp >= 3500) return "Yonko Right-Hand (First Mate)";
      if (exp >= 2000) return "Worst Generation Master Swordsman";
      if (exp >= 1000) return "New World Samurai";
      if (exp >= 400) return "Grand Line Swordsman";
      return "East Blue Bounty Hunter";
    };

    const userData = await getUserData(senderID);
    const zoro = userData.data.zoro;

    // 1. START / AWAKEN
    if (subCommand === "start" || subCommand === "join") {
      if (zoro.joined) {
        return message.reply("⚔️ তুমি ইতিমধ্যেই সোর্ডসম্যান হিসেবে যাত্রা শুরু করেছো! প্রোফাইল দেখতে `zoro profile` লেখো।");
      }

      const styles = [
        "Santoryu (Three-Sword Style) ⚔️",
        "King of Hell: Three-Serpent Style 🔥",
        "Asura: Nine-Sword Style 👹",
        "Ittoryu (One-Sword Style: Lion's Song) 🦁",
        "Nitoryu (Two-Sword Style) 🗡️"
      ];
      const swords = [
        "Enma (King of Hell Blade) 💜",
        "Wado Ichimonji (Great Grade) 🤍",
        "Shusui (Black Blade) 🖤",
        "Sandai Kitetsu (Cursed Blade) ❤️",
        "Yoru (Supreme Black Blade) ✝️"
      ];

      const chosenStyle = styles[Math.floor(Math.random() * styles.length)];
      const chosenSword = swords[Math.floor(Math.random() * swords.length)];

      zoro.joined = true;
      zoro.style = chosenStyle;
      zoro.sword = chosenSword;
      zoro.bounty = 60000000;
      zoro.swordsmanship = 500;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐒𝐖𝐎𝐑𝐃𝐒𝐌𝐀𝐍 𝐀𝐖𝐀𝐊𝐄𝐍𝐈𝐍𝐆 ✦══╗\n` +
        `👤 𝐒𝐰𝐨𝐫𝐝𝐬𝐦𝐚𝐧: ${userData.name}\n` +
        `⚔️ 𝐒𝐭𝐲𝐥𝐞: ${chosenStyle}\n` +
        `🗡️ 𝐌𝐚𝐢𝐧 𝐁𝐥𝐚𝐝𝐞: ${chosenSword}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${zoro.rank}\n` +
        `📜 𝐈𝐧𝐢𝐭𝐢𝐚𝐥 𝐁𝐨𝐮𝐧𝐭𝐲: ฿60,000,000\n` +
        `🔥 𝐒𝐰𝐨𝐫𝐝 𝐏𝐨𝐰𝐞𝐫: 500 SP\n` +
        `╚═════════════════════════╝\n` +
        `"Nothing happened."`
      );
    }

    if (["profile", "train", "hunt", "battle"].includes(subCommand) && !zoro.joined) {
      return message.reply("⚠️ সোর্ডসম্যান জার্নি শুরু করতে এবং কার্সড সোর্ড পেতে প্রথমে `zoro start` লেখো!");
    }

    // 2. PROFILE / WANTED POSTER
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tStats = targetData.data.zoro;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো সোর্ডসম্যান হিসেবে জয়েন করেনি!");
      }

      tStats.rank = updateRank(targetData.exp);
      await usersData.set(targetID, { data: targetData.data });

      return message.reply(
        `╔══✦ 𝐏𝐈𝐑𝐀𝐓𝐄 𝐇𝐔𝐍𝐓𝐄𝐑 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${targetData.name}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${tStats.rank}\n` +
        `⚔️ 𝐒𝐭𝐲𝐥𝐞: ${tStats.style}\n` +
        `🗡️ 𝐁𝐥𝐚𝐝𝐞: ${tStats.sword}\n` +
        `📜 𝐁𝐨𝐮𝐧𝐭𝐲: ฿${tStats.bounty.toLocaleString()}\n` +
        `🔥 𝐒𝐰𝐨𝐫𝐝 𝐏𝐨𝐰𝐞𝐫: ${tStats.swordsmanship} SP\n` +
        `💰 𝐁𝐞𝐫𝐫𝐢𝐞𝐬 (Money): $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `🏆 𝐖𝐢𝐧𝐬 / 𝐋𝐨𝐬𝐬𝐞𝐬: ${tStats.wins}W - ${tStats.losses}L\n` +
        `╚═══════════════════════════╝`
      );
    }

    // 3. TRAIN SWORDSMANSHIP & ENMA HAKI
    if (subCommand === "train") {
      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - zoro.lastTrain < cooldown) {
        const left = Math.ceil((cooldown - (now - zoro.lastTrain)) / 1000);
        return message.reply(`⏳ Dracule Mihawk বলছেন একটু বিশ্রাম নিতে! আবার ট্রেনিং করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const earnedMoney = Math.floor(Math.random() * 450) + 200;
      const earnedExp = Math.floor(Math.random() * 90) + 40;
      const earnedSP = Math.floor(Math.random() * 60) + 25;
      const bountyGain = (Math.floor(Math.random() * 15) + 5) * 1000000;

      zoro.lastTrain = now;
      zoro.swordsmanship += earnedSP;
      zoro.bounty += bountyGain;
      const newMoney = userData.money + earnedMoney;
      const newExp = userData.exp + earnedExp;
      zoro.rank = updateRank(newExp);

      await usersData.set(senderID, {
        money: newMoney,
        exp: newExp,
        data: userData.data
      });

      return message.reply(
        `⚔️ 𝐒𝐚𝐧𝐭𝐨𝐫𝐲𝐮 & 𝐄𝐧𝐦𝐚 𝐇𝐚𝐤𝐢 𝐓𝐫𝐚𝐢𝐧𝐢𝐧𝐠 𝐂𝐨𝐦𝐩𝐥𝐞𝐭𝐞!\n` +
        `━━━━━━━━━━━━━━━━━━\n` +
        `💰 Berries Earned: +$${earnedMoney}\n` +
        `📜 Bounty Increased: +฿${bountyGain.toLocaleString()}\n` +
        `✨ EXP Gained: +${earnedExp}\n` +
        `🔥 Sword Power: +${earnedSP} SP\n` +
        `🎖️ Current Rank: ${zoro.rank}`
      );
    }

    // 4. HUNT SWORDSMEN & BOSSES
    if (subCommand === "hunt") {
      const cooldown = 90 * 1000;
      const now = Date.now();
      if (now - zoro.lastHunt < cooldown) {
        const left = Math.ceil((cooldown - (now - zoro.lastHunt)) / 1000);
        return message.reply(`⏳ নতুন কোনো প্রতিপক্ষ এখনো পাওয়া যায়নি (জোরো রাস্তা হারিয়ে ফেলেছে! 🧭)। ${left} সেকেন্ড পর আবার চেষ্টা করো।`);
      }

      const opponents = [
        { name: "Daz Bones (Mr. 1)", reward: 550, exp: 110, bounty: 25000000 },
        { name: "Kaku (CP0 Giraffe)", reward: 1100, exp: 230, bounty: 65000000 },
        { name: "Killer (Kamazo)", reward: 1500, exp: 310, bounty: 110000000 },
        { name: "King the Wildfire (Lunarian)", reward: 2050, exp: 420, bounty: 180000000 },
        { name: "Dracule Mihawk (Hawk-Eyes)", reward: 2900, exp: 600, bounty: 350000000 }
      ];
      const enemy = opponents[Math.floor(Math.random() * opponents.length)];
      const success = Math.random() < 0.76;

      zoro.lastHunt = now;

      if (success) {
        const newMoney = userData.money + enemy.reward;
        const newExp = userData.exp + enemy.exp;
        zoro.bounty += enemy.bounty;
        zoro.rank = updateRank(newExp);

        await usersData.set(senderID, {
          money: newMoney,
          exp: newExp,
          data: userData.data
        });

        return message.reply(
          `🔥 𝐊𝐢𝐧𝐠 𝐨𝐟 𝐇𝐞𝐥𝐥: 𝐓𝐡𝐫𝐞𝐞-𝐒𝐰𝐨𝐫𝐝 𝐒𝐞𝐫𝐩𝐞𝐧𝐭 𝐃𝐫𝐚𝐠𝐨𝐧!\n` +
          `⚔️ তুমি সফলভাবে **${enemy.name}**-কে পরাজিত করেছো!\n` +
          `💰 Reward: +$${enemy.reward}\n` +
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
          `🩸 **${enemy.name}**-এর তলোয়ারের আঘাতে তুমি আহত হয়েছো!\n` +
          `🍶 Sake এবং ব্যান্ডেজের জন্য -$${lostMoney} Berries খরচ হয়েছে।`
        );
      }
    }

    // 5. 1v1 SWORD DUEL
    if (subCommand === "battle" || subCommand === "fight") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ডুয়েল লড়তে চাও তাকে মেনশন করো! যেমন: `zoro battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজের সাথে ডুয়েল লড়তে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tStats = targetData.data.zoro;

      if (!tStats.joined) {
        return message.reply("❌ এই ইউজার এখনো `zoro start` দিয়ে সোর্ডসম্যান হয়নি!");
      }

      const techniques = [
        "Santoryu Ogi: Ichidai Sanzen Daisen Sekai",
        "Asura: Blades Drawn Dead Man's Game",
        "Oni Giri (Demon Slash)",
        "Ittoryu Iai: Shishi Sonson",
        "103 Mercies Dragon Damnation"
      ];
      const winTech = techniques[Math.floor(Math.random() * techniques.length)];

      const userPower = zoro.swordsmanship + Math.floor(Math.random() * 450);
      const enemyPower = tStats.swordsmanship + Math.floor(Math.random() * 450);
      const prize = 600;
      const bountyWin = 25000000;

      if (userPower >= enemyPower) {
        zoro.wins += 1;
        zoro.bounty += bountyWin;
        tStats.losses += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `⚔️ 𝐒𝐀𝐍𝐓𝐎𝐑𝐘𝐔 𝐒𝐖𝐎𝐑𝐃 𝐃𝐔𝐄𝐋! ⚔️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${zoro.sword}) — ${userPower} Power\n` +
          `💥 ফিনিশিং টেকনিক: **${winTech}**\n` +

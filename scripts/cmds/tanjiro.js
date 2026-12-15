module.exports = {
  config: {
    name: "tanjiro",
    aliases: ["kamado", "demonslayer", "slayer"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "Demon Slayer RPG গেম খেলুন (Breathing, Hunt, Battle)",
      en: "Play Demon Slayer RPG game (Breathing, Hunt, Battle)"
    },
    longDescription: {
      bn: "তানজিরো কামাদো থিমে নিজের Breathing Style আনলক করুন, ডেমন শিকার করে টাকা আয় করুন এবং বন্ধুদের সাথে ডুয়েল লড়ুন",
      en: "Unlock your Breathing Style, hunt demons to earn money, and battle friends in Demon Slayer style"
    },
    category: "game",
    guide: {
      bn: "   {pn} style: নিজের Breathing Style বেছে নিন\n   {pn} hunt: ডেমন শিকার করে টাকা ও EXP আয় করুন\n   {pn} status: নিজের Slayer প্রোফাইল দেখুন\n   {pn} battle @মেনশন: কারো সাথে 1v1 লড়াই করুন",
      en: "   {pn} style: Choose your Breathing Style\n   {pn} hunt: Hunt demons to earn money & EXP\n   {pn} status: Check your Slayer profile\n   {pn} battle @mention: 1v1 duel with someone"
    }
  },

  langs: {
    bn: {
      menu: "🌊🔥 𝐓𝐀𝐍𝐉𝐈𝐑𝐎 𝐃𝐄𝐌𝐎𝐍 𝐒𝐋𝐀𝐘𝐄𝐑 𝐑𝐏𝐆 🔥🌊\n\nব্যবহারের নিয়ম:\n• {pn} style — আপনার Breathing Style আনলক করুন\n• {pn} hunt — ডেমন শিকার করে রিওয়ার্ড জিতুন\n• {pn} status — আপনার বর্তমান র‍্যাঙ্ক ও স্ট্যাটাস দেখুন\n• {pn} battle @মেনশন — অন্য Slayer-এর সাথে 1v1 যুদ্ধ করুন",
      noStyle: "⚠️ আপনার এখনো কোনো Breathing Style নেই! প্রথমে `{pn} style` লিখে একটি স্টাইল আনলক করুন।",
      styleUnlocked: "⚔️ অভিনন্দন %1!\nআপনার Nichirin Sword-এ জেগে উঠেছে:\n✨ **%2**\n🏅 বর্তমান র‍্যাঙ্ক: Mizunoto",
      alreadyHasStyle: "ℹ️ আপনার ইতিমধ্যেই **%1** রয়েছে! রিসেট করতে `{pn} style reset` লিখুন।",
      huntCooldown: "⏳ আপনি কিছুটা ক্লান্ত! পরের মিশনের জন্য আরও **%1 সেকেন্ড** অপেক্ষা করুন।",
      huntWin: "⚔️ 𝐃𝐄𝐌𝐎𝐍 𝐒𝐋𝐀𝐈𝐍! ⚔️\n\n%1 তার **%2** ব্যবহার করে **%3**-কে পরাজিত করেছেন!\n💰 পুরস্কার: +$%4\n⭐ EXP: +%5\n🏅 র‍্যাঙ্ক: %6",
      statusMsg: "🎴 𝐃𝐄𝐌𝐎𝐍 𝐒𝐋𝐀𝐘𝐄𝐑 𝐂𝐀𝐑𝐃 🎴\n\n👤 নাম: %1\n⚔️ Breathing: %2\n🏅 র‍্যাঙ্ক: %3\n⭐ মোট EXP: %4\n👹 ডেমন শিকার: %5টি",
      noTarget: "❌ কার সাথে যুদ্ধ করবেন তাকে @মেনশন দিন অথবা তার মেসেজে রিপ্লাই দিন!",
      selfBattle: "🐸 নিজের সাথে নিজে যুদ্ধ করা যায় না!",
      targetNoStyle: "❌ %1 এখনো কোনো Breathing Style নেয়নি! তাকে `{pn} style` ব্যবহার করতে বলুন।",
      battleResult: "🔥 𝟏𝐯𝟏 𝐍𝐈𝐂𝐇𝐈𝐑𝐈𝐍 𝐃𝐔𝐄𝐋 🔥\n\n⚔️ %1 (%2)\n🆚\n⚔️ %3 (%4)\n\n🏆 বিজয়ী: **%5**!\n💰 জয়ের বোনাস: +$%6"
    },
    en: {
      menu: "🌊🔥 𝐓𝐀𝐍𝐉𝐈𝐑𝐎 𝐃𝐄𝐌𝐎𝐍 𝐒𝐋𝐀𝐘𝐄𝐑 𝐑𝐏𝐆 🔥🌊\n\nCommands:\n• {pn} style — Unlock your Breathing Style\n• {pn} hunt — Hunt demons to earn rewards\n• {pn} status — Check your rank & stats\n• {pn} battle @mention — 1v1 duel with another Slayer",
      noStyle: "⚠️ You don't have a Breathing Style yet! Type `{pn} style` first.",
      styleUnlocked: "⚔️ Congrats %1!\nYour Nichirin Sword awakened:\n✨ **%2**\n🏅 Current Rank: Mizunoto",
      alreadyHasStyle: "ℹ️ You already have **%1**! Type `{pn} style reset` to reroll.",
      huntCooldown: "⏳ You are resting! Wait **%1 seconds** before your next hunt.",
      huntWin: "⚔️ 𝐃𝐄𝐌𝐎𝐍 𝐒𝐋𝐀𝐈𝐍! ⚔️\n\n%1 used **%2** and defeated **%3**!\n💰 Reward: +$%4\n⭐ EXP: +%5\n🏅 Rank: %6",
      statusMsg: "🎴 𝐃𝐄𝐌𝐎𝐍 𝐒𝐋𝐀𝐘𝐄𝐑 𝐂𝐀𝐑𝐃 🎴\n\n👤 Name: %1\n⚔️ Breathing: %2\n🏅 Rank: %3\n⭐ Total EXP: %4\n👹 Demons Slain: %5",
      noTarget: "❌ Mention someone or reply to their message to battle!",
      selfBattle: "🐸 You cannot battle yourself!",
      targetNoStyle: "❌ %1 hasn't unlocked a Breathing Style yet!",
      battleResult: "🔥 𝟏𝐯𝟏 𝐍𝐈𝐂𝐇𝐈𝐑𝐈𝐍 𝐃𝐔𝐄𝐋 🔥\n\n⚔️ %1 (%2)\n🆚\n⚔️ %3 (%4)\n\n🏆 Winner: **%5**!\n💰 Victory Bonus: +$%6"
    }
  },

  onStart: async function ({ event, args, message, usersData, getLang }) {
    const subCmd = (args[0] || "").toLowerCase();
    const senderID = event.senderID;
    const userData = await usersData.get(senderID);
    const data = userData.data || {};
    const slayer = data.tanjiroSlayer || {
      style: null,
      slayerExp: 0,
      kills: 0,
      lastHunt: 0
    };

    const getRank = (exp) => {
      if (exp >= 2000) return "Hashira (পিলার) 🔥";
      if (exp >= 1200) return "Kinoe ⚔️";
      if (exp >= 700) return "Tsuchinoe 🌊";
      if (exp >= 300) return "Kanoto ⚡";
      return "Mizunoto 🗡️";
    };

    const styles = [
      "Hinokami Kagura (Sun Breathing) ☀️",
      "Water Breathing (10th Form: Constant Flux) 🌊",
      "Thunder Breathing (1st Form: Thunderclap & Flash) ⚡",
      "Flame Breathing (9th Form: Rengoku) 🔥",
      "Beast Breathing (Fang & Slash) 🐗",
      "Mist Breathing (Obscuring Clouds) 🌫️"
    ];

    if (!subCmd) {
      return message.reply(getLang("menu"));
    }

    // 1. Style Unlock / Reset
    if (subCmd === "style") {
      if (slayer.style && args[1]?.toLowerCase() !== "reset") {
        return message.reply(getLang("alreadyHasStyle", slayer.style));
      }

      const chosenStyle = styles[Math.floor(Math.random() * styles.length)];
      slayer.style = chosenStyle;
      data.tanjiroSlayer = slayer;

      await usersData.set(senderID, {
        money: userData.money || 0,
        exp: userData.exp || 0,
        data
      });

      const userName = await usersData.getName(senderID);
      return message.reply(getLang("styleUnlocked", userName, chosenStyle));
    }

    // 2. Status Check
    if (subCmd === "status" || subCmd === "profile") {
      if (!slayer.style) return message.reply(getLang("noStyle"));
      const userName = await usersData.getName(senderID);
      return message.reply(
        getLang("statusMsg", userName, slayer.style, getRank(slayer.slayerExp), slayer.slayerExp, slayer.kills)
      );
    }

    // 3. Demon Hunt
    if (subCmd === "hunt") {
      if (!slayer.style) return message.reply(getLang("noStyle"));

      const cooldown = 20 * 1000; // ২০ সেকেন্ড কুলডাউন
      const now = Date.now();
      if (now - slayer.lastHunt < cooldown) {
        const left = Math.ceil((cooldown - (now - slayer.lastHunt)) / 1000);
        return message.reply(getLang("huntCooldown", left));
      }

      const demons = [
        { name: "Hand Demon", reward: 350, exp: 60 },
        { name: "Swamp Demon", reward: 450, exp: 80 },
        { name: "Rui (Lower Rank 5)", reward: 750, exp: 130 },
        { name: "Enmu (Lower Rank 1)", reward: 950, exp: 170 },
        { name: "Gyutaro & Daki (Upper Rank 6)", reward: 1500, exp: 250 }
      ];

      const demon = demons[Math.floor(Math.random() * demons.length)];
      slayer.slayerExp += demon.exp;
      slayer.kills += 1;
      slayer.lastHunt = now;
      data.tanjiroSlayer = slayer;

      await usersData.set(senderID, {
        money: (userData.money || 0) + demon.reward,
        exp: (userData.exp || 0) + demon.exp,
        data
      });

      const userName = await usersData.getName(senderID);
      return message.reply(
        getLang("huntWin", userName, slayer.style, demon.name, demon.reward, demon.exp, getRank(slayer.slayerExp))
      );
    }

    // 4. 1v1 Battle
    if (subCmd === "battle" || subCmd === "fight") {
      if (!slayer.style) return message.reply(getLang("noStyle"));

      const mentions = Object.keys(event.mentions);
      let targetID = mentions[0];
      if (!targetID && event.messageReply) {
        targetID = event.messageReply.senderID;
      }

      if (!targetID) return message.reply(getLang("noTarget"));
      if (targetID === senderID) return message.reply(getLang("selfBattle"));

      const targetData = await usersData.get(targetID);
      const targetSlayer = targetData.data?.tanjiroSlayer;

      if (!targetSlayer || !targetSlayer.style) {
        const targetName = await usersData.getName(targetID);
        return message.reply(getLang("targetNoStyle", targetName));
      }

      const [senderName, targetName] = await Promise.all([
        usersData.getName(senderID),
        usersData.getName(targetID)
      ]);

      // EXP + র‍্যান্ডম ফ্যাক্টরের ভিত্তিতে বিজয়ী নির্ধারণ
      const senderPower = slayer.slayerExp + Math.floor(Math.random() * 500);
      const targetPower = targetSlayer.slayerExp + Math.floor(Math.random() * 500);

      const senderWins = senderPower >= targetPower;
      const winnerID = senderWins ? senderID : targetID;
      const winnerName = senderWins ? senderName : targetName;
      const bonus = 600;

      const winnerUser = senderWins ? userData : targetData;
      await usersData.set(winnerID, {
        money: (winnerUser.money || 0) + bonus,
        exp: winnerUser.exp || 0,
        data: winnerUser.data || {}
      });

      return message.reply(
        getLang("battleResult", senderName, slayer.style, targetName, targetSlayer.style, winnerName, bonus)
      );
    }

    return message.reply(getLang("menu"));
  }
};

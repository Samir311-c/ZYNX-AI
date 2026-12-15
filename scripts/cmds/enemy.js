module.exports = {
  config: {
    name: "enemy",
    aliases: ["rival", "duel", "pvp"],
    version: "2.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Real 1v1 PvP Rival System with HP, Weapons, Bounties & Revenge Attacks"
    },
    category: "game",
    guide: {
      en: "{pn} set @mention - Declare someone as your sworn enemy\n"
        + "{pn} profile [@mention] - Check HP, Weapon, Kills & Rival status\n"
        + "{pn} attack [@mention] - Attack your rival or any player for money\n"
        + "{pn} heal - Restore 100% HP ($200)\n"
        + "{pn} upgrade - Upgrade your Combat Weapon for higher damage"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const weapons = [
      { name: "Combat Knife 🗡️", level: 1, cost: 0, minDmg: 15, maxDmg: 25 },
      { name: "Steel Katana ⚔️", level: 2, cost: 1000, minDmg: 25, maxDmg: 40 },
      { name: "Tactical Shotgun 🔫", level: 3, cost: 2500, minDmg: 35, maxDmg: 55 },
      { name: "Heavy Sniper Rifle 🎯", level: 4, cost: 6000, minDmg: 50, maxDmg: 75 },
      { name: "Plasma Railgun ⚡", level: 5, cost: 15000, minDmg: 70, maxDmg: 100 }
    ];

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.enemyPvP) {
        data.data.enemyPvP = {
          rivalID: null,
          hp: 100,
          maxHp: 100,
          weaponLevel: 1,
          kills: 0,
          deaths: 0,
          lastAttack: 0
        };
      }
      return data;
    };

    const userData = await getUserData(senderID);
    const pvp = userData.data.enemyPvP;

    // 1. DECLARE SWORN ENEMY
    if (subCommand === "set" || subCommand === "declare") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ কাকে তোমার জানি দুশমন বানাতে চাও তাকে মেনশন করো! যেমন: `enemy set @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজেকে নিজের শত্রু বানাতে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      pvp.rivalID = targetID;
      await usersData.set(senderID, { data: userData.data });

      return message.reply({
        body:
          `⚔️ 𝐒𝐖𝐎𝐑𝐍 𝐄𝐍𝐄𝐌𝐘 𝐃𝐄𝐂𝐋𝐀𝐑𝐄𝐃! ⚔️\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🔥 **${userData.name}** আনুষ্ঠানিকভাবে **${targetData.name}**-কে নিজের জানি দুশমন ঘোষণা করেছে!\n` +
          `💥 আক্রমণ করতে \`enemy attack\` লেখো!`,
        mentions: [
          { tag: userData.name, id: senderID },
          { tag: targetData.name, id: targetID }
        ]
      });
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tPvp = targetData.data.enemyPvP;

      let rivalName = "None";
      if (tPvp.rivalID) {
        const rData = await usersData.get(tPvp.rivalID);
        rivalName = rData.name || "Unknown";
      }

      const currentWep = weapons[tPvp.weaponLevel - 1] || weapons[0];

      return message.reply(
        `╔══✦ 𝐏𝐕𝐏 𝐂𝐎𝐌𝐁𝐀𝐓 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `👤 𝐅𝐢𝐠𝐡𝐭𝐞𝐫: ${targetData.name}\n` +
        `😈 𝐒𝐰𝐨𝐫𝐧 𝐄𝐧𝐞𝐦𝐲: ${rivalName}\n` +
        `❤️ 𝐇𝐞𝐚𝐥𝐭𝐡 (HP): ${tPvp.hp} / ${tPvp.maxHp}\n` +
        `🔫 𝐖𝐞𝐚𝐩𝐨𝐧: ${currentWep.name} (Lv.${tPvp.weaponLevel})\n` +
        `💰 𝐁𝐚𝐥𝐚𝐧𝐜𝐞: $${targetData.money}\n` +
        `💀 𝐊𝐢𝐥𝐥𝐬 / 𝐃𝐞𝐚𝐭𝐡𝐬: ${tPvp.kills}K / ${tPvp.deaths}D\n` +
        `╚═════════════════════════╝`
      );
    }

    // 3. ATTACK ENEMY
    if (subCommand === "attack" || subCommand === "hit" || subCommand === "kill") {
      const targetID = Object.keys(mentions)[0] || pvp.rivalID;
      if (!targetID) {
        return message.reply("⚠️ কাকে অ্যাটাক করবে তাকে মেনশন করো (`enemy attack @user`) অথবা আগে `enemy set @user` দিয়ে শত্রু সেট করো!");
      }
      if (targetID === senderID) {
        return message.reply("❌ নিজেকে অ্যাটাক করা যাবে না!");
      }
      if (pvp.hp <= 0) {
        return message.reply("💀 তোমার HP 0! আগে `enemy heal` দিয়ে হেলথ রিকভার করো।");
      }

      const cooldown = 30 * 1000; // 30 seconds cooldown
      const now = Date.now();
      if (now - pvp.lastAttack < cooldown) {
        const left = Math.ceil((cooldown - (now - pvp.lastAttack)) / 1000);
        return message.reply(`⏳ অস্ত্র রিলোড হচ্ছে! পরবর্তী অ্যাটাকের জন্য ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const targetData = await getUserData(targetID);
      const tPvp = targetData.data.enemyPvP;

      if (tPvp.hp <= 0) {
        tPvp.hp = 100; // Auto respawn target if they were at 0 HP
      }

      const wep = weapons[pvp.weaponLevel - 1] || weapons[0];
      const isRival = pvp.rivalID === targetID;
      const baseDmg = Math.floor(Math.random() * (wep.maxDmg - wep.minDmg + 1)) + wep.minDmg;
      const finalDmg = isRival ? Math.floor(baseDmg * 1.25) : baseDmg; // +25% Rival Damage Bonus

      pvp.lastAttack = now;
      tPvp.hp = Math.max(0, tPvp.hp - finalDmg);

      // Check if target is eliminated (0 HP)
      if (tPvp.hp === 0) {
        const lootMoney = Math.min(targetData.money, 500);
        const bountyReward = 400 + lootMoney;

        pvp.kills += 1;
        tPvp.deaths += 1;
        tPvp.hp = 100; // Respawn with full HP

        await usersData.set(senderID, {
          money: userData.money + bountyReward,
          exp: userData.exp + 120,
          data: userData.data
        });
        await usersData.set(targetID, {
          money: Math.max(0, targetData.money - lootMoney),
          data: targetData.data
        });

        return message.reply({
          body:
            `💀 𝐄𝐍𝐄𝐌𝐘 𝐄𝐋𝐈𝐌𝐈𝐍𝐀𝐓𝐄𝐃! 💀\n` +
            `━━━━━━━━━━━━━━━━━━\n` +
            `⚔️ **${userData.name}** তার **${wep.name}** দিয়ে **${finalDmg} DMG** হিট করে **${targetData.name}**-কে খতম করে দিয়েছে!\n` +
            `💰 কিল রিওয়ার্ড ও লুট: **+$${bountyReward}** (+120 EXP)\n` +
            `🔄 **${targetData.name}** 100 HP নিয়ে রিস্পন হয়েছে।`,
          mentions: [
            { tag: userData.name, id: senderID },
            { tag: targetData.name, id: targetID }
          ]
        });
      } else {
        await usersData.set(senderID, { data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply({
          body:
            `💥 𝐏𝐕𝐏 𝐀𝐓𝐓𝐀𝐂𝐊 𝐇𝐈𝐓! 💥\n` +
            `━━━━━━━━━━━━━━━━━━\n` +
            `🔫 অ্যাটাকার: **${userData.name}** (${wep.name})\n` +
            `🎯 টার্গেট: **${targetData.name}** ${isRival ? "[Sworn Rival +25% DMG]" : ""}\n` +
            `🩸 ড্যামেজ: **-${finalDmg} HP**\n` +
            `❤️ **${targetData.name}**-এর বাকি হেলথ: **${tPvp.hp} / 100 HP**`,
          mentions: [
            { tag: userData.name, id: senderID },
            { tag: targetData.name, id: targetID }
          ]
        });
      }
    }

    // 4. HEAL HP
    if (subCommand === "heal") {
      if (pvp.hp >= pvp.maxHp) {
        return message.reply("❤️ তোমার হেলথ ইতিমধ্যেই ফুল (100/100 HP) আছে!");
      }
      const healCost = 200;
      if (userData.money < healCost) {
        return message.reply(`❌ হেলথ রিকভার করতে **$${healCost}** প্রয়োজন!`);
      }

      pvp.hp = pvp.maxHp;
      await usersData.set(senderID, {
        money: userData.money - healCost,
        data: userData.data
      });

      return message.reply(`💉 তুমি $${healCost} খরচ করে মেডি-কিট নিয়েছো! বর্তমান হেলথ: **100/100 HP**।`);
    }

    // 5. UPGRADE WEAPON
    if (subCommand === "upgrade") {
      if (pvp.weaponLevel >= weapons.length) {
        return message.reply("⚡ তোমার কাছে ইতিমধ্যেই সর্বোচ্চ লেভেলের **Plasma Railgun** আছে!");
      }

      const nextWep = weapons[pvp.weaponLevel];
      if (userData.money < nextWep.cost) {
        return message.reply(`❌ **${nextWep.name}** কিনতে **$${nextWep.cost}** প্রয়োজন! তোমার ব্যালেন্স: $${userData.money}`);
      }

      pvp.weaponLevel += 1;
      await usersData.set(senderID, {
        money: userData.money - nextWep.cost,
        data: userData.data
      });

      return message.reply(
        `🔫 𝐖𝐄𝐀𝐏𝐎𝐍 𝐔𝐏𝐆𝐑𝐀𝐃𝐄𝐃!\n` +
        `তুমি $${nextWep.cost} খরচ করে **${nextWep.name}** (Damage: ${nextWep.minDmg}-${nextWep.maxDmg}) কিনেছো!`
      );
    }

    // DEFAULT HELP MENU
    return message.reply(
      `╔══✦ 𝐑𝐄𝐀𝐋 𝐏𝐕𝐏 𝐄𝐍𝐄𝐌𝐘 𝐒𝐘𝐒𝐓𝐄𝐌 ✦══╗\n` +
      `🔹 enemy set @mention - জানি দুশমন সেট করো\n` +
      `🔹 enemy attack [@mention] - শত্রুকে অ্যাটাক করে HP কমাও\n` +
      `🔹 enemy profile - তোমার HP, Weapon ও Kills দেখো\n` +
      `🔹 enemy heal - হেলথ ফুল করো ($200)\n` +
      `🔹 enemy upgrade - নতুন অস্ত্র কিনে ড্যামেজ বাড়াও\n` +
      `╚═════════════════════════╝\n` +
      `Powered by Ry Samir`
    );
  }
};

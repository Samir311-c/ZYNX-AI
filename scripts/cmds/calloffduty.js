module.exports = {
  config: {
    name: "callofduty",
    aliases: ["cod", "warzone", "codm"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Call of Duty Warzone Drop, Weapon Loadout & 1v1 Gulag Battle"
    },
    category: "game",
    guide: {
      en: "{pn} start - Enlist as a Call of Duty Operator\n"
        + "{pn} profile [@mention] - Check Operator Rank, K/D & Loadout\n"
        + "{pn} drop [zone] - Drop into Warzone (superstore / base / farmland)\n"
        + "{pn} upgrade - Upgrade your Primary Weapon tier\n"
        + "{pn} battle @mention - 1v1 Gulag Duel"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const weapons = [
      { name: "M4A1 Assault Rifle", level: 1, cost: 0, power: 100 },
      { name: "MP5 Submachine Gun", level: 2, cost: 1000, power: 200 },
      { name: "AK-47 Gold Edition", level: 3, cost: 2500, power: 350 },
      { name: "HDR Tactical Sniper", level: 4, cost: 5000, power: 550 },
      { name: "Mythic Kilo 141 - Demonsong", level: 5, cost: 12000, power: 850 }
    ];

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.callofduty) {
        data.data.callofduty = {
          joined: false,
          rank: "Private I",
          operator: "Ghost",
          weaponLevel: 1,
          kills: 0,
          deaths: 0,
          wins: 0,
          lastDrop: 0
        };
      }
      return data;
    };

    const updateRank = (exp) => {
      if (exp >= 6000) return "Legendary General";
      if (exp >= 3500) return "Grand Master";
      if (exp >= 2000) return "Master Sergeant";
      if (exp >= 1000) return "Lieutenant";
      if (exp >= 400) return "Corporal";
      return "Private I";
    };

    const userData = await getUserData(senderID);
    const cod = userData.data.callofduty;

    // 1. START / ENLIST
    if (subCommand === "start" || subCommand === "join") {
      if (cod.joined) {
        return message.reply("🪖 তুমি ইতিমধ্যেই Task Force 141-এর একজন অপারেটর! প্রোফাইল দেখতে `callofduty profile` লেখো।");
      }

      const operators = [
        "Simon 'Ghost' Riley 💀",
        "Captain John Price 🧢",
        "John 'Soap' MacTavish 🗡️",
        "Alex Mason 🎯",
        "Frank Woods 🔥"
      ];
      const chosenOp = operators[Math.floor(Math.random() * operators.length)];

      cod.joined = true;
      cod.operator = chosenOp;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐓𝐀𝐒𝐊 𝐅𝐎𝐑𝐂𝐄 𝟏𝟒𝟏 𝐄𝐍𝐋𝐈𝐒𝐓𝐄𝐃 ✦══╗\n` +
        `👤 𝐏𝐥𝐚𝐲𝐞𝐫: ${userData.name}\n` +
        `🪖 𝐎𝐩𝐞𝐫𝐚𝐭𝐨𝐫: ${chosenOp}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${cod.rank}\n` +
        `🔫 𝐋𝐨𝐚𝐝𝐨𝐮𝐭: M4A1 Assault Rifle (Lv.1)\n` +
        `╚═════════════════════════╝\n` +
        `"Bravo Six, going dark."`
      );
    }

    if (["profile", "drop", "upgrade", "battle"].includes(subCommand) && !cod.joined) {
      return message.reply("⚠️ ওয়ারজোনে নামতে প্রথমে `callofduty start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tCod = targetData.data.callofduty;

      if (!tCod.joined) {
        return message.reply("❌ এই ইউজার এখনো Call of Duty অপারেটর হিসেবে জয়েন করেনি!");
      }

      tCod.rank = updateRank(targetData.exp);
      await usersData.set(targetID, { data: targetData.data });

      const currentWeapon = weapons[tCod.weaponLevel - 1] || weapons[0];
      const kd = tCod.deaths === 0 ? tCod.kills : (tCod.kills / tCod.deaths).toFixed(2);

      return message.reply(
        `╔══✦ 𝐂𝐎𝐃 𝐎𝐏𝐄𝐑𝐀𝐓𝐎𝐑 𝐏𝐑𝐎𝐅𝐈𝐋𝐄 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${targetData.name}\n` +
        `🪖 𝐎𝐩𝐞𝐫𝐚𝐭𝐨𝐫: ${tCod.operator}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${tCod.rank}\n` +
        `🔫 𝐖𝐞𝐚𝐩𝐨𝐧: ${currentWeapon.name} (Lv.${tCod.weaponLevel})\n` +
        `💰 𝐁𝐚𝐥𝐚𝐧𝐜𝐞: $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `🎯 𝐊𝐢𝐥𝐥𝐬 / 𝐃𝐞𝐚𝐭𝐡𝐬: ${tCod.kills}K / ${tCod.deaths}D (K/D: ${kd})\n` +
        `🏆 𝐖𝐚𝐫𝐳𝐨𝐧𝐞 𝐖𝐢𝐧𝐬: ${tCod.wins}\n` +
        `╚═════════════════════════╝`
      );
    }

    // 3. WARZONE DROP (3 ZONES WITH DIFFERENT RISK/REWARD)
    if (subCommand === "drop") {
      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - cod.lastDrop < cooldown) {
        const left = Math.ceil((cooldown - (now - cod.lastDrop)) / 1000);
        return message.reply(`⏳ হেলিকপ্টার প্রস্তুত হচ্ছে! আবার ড্রপ করতে ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const zoneInput = args[1] ? args[1].toLowerCase() : "farmland";
      const zones = {
        farmland: { name: "Farmland (Low Risk)", winRate: 0.85, minReward: 300, maxReward: 600, exp: 80, kills: 2 },
        base: { name: "Military Base (Medium Risk)", winRate: 0.68, minReward: 700, maxReward: 1300, exp: 180, kills: 5 },
        superstore: { name: "Superstore (High Risk)", winRate: 0.50, minReward: 1500, maxReward: 2800, exp: 350, kills: 9 }
      };

      const selectedZone = zones[zoneInput];
      if (!selectedZone) {
        return message.reply("⚠️ সঠিক ড্রপ জোন সিলেক্ট করো:\n`callofduty drop farmland` (Low Risk)\n`callofduty drop base` (Medium Risk)\n`callofduty drop superstore` (High Risk)");
      }

      cod.lastDrop = now;
      const weaponBonus = (cod.weaponLevel - 1) * 0.04; // Higher weapon gives slightly better survival
      const success = Math.random() < (selectedZone.winRate + weaponBonus);

      if (success) {
        const reward = Math.floor(Math.random() * (selectedZone.maxReward - selectedZone.minReward + 1)) + selectedZone.minReward;
        const killsGained = Math.floor(Math.random() * selectedZone.kills) + 1;
        const newExp = userData.exp + selectedZone.exp;

        cod.kills += killsGained;
        cod.wins += 1;
        cod.rank = updateRank(newExp);

        await usersData.set(senderID, {
          money: userData.money + reward,
          exp: newExp,
          data: userData.data
        });

        return message.reply(
          `🪂 𝐖𝐀𝐑𝐙𝐎𝐍𝐄 𝐕𝐈𝐂𝐓𝐎𝐑𝐘! (${selectedZone.name})\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🎯 Enemies Eliminated: +${killsGained} Kills\n` +
          `💰 Cash Looted: +$${reward}\n` +
          `✨ EXP Gained: +${selectedZone.exp}\n` +
          `🎖️ Current Rank: ${cod.rank}`
        );
      } else {
        const lostMoney = Math.min(userData.money, 300);
        cod.deaths += 1;

        await usersData.set(senderID, {
          money: userData.money - lostMoney,
          data: userData.data
        });

        return message.reply(
          `💀 𝐊𝐈𝐋𝐋𝐄𝐃 𝐈𝐍 𝐀𝐂𝐓𝐈𝐎𝐍! (${selectedZone.name})\n` +
          `স্নাইপারের গুলিতে তুমি এলিমিনেট হয়েছো!\n` +
          `💸 রিডেপ্লয় ফি হিসেবে -$${lostMoney} কাটা হয়েছে।`
        );
      }
    }

    // 4. UPGRADE WEAPON
    if (subCommand === "upgrade") {
      if (cod.weaponLevel >= weapons.length) {
        return message.reply("🔥 তোমার কাছে ইতিমধ্যেই সর্বোচ্চ লেভেলের **Mythic Kilo 141** আছে!");
      }

      const nextWeapon = weapons[cod.weaponLevel];
      if (userData.money < nextWeapon.cost) {
        return message.reply(
          `❌ **${nextWeapon.name}** আনলক করতে **$${nextWeapon.cost}** প্রয়োজন!\n` +
          `তোমার বর্তমান ব্যালেন্স: $${userData.money}`
        );
      }

      cod.weaponLevel += 1;
      await usersData.set(senderID, {
        money: userData.money - nextWeapon.cost,
        data: userData.data
      });

      return message.reply(
        `🔫 𝐆𝐔𝐍𝐒𝐌𝐈𝐓𝐇 𝐔𝐏𝐆𝐑𝐀𝐃𝐄 𝐒𝐔𝐂𝐂𝐄𝐒𝐒!\n` +
        `তুমি $${nextWeapon.cost} খরচ করে **${nextWeapon.name}** (Lv.${cod.weaponLevel}) আনলক করেছো!`
      );
    }

    // 5. 1v1 GULAG BATTLE
    if (subCommand === "battle" || subCommand === "gulag") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ১v১ গুলাগ ডুয়েল খেলতে চাও তাকে মেনশন করো! যেমন: `callofduty battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজের সাথে ডুয়েল খেলতে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tCod = targetData.data.callofduty;

      if (!tCod.joined) {
        return message.reply("❌ এই ইউজার এখনো `callofduty start` দিয়ে অপারেটর হয়নি!");
      }

      const userWeapon = weapons[cod.weaponLevel - 1] || weapons[0];
      const enemyWeapon = weapons[tCod.weaponLevel - 1] || weapons[0];

      const userPower = userWeapon.power + Math.floor(Math.random() * 350);
      const enemyPower = enemyWeapon.power + Math.floor(Math.random() * 350);
      const prize = 650;

      if (userPower >= enemyPower) {
        cod.kills += 1;
        tCod.deaths += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `🎯 𝟏𝐯𝟏 𝐆𝐔𝐋𝐀𝐆 𝐒𝐇𝐎𝐖𝐃𝐎𝐖𝐍! 🎯\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${userWeapon.name}) — ${userPower} Power\n` +
          `💀 পরাজিত: **${targetData.name}** (${enemyPower} Power)\n` +
          `💰 পুরস্কার: +$${prize}`
        );
      } else {
        cod.deaths += 1;
        tCod.kills += 1;
        await usersData.set(senderID, { data: userData.data });
        await usersData.set(targetID, { money: targetData.money + prize, data: targetData.data });

        return message.reply(
          `🎯 𝟏𝐯𝟏 𝐆𝐔𝐋𝐀𝐆 𝐒𝐇𝐎𝐖𝐃𝐎𝐖𝐍! 🎯\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${targetData.name}** (${enemyWeapon.name}) — ${enemyPower} Power\n` +

module.exports = {
  config: {
    name: "cyberpunk",
    aliases: ["cp2077", "nightcity", "edgerunner"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Cyberpunk 2077 Night City Mercenary RPG, Cyberware & 1v1 Netrunner Duel"
    },
    category: "game",
    guide: {
      en: "{pn} start - Enter Night City & choose your Lifepath\n"
        + "{pn} profile [@mention] - Check Street Cred, Cyberware & Eurodollars\n"
        + "{pn} gig - Complete Mercenary Gigs & Arasaka Heists for Eddies\n"
        + "{pn} cyberware - Upgrade your Cybernetic Implants at Ripperdoc\n"
        + "{pn} battle @mention - 1v1 Cyberpsycho Street Duel"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const subCommand = args[0] ? args[0].toLowerCase() : "help";

    const cyberwares = [
      { name: "Kiroshi Optics Mk.1 👁️", level: 1, cost: 0, power: 150 },
      { name: "Gorilla Arms (Heavy Melee) 🦾", level: 2, cost: 1000, power: 300 },
      { name: "Mantis Blades (Thermal) ⚔️", level: 3, cost: 2500, power: 500 },
      { name: "Militech Sandevistan (Time Slow) ⚡", level: 4, cost: 6000, power: 750 },
      { name: "Arasaka Cyberdeck + Chrome Overdrive 🧠", level: 5, cost: 14000, power: 1100 }
    ];

    const getUserData = async (uid) => {
      const data = await usersData.get(uid);
      if (!data.data.cyberpunk) {
        data.data.cyberpunk = {
          joined: false,
          rank: "Street Rookie",
          lifepath: "None",
          cyberwareLevel: 1,
          streetCred: 100,
          wins: 0,
          losses: 0,
          lastGig: 0
        };
      }
      return data;
    };

    const updateRank = (exp) => {
      if (exp >= 6000) return "Night City Legend (Afterlife VIP)";
      if (exp >= 3500) return "Cyberpsycho Elite Merc";
      if (exp >= 2000) return "Major League Edgerunner";
      if (exp >= 1000) return "Fixer's Top Solo";
      if (exp >= 400) return "Watson Mercenary";
      return "Street Rookie";
    };

    const userData = await getUserData(senderID);
    const cp = userData.data.cyberpunk;

    // 1. START / ENTER NIGHT CITY
    if (subCommand === "start" || subCommand === "join") {
      if (cp.joined) {
        return message.reply("🦾 তুমি ইতিমধ্যেই Night City-র একজন Edgerunner! প্রোফাইল দেখতে `cyberpunk profile` লেখো।");
      }

      const lifepaths = [
        "Street Kid (Heywood) 🏙️",
        "Nomad (Badlands) 🏜️",
        "Corpo (Arasaka Counter-Intel) 🏢"
      ];
      const chosenPath = lifepaths[Math.floor(Math.random() * lifepaths.length)];

      cp.joined = true;
      cp.lifepath = chosenPath;
      cp.streetCred = 500;
      await usersData.set(senderID, { data: userData.data });

      return message.reply(
        `╔══✦ 𝐖𝐄𝐋𝐂𝐎𝐌𝐄 𝐓𝐎 𝐍𝐈𝐆𝐇𝐓 𝐂𝐈𝐓𝐘 ✦══╗\n` +
        `👤 𝐄𝐝𝐠𝐞𝐫𝐮𝐧𝐧𝐞𝐫: ${userData.name}\n` +
        `🛣️ 𝐋𝐢𝐟𝐞𝐩𝐚𝐭𝐡: ${chosenPath}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${cp.rank}\n` +
        `🦾 𝐂𝐲𝐛𝐞𝐫𝐰𝐚𝐫𝐞: Kiroshi Optics Mk.1 (Lv.1)\n` +
        `💠 𝐒𝐭𝐫𝐞𝐞𝐭 𝐂𝐫𝐞𝐝: 500 SC\n` +
        `╚═══════════════════════════╝\n` +
        `"Wake the f*ck up, Samurai. We have a city to burn."`
      );
    }

    if (["profile", "gig", "cyberware", "battle"].includes(subCommand) && !cp.joined) {
      return message.reply("⚠️ Night City-তে প্রবেশ করতে প্রথমে `cyberpunk start` লেখো!");
    }

    // 2. PROFILE
    if (subCommand === "profile" || subCommand === "stats") {
      const targetID = Object.keys(mentions)[0] || senderID;
      const targetData = await getUserData(targetID);
      const tCp = targetData.data.cyberpunk;

      if (!tCp.joined) {
        return message.reply("❌ এই ইউজার এখনো Night City-তে জয়েন করেনি!");
      }

      tCp.rank = updateRank(targetData.exp);
      await usersData.set(targetID, { data: targetData.data });

      const currentChrome = cyberwares[tCp.cyberwareLevel - 1] || cyberwares[0];

      return message.reply(
        `╔══✦ 𝐍𝐈𝐆𝐇𝐓 𝐂𝐈𝐓𝐘 𝐌𝐄𝐑𝐂 𝐈𝐃 ✦══╗\n` +
        `👤 𝐍𝐚𝐦𝐞: ${targetData.name}\n` +
        `🛣️ 𝐋𝐢𝐟𝐞𝐩𝐚𝐭𝐡: ${tCp.lifepath}\n` +
        `🎖️ 𝐑𝐚𝐧𝐤: ${tCp.rank}\n` +
        `🦾 𝐂𝐲𝐛𝐞𝐫𝐰𝐚𝐫𝐞: ${currentChrome.name} (Lv.${tCp.cyberwareLevel})\n` +
        `💠 𝐒𝐭𝐫𝐞𝐞𝐭 𝐂𝐫𝐞𝐝: ${tCp.streetCred} SC\n` +
        `💶 𝐄𝐝𝐝𝐢𝐞𝐬 (Money): $${targetData.money}\n` +
        `✨ 𝐄𝐗𝐏: ${targetData.exp}\n` +
        `⚔️ 𝐖𝐢𝐧𝐬 / 𝐋𝐨𝐬𝐬𝐞𝐬: ${tCp.wins}W - ${tCp.losses}L\n` +
        `╚══════════════════════════╝`
      );
    }

    // 3. MERCENARY GIGS & HEISTS
    if (subCommand === "gig" || subCommand === "heist") {
      const cooldown = 60 * 1000;
      const now = Date.now();
      if (now - cp.lastGig < cooldown) {
        const left = Math.ceil((cooldown - (now - cp.lastGig)) / 1000);
        return message.reply(`⏳ Fixer নতুন কন্ট্রাক্ট খুঁজছেন! পরবর্তী গিগের জন্য ${left} সেকেন্ড অপেক্ষা করো।`);
      }

      const gigs = [
        { name: "Hack Tyger Claws Netrunner", reward: 500, exp: 100, sc: 40 },
        { name: "Hijack Militech Convoy in Badlands", reward: 1100, exp: 220, sc: 80 },
        { name: "Rescue VIP from Maelstrom Hideout", reward: 1550, exp: 310, sc: 120 },
        { name: "Infiltrate Kang Tao Data Vault", reward: 2100, exp: 420, sc: 160 },
        { name: "Arasaka Tower Relic Heist (Konpeki Plaza)", reward: 3000, exp: 600, sc: 250 }
      ];
      const gig = gigs[Math.floor(Math.random() * gigs.length)];
      const chromeBonus = (cp.cyberwareLevel - 1) * 0.04;
      const success = Math.random() < (0.72 + chromeBonus);

      cp.lastGig = now;

      if (success) {
        const newMoney = userData.money + gig.reward;
        const newExp = userData.exp + gig.exp;
        cp.streetCred += gig.sc;
        cp.rank = updateRank(newExp);

        await usersData.set(senderID, {
          money: newMoney,
          exp: newExp,
          data: userData.data
        });

        return message.reply(
          `⚡ 𝐆𝐈𝐆 𝐂𝐎𝐌𝐏𝐋𝐄𝐓𝐄! (${gig.name})\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `💶 Eddies Transferred: +$${gig.reward}\n` +
          `💠 Street Cred: +${gig.sc} SC\n` +
          `✨ EXP Gained: +${gig.exp}\n` +
          `🎖️ Current Rank: ${cp.rank}`
        );
      } else {
        const lostMoney = Math.min(userData.money, 250);
        await usersData.set(senderID, {
          money: userData.money - lostMoney,
          data: userData.data
        });

        return message.reply(
          `🚨 𝐌𝐀𝐗𝐓𝐀𝐂 𝐀𝐌𝐁𝐔𝐒𝐇! (${gig.name})\n` +
          `মিশন ব্যর্থ হয়েছে! Viktor Ripperdoc-এর কাছে রিপেয়ার করতে -$${lostMoney} Eddies খরচ হয়েছে।`
        );
      }
    }

    // 4. RIPPERDOC CYBERWARE UPGRADE
    if (subCommand === "cyberware" || subCommand === "upgrade") {
      if (cp.cyberwareLevel >= cyberwares.length) {
        return message.reply("🧠 তোমার শরীরে ইতিমধ্যেই সর্বোচ্চ লেভেলের **Arasaka Cyberdeck + Chrome Overdrive** ইনস্টল করা আছে!");
      }

      const nextChrome = cyberwares[cp.cyberwareLevel];
      if (userData.money < nextChrome.cost) {
        return message.reply(
          `❌ **${nextChrome.name}** ইনস্টল করতে **$${nextChrome.cost}** Eddies প্রয়োজন!\n` +
          `তোমার বর্তমান ব্যালেন্স: $${userData.money}`
        );
      }

      cp.cyberwareLevel += 1;
      await usersData.set(senderID, {
        money: userData.money - nextChrome.cost,
        data: userData.data
      });

      return message.reply(
        `🦾 𝐑𝐈𝐏𝐏𝐄𝐑𝐃𝐎𝐂 𝐈𝐌𝐏𝐋𝐀𝐍𝐓 𝐒𝐔𝐂𝐂𝐄𝐒𝐒!\n` +
        `তুমি $${nextChrome.cost} খরচ করে **${nextChrome.name}** (Lv.${cp.cyberwareLevel}) আপগ্রেড করেছো!`
      );
    }

    // 5. 1v1 CYBER-DUEL
    if (subCommand === "battle" || subCommand === "fight") {
      const targetID = Object.keys(mentions)[0];
      if (!targetID) {
        return message.reply("⚠️ যার সাথে ১v১ সাইবার-ডুয়েল লড়তে চাও তাকে মেনশন করো! যেমন: `cyberpunk battle @user`");
      }
      if (targetID === senderID) {
        return message.reply("❌ তুমি নিজের সাথে ডুয়েল লড়তে পারবে না!");
      }

      const targetData = await getUserData(targetID);
      const tCp = targetData.data.cyberpunk;

      if (!tCp.joined) {
        return message.reply("❌ এই ইউজার এখনো `cyberpunk start` দিয়ে Edgerunner হয়নি!");
      }

      const userChrome = cyberwares[cp.cyberwareLevel - 1] || cyberwares[0];
      const enemyChrome = cyberwares[tCp.cyberwareLevel - 1] || cyberwares[0];

      const attacks = [
        "Sandevistan Overdrive Slash ⚡",
        "Synapse Burnout Quickhack 🧠",
        "Mantis Blades Execution ⚔️",
        "Smart Sniper Headshot 🎯",
        "Gorilla Arms Shockwave Slam 🦾"
      ];
      const winAttack = attacks[Math.floor(Math.random() * attacks.length)];

      const userPower = userChrome.power + cp.streetCred + Math.floor(Math.random() * 400);
      const enemyPower = enemyChrome.power + tCp.streetCred + Math.floor(Math.random() * 400);
      const prize = 650;

      if (userPower >= enemyPower) {
        cp.wins += 1;
        tCp.losses += 1;
        await usersData.set(senderID, { money: userData.money + prize, data: userData.data });
        await usersData.set(targetID, { data: targetData.data });

        return message.reply(
          `🦾 𝐍𝐈𝐆𝐇𝐓 𝐂𝐈𝐓𝐘 𝐂𝐘𝐁𝐄𝐑-𝐃𝐔𝐄𝐋! 🦾\n` +
          `━━━━━━━━━━━━━━━━━━\n` +
          `🏆 বিজয়ী: **${userData.name}** (${userChrome.name}) — ${userPower} Power\n` +
          `💥 ফিনিশিং মুভ: **${winAttack}**\n` +
          `💀 পরাজিত: **${targetData.name}** (${enemyPower} Power)\n` +
          `💶 পুরস্কার: +$${prize} Eddies`
        );
      } else {
        cp.losses += 1;
        tCp.wins += 1;
        await usersData.set(senderID, { data: userData.data });
        await usersData.set(targetID, { money: targetData.money + prize, data: targetData.data });

        return message.reply(
          `🦾 𝐍𝐈𝐆𝐇𝐓 𝐂𝐈𝐓𝐘 𝐂𝐘𝐁𝐄𝐑-𝐃𝐔𝐄𝐋! 🦾\n` +

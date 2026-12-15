module.exports = {
  config: {
    name: "gban",
    aliases: ["groupban", "kickban", "banuser"],
    version: "23.0",
    author: "Ry Samir",
    countDown: 3,
    role: 1, // Group Admin & Bot Admin only
    description: {
      en: "Advanced Group Ban System v23.0 with Kick-Ban, Timed Ban, and Auto-Kick Anti-Rejoin"
    },
    category: "moderation",
    guide: {
      en: "{pn} @mention [time] [reason] - Ban & Kick user from group (e.g. {pn} @user 1h spam)\n"
        + "{pn} <UID> [time] [reason] - Ban user by UID\n"
        + "{pn} unban <UID/@mention> - Remove user from group ban list\n"
        + "{pn} list - View all banned users in this group\n"
        + "{pn} clear - Unban everyone in this group"
    }
  },

  // Helper to parse duration strings like 10m, 2h, 1d
  parseDuration: function (str) {
    if (!str) return null;
    const match = str.match(/^(\d+)(s|m|h|d)$/i);
    if (!match) return null;
    const val = parseInt(match[1], 10);
    const unit = match[2].toLowerCase();
    const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
    return val * multipliers[unit];
  },

  onStart: async function ({ message, event, args, threadsData, usersData, api }) {
    const { threadID, senderID, mentions, messageReply } = event;
    const botID = api.getCurrentUserID();

    if (!event.isGroup) {
      return message.reply("❌ এই কমান্ডটি শুধুমাত্র মেসেঞ্জার গ্রুপে ব্যবহার করা যাবে!");
    }

    const threadData = await threadsData.get(threadID);
    if (!threadData.data.gbanList) {
      threadData.data.gbanList = {};
    }
    const gbanList = threadData.data.gbanList;

    const subCmd = args[0] ? args[0].toLowerCase() : "help";

    // 1. BAN LIST
    if (subCmd === "list") {
      const bannedIDs = Object.keys(gbanList);
      if (bannedIDs.length === 0) {
        return message.reply("✅ এই গ্রুপে বর্তমানে কোনো ইউজার ব্যান (Banned) নেই।");
      }

      let msg = `🚫 𝐆𝐑𝐎𝐔𝐏 𝐁𝐀𝐍 𝐋𝐈𝐒𝐓 (𝐯𝟐𝟑.𝟎) 🚫\n━━━━━━━━━━━━━━━━━━\n`;
      let count = 1;
      for (const uid of bannedIDs) {
        const info = gbanList[uid];
        const timeLeft = info.expiresAt
          ? `${Math.max(1, Math.ceil((info.expiresAt - Date.now()) / 60000))} মিনিট বাকি`
          : "Permanent (স্থায়ী)";
        msg += `${count++}. **${info.name}** (\`${uid}\`)\n   └ কারণ: ${info.reason} | মেয়াদ: ${timeLeft}\n`;
      }
      return message.reply(msg);
    }

    // 2. CLEAR ALL BANS
    if (subCmd === "clear") {
      threadData.data.gbanList = {};
      await threadsData.set(threadID, { data: threadData.data });
      return message.reply("🧹 এই গ্রুপের ব্যান লিস্ট সম্পূর্ণ ক্লিয়ার করা হয়েছে!");
    }

    // 3. UNBAN USER
    if (subCmd === "unban" || subCmd === "remove") {
      let targetID = Object.keys(mentions)[0] || (messageReply ? messageReply.senderID : args[1]);
      if (!targetID || !/^\d+$/.test(targetID)) {
        return message.reply("⚠️ আনব্যান করতে ইউজারের UID দাও অথবা তাকে মেনশন করো! যেমন: `gban unban 1000xxxxxxx`");
      }

      if (!gbanList[targetID]) {
        return message.reply("❌ এই ইউজার গ্রুপের ব্যান লিস্টে নেই!");
      }

      const oldName = gbanList[targetID].name;
      delete gbanList[targetID];
      await threadsData.set(threadID, { data: threadData.data });

      return message.reply(`✅ **${oldName}** (\`${targetID}\`)-কে গ্রুপ ব্যান লিস্ট থেকে মুক্ত (Unban) করা হয়েছে! এখন সে আবার গ্রুপে জয়েন করতে পারবে।`);
    }

    // 4. BAN & KICK USER
    let targetID = Object.keys(mentions)[0];
    let argOffset = 1;

    if (!targetID && messageReply) {
      targetID = messageReply.senderID;
      argOffset = 0;
    } else if (!targetID && args[0] && /^\d+$/.test(args[0])) {
      targetID = args[0];
      argOffset = 1;
    }

    if (!targetID) {
      return message.reply(
        `╔══✦ 𝐆𝐑𝐎𝐔𝐏 𝐁𝐀𝐍 𝐒𝐘𝐒𝐓𝐄𝐌 𝐯𝟐𝟑.𝟎 ✦══╗\n` +
        `🔹 gban @user [time] [reason] - ব্যান ও কিক করো\n` +
        `🔹 gban <UID> [time] [reason] - UID দিয়ে ব্যান করো\n` +
        `🔹 gban unban <UID/@user> - আনব্যান করো\n` +
        `🔹 gban list - ব্যান লিস্ট দেখো\n` +
        `🔹 gban clear - সব ব্যান ক্লিয়ার করো\n` +
        `╚═════════════════════════╝`
      );
    }

    if (targetID === botID) {
      return message.reply("🤖 আমি নিজেকে ব্যান করতে পারবো না!");
    }
    if (targetID === senderID) {
      return message.reply("❌ তুমি নিজেকে ব্যান করতে পারবে না!");
    }

    // Check if target is a group admin
    const threadInfo = await api.getThreadInfo(threadID);
    const isTargetAdmin = (threadInfo.adminIDs || []).some(ad => ad.id === targetID);
    if (isTargetAdmin) {
      return message.reply("⚠️ গ্রুপ এডমিনকে ব্যান করা যাবে না! আগে তাকে এডমিন থেকে রিমুভ করো।");
    }

    // Parse optional duration & reason
    let durationMs = null;
    let reasonArgs = args.slice(argOffset);
    // Remove mention text from reason if present
    reasonArgs = reasonArgs.filter(w => !w.startsWith("@"));

    if (reasonArgs.length > 0) {
      const parsed = this.parseDuration(reasonArgs[0]);
      if (parsed) {
        durationMs = parsed;
        reasonArgs.shift();
      }
    }

    const reason = reasonArgs.join(" ") || "গ্রুপের নিয়ম ভঙ্গ (Rule Violation)";
    const targetUserData = await usersData.get(targetID);
    const targetName = targetUserData.name || "Banned Member";
    const expiresAt = durationMs ? Date.now() + durationMs : null;

    gbanList[targetID] = {
      name: targetName,
      reason: reason,
      bannedBy: senderID,
      bannedAt: Date.now(),
      expiresAt: expiresAt
    };

    await threadsData.set(threadID, { data: threadData.data });

    // Kick user immediately if they are currently in the group
    let kickStatus = "ব্ল্যাকলিস্টে যুক্ত করা হয়েছে।";
    const isInGroup = (threadInfo.participantIDs || []).includes(targetID);

    if (isInGroup) {
      try {
        await api.removeUserFromGroup(targetID, threadID);
        kickStatus = "গ্রুপ থেকে কিক করা হয়েছে এবং অ্যান্টি-রিজয়েন চালু করা হয়েছে!";
      } catch (err) {
        kickStatus = "ব্যান লিস্টে যুক্ত হয়েছে (তবে বট গ্রুপ এডমিন না হওয়ায় কিক করতে পারেনি)।";
      }
    }

    const durationText = durationMs ? args.find(a => this.parseDuration(a)) : "Permanent (স্থায়ী)";

    return message.reply(
      `🚫 𝐔𝐒𝐄𝐑 𝐁𝐀𝐍𝐍𝐄𝐃 𝐅𝐑𝐎𝐌 𝐆𝐑𝐎𝐔𝐏 (𝐯𝟐𝟑.𝟎) 🚫\n` +
      `━━━━━━━━━━━━━━━━━━━━━━\n` +
      `👤 𝐔𝐬𝐞𝐫: **${targetName}** (\`${targetID}\`)\n` +
      `⏳ 𝐃𝐮𝐫𝐚𝐭𝐢𝐨𝐧: ${durationText}\n` +
      `📝 𝐑𝐞𝐚𝐬𝐨𝐧: ${reason}\n` +
      `🛡️ 𝐒𝐭𝐚𝐭𝐮𝐬: ${kickStatus}`
    );
  },

  // AUTO-KICK ANTI-REJOIN EVENT LISTENER
  onEvent: async function ({ event, threadsData, api, message }) {
    if (event.logMessageType !== "log:subscribe") return;

    const { threadID, logMessageData } = event;
    const addedParticipants = logMessageData.addedParticipants || [];
    if (addedParticipants.length === 0) return;

    const threadData = await threadsData.get(threadID);
    const gbanList = threadData.data?.gbanList;
    if (!gbanList) return;

    const now = Date.now();
    let updated = false;

    for (const user of addedParticipants) {
      const uid = user.userFbId;
      if (gbanList[uid]) {
        const banInfo = gbanList[uid];

        // Check if timed ban has expired
        if (banInfo.expiresAt && now >= banInfo.expiresAt) {
          delete gbanList[uid];
          updated = true;
          continue;
        }

        // Kick the banned user automatically
        try {
          await api.removeUserFromGroup(uid, threadID);
          await message.reply(
            `🚨 𝐀𝐍𝐓𝐈-𝐑𝐄𝐉𝐎𝐈𝐍 𝐏𝐑𝐎𝐓𝐄𝐂𝐓𝐈𝐎𝐍 (𝐯𝟐𝟑.𝟎) 🚨\n` +
            `ব্যান হওয়া ইউজার **${banInfo.name}** (\`${uid}\`) গ্রুপে প্রবেশ করেছিল, তাই অটোমেটিক কিক করা হয়েছে!\n` +
            `📝 কারণ: ${banInfo.reason}`
          );
        } catch (err) {
          console.error("Gban Auto-Kick Error:", err);
        }
      }
    }

    if (updated) {
      await threadsData.set(threadID, { data: threadData.data });
    }
  }
};

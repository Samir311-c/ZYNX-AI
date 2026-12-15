module.exports = {
  config: {
    name: "handel",
    aliases: ["handle", "runas", "sudo"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 3,
    role: 2, // শুধুমাত্র বট অ্যাডমিনরা ব্যবহার করতে পারবে
    shortDescription: {
      bn: "অন্য ইউজারের হয়ে বটের যেকোনো কমান্ড রান করুন",
      en: "Run any bot command on behalf of another user"
    },
    longDescription: {
      bn: "কারো মেসেজে রিপ্লাই দিয়ে বা মেনশন দিয়ে তার আইডি থেকে বটের যেকোনো কমান্ড এক্সিকিউট করুন",
      en: "Reply to or mention a user to execute any bot command as if they sent it"
    },
    category: "admin",
    guide: {
      bn: "   {pn} [কমান্ড এবং আর্গুমেন্ট] (কারো মেসেজে Reply দিয়ে ব্যবহার করুন)\n   উদাহরণ: কারো মেসেজে রিপ্লাই দিয়ে লিখুন -> {pn} daily",
      en: "   {pn} [command & args] (Reply to someone's message)\n   Example: Reply to a user and type -> {pn} daily"
    }
  },

  langs: {
    bn: {
      noTarget: "❌ ভাই, কাকে হ্যান্ডেল করবেন তার মেসেজে Reply দিন অথবা তাকে @মেনশন দিন!",
      noCmd: "❌ কোন কমান্ডটি চালাতে চান তা লিখুন! যেমন: `{pn} bal` বা `{pn} daily`",
      cmdNotFound: "❌ `%1` নামে বটে কোনো কমান্ড খুঁজে পাওয়া যায়নি!",
      noPermission: "⚠️ আপনি বট ওনার বা হাই-রোল অ্যাডমিনের উপর এই কমান্ড চালাতে পারবেন না!",
      execError: "❌ কমান্ডটি চালাতে সমস্যা হয়েছে: %1"
    },
    en: {
      noTarget: "❌ Please reply to a user's message or @mention them to handle!",
      noCmd: "❌ Please specify the command to run! Example: `{pn} bal` or `{pn} daily`",
      cmdNotFound: "❌ Command `%1` not found in the bot!",
      noPermission: "⚠️ You cannot handle a bot owner or high-role admin!",
      execError: "❌ Error executing command: %1"
    }
  },

  onStart: async function (context) {
    const { api, event, args, message, getLang, threadsData } = context;

    let targetID = null;
    let cmdArgs = [...args];

    // ১. রিপ্লাই থেকে টার্গেট আইডি নেওয়া
    if (event.messageReply) {
      targetID = event.messageReply.senderID;
    } 
    // ২. মেনশন থেকে টার্গেট আইডি নেওয়া
    else if (Object.keys(event.mentions).length > 0) {
      targetID = Object.keys(event.mentions)[0];
      const mentionText = event.mentions[targetID];
      const fullInput = cmdArgs.join(" ").replace(mentionText, "").trim();
      cmdArgs = fullInput ? fullInput.split(/\s+/) : [];
    }

    if (!targetID) {
      return message.reply(getLang("noTarget"));
    }

    if (cmdArgs.length === 0) {
      return message.reply(getLang("noCmd"));
    }

    // বট অ্যাডমিন প্রোটেকশন (যাতে অন্য অ্যাডমিন মেইন ওনারকে হ্যান্ডেল না করতে পারে)
    const adminBot = global.GoatBot?.config?.adminBot || [];
    if (adminBot.includes(targetID) && targetID !== event.senderID) {
      return message.reply(getLang("noPermission"));
    }

    const targetCmdName = cmdArgs[0].toLowerCase();
    const subArgs = cmdArgs.slice(1);

    // Zynx / GoatBot কমান্ড লিস্ট থেকে কমান্ড খোঁজা
    const commands = global.GoatBot.commands;
    const aliases = global.GoatBot.aliases;
    const command = commands.get(targetCmdName) || commands.get(aliases.get(targetCmdName));

    if (!command) {
      return message.reply(getLang("cmdNotFound", targetCmdName));
    }

    try {
      api.setMessageReaction("🕹️", event.messageID, () => {}, true);

      // ফেক ইভেন্ট তৈরি করা যাতে টার্গেট ইউজার নিজেই কমান্ডটি দিয়েছে বলে মনে হয়
      const fakeEvent = {
        ...event,
        senderID: targetID,
        body: cmdArgs.join(" "),
        mentions: {}
      };

      // টার্গেট ইউজারের রোল নির্ণয়
      const threadData = await threadsData.get(event.threadID);
      const threadAdmins = threadData?.adminIDs || [];
      let targetRole = 0;
      if (adminBot.includes(targetID)) targetRole = 2;
      else if (threadAdmins.includes(targetID)) targetRole = 1;

      await command.onStart({
        ...context,
        event: fakeEvent,
        args: subArgs,
        role: targetRole,
        commandName: command.config.name
      });

    } catch (err) {
      console.error("Handel Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      return message.reply(getLang("execError", err.message));
    }
  }
};

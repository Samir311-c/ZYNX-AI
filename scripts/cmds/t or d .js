module.exports = {
  config: {
    name: "t or d",
    aliases: ["tod", "truthordare", "tord", "td"],
    version: "1.1",
    author: "Ry Samir",
    countDown: 3,
    role: 0,
    shortDescription: {
      bn: "বন্ধুদের সাথে Truth or Dare খেলুন",
      en: "Play Truth or Dare with friends"
    },
    longDescription: {
      bn: "গ্রুপে মজার Truth অথবা Dare চ্যালেঞ্জ নিয়ে গেম খেলুন",
      en: "Get fun Truth questions or Dare challenges to play in group"
    },
    category: "game",
    guide: {
      bn: "   {pn} truth (অথবা t): সত্যি বলার প্রশ্ন পেতে\n   {pn} dare (অথবা d): মজার চ্যালেঞ্জ পেতে\n   {pn}: র‍্যান্ডম Truth বা Dare পেতে",
      en: "   {pn} truth (or t): Get a Truth question\n   {pn} dare (or d): Get a Dare challenge\n   {pn}: Get a random Truth or Dare"
    }
  },

  langs: {
    bn: {
      truthMsg: "🤔 𝐓𝐑𝐔𝐓𝐇 𝐂𝐇𝐀𝐋𝐋𝐄𝐍𝐆𝐄 🤔\n\n👤 খেলোয়াড়: %1\n❓ প্রশ্ন: %2\n\n💡 একদম সত্যি উত্তর দিতে হবে, কোনো মিথ্যা বলা চলবে না!",
      dareMsg: "🔥 𝐃𝐀𝐑𝐄 𝐂𝐇𝐀𝐋𝐋𝐄𝐍𝐆𝐄 🔥\n\n👤 খেলোয়াড়: %1\n🎯 চ্যালেঞ্জ: %2\n\n⏳ সাহস থাকলে এখনই চ্যালেঞ্জটি পূরণ করে দেখান!"
    },
    en: {
      truthMsg: "🤔 𝐓𝐑𝐔𝐓𝐇 𝐂𝐇𝐀𝐋𝐋𝐄𝐍𝐆𝐄 🤔\n\n👤 Player: %1\n❓ Question: %2\n\n💡 You must answer 100% honestly!",
      dareMsg: "🔥 𝐃𝐀𝐑𝐄 𝐂𝐇𝐀𝐋𝐋𝐄𝐍𝐆𝐄 🔥\n\n👤 Player: %1\n🎯 Challenge: %2\n\n⏳ Complete the dare right now if you have the guts!"
    }
  },

  onStart: async function ({ event, args, message, usersData, getLang }) {
    const truths = [
      "এই গ্রুপের কার উপর তোমার গোপন ক্রাশ আছে?",
      "তোমার জীবনের সবচেয়ে লজ্জাজনক মুহূর্ত কোনটি?",
      "কখনো কি মা-বাবার পকেট থেকে টাকা চুরি করেছো? করলে কত টাকা?",
      "এই গ্রুপের কাকে তোমার সবচেয়ে বেশি বিরক্তিকর মনে হয়?",
      "তোমার ফোনের গ্যালারিতে থাকা সবচেয়ে অদ্ভুত ছবি কোনটি?",
      "শেষ কবে তুমি গোসল না করে সারাদিন কাটিয়েছো?",
      "তোমার প্রথম ক্রাশের নাম কী ছিল এবং এখন সে কোথায়?",
      "এই গ্রুপের কার সাথে তুমি ১ দিন দ্বীপে আটকে থাকতে চাইবে?",
      "তুমি কি কখনো পরীক্ষায় নকল করে ধরা পড়েছো?",
      "তোমার সবচেয়ে বড় ভয় কী?",
      "শেষ কার মেসেজ দেখে ইগনোর করেছো এবং কেন?",
      "যদি ১ দিনের জন্য অদৃশ্য হতে পারো, তবে কী করবে?"
    ];

    const dares = [
      "এই গ্রুপের যেকোনো একজনকে মেনশন দিয়ে 'আমি তোমাকে ভালোবাসি জানু' লিখে পাঠাও!",
      "তোমার ফোনের সর্বশেষ তোলা ছবিটি এখনই গ্রুপে সেন্ড করো!",
      "আগামী ১০ মিনিট এই গ্রুপে তুমি যা লিখবে, প্রতিটা লাইনের শেষে 'ম্যাও 🐱' লিখতে হবে!",
      "একটি ভয়েস মেসেজে ১০ সেকেন্ডের জন্য একটি রোমান্টিক গান গেয়ে পাঠাও!",
      "গ্রুপের অ্যাডমিনকে মেনশন দিয়ে লেখো 'ভাই আমাকে ১০০ টাকা ধার দেন, বিয়ে করবো'!",
      "তোমার মেসেঞ্জারের ইনবক্সের প্রথম ৩ জনের স্ক্রিনশট দাও (নাম ঢেকে দিতে পারো)!",
      "আগামী ৫ মিনিট নিজের প্রোফাইল পিকচার বদলে একটি ফানি ছবি লাগাও!",
      "গ্রুপের যেকোনো একজনকে ট্যাগ করে তার নামে ৫ লাইনের একটি প্রশংসামূলক কবিতা লেখো!",
      "কাপড় ছাড়া (শুধু ইমোজি দিয়ে 🍌🐒) নিজের বর্তমান অবস্থা বর্ণনা করো!",
      "এই গ্রুপের সবচেয়ে কিউট মেম্বারকে মেনশন দিয়ে 'তুমি আমার ক্রাশ' বলো!",
      "একটি ভয়েস নোটে বাঘের মতো গর্জন করে শোনাও!",
      "তোমার ক্রাশের নামের প্রথম অক্ষরটি এখনই গ্রুপে লেখো!"
    ];

    // যদি ইউজার "t or d truth" লেখে, তাহলে প্রিফিক্স হ্যান্ডলার অনুযায়ী পুরো স্ট্রিং থেকে শেষের অংশ চেক করা হবে
    const fullText = (event.body || "").toLowerCase();
    let type = "";

    if (fullText.includes("truth") || /\bt\b$/.test(fullText)) {
      type = "truth";
    } else if (fullText.includes("dare") || /\bd\b$/.test(fullText)) {
      type = "dare";
    } else {
      type = Math.random() < 0.5 ? "truth" : "dare";
    }

    const mentions = Object.keys(event.mentions);
    const targetID = mentions[0] || (event.messageReply ? event.messageReply.senderID : event.senderID);
    const playerName = await usersData.getName(targetID);

    if (type === "truth") {
      const randomTruth = truths[Math.floor(Math.random() * truths.length)];
      return message.reply(getLang("truthMsg", playerName, randomTruth));
    } else {
      const randomDare = dares[Math.floor(Math.random() * dares.length)];
      return message.reply(getLang("dareMsg", playerName, randomDare));
    }
  }
};

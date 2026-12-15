module.exports = {
  config: {
    name: "worldquiz",
    aliases: ["wquiz", "gkquiz", "worldgk"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "বিশ্ব সাধারণ জ্ঞান কুইজ খেলে টাকা জিতুন",
      en: "Play world general knowledge quiz and win money"
    },
    longDescription: {
      bn: "বিশ্বের বিভিন্ন দেশ, রাজধানী, মুদ্রা ও সাধারণ জ্ঞানের প্রশ্নের উত্তর দিয়ে রিওয়ার্ড জিতুন",
      en: "Answer quiz questions about countries, capitals, currencies, and world facts to win rewards"
    },
    category: "game",
    guide: {
      bn: "   {pn}: ওয়ার্ল্ড কুইজ শুরু করতে (উত্তর দিতে মেসেজে Reply দিয়ে A, B, C বা D লিখুন)",
      en: "   {pn}: Start a world quiz (Reply to the message with A, B, C, or D to answer)"
    }
  },

  langs: {
    bn: {
      quizMsg: "🌍 𝐖𝐎𝐑𝐋𝐃 𝐆𝐊 𝐐𝐔𝐈𝐙 🌍\n\n❓ প্রশ্ন: %1\n\nA) %2\nB) %3\nC) %4\nD) %5\n\n⏳ সময়: ৩০ সেকেন্ড\n💡 উত্তর দিতে এই মেসেজে Reply দিয়ে A, B, C অথবা D লিখুন!",
      correct: "🎉 দারুণ %1! একদম সঠিক উত্তর দিয়েছেন!\n💰 রিওয়ার্ড হিসেবে আপনি পেয়েছেন: +$%2",
      wrong: "❌ ভুল উত্তর! সঠিক উত্তর ছিল: %1) %2",
      timeout: "⏰ সময় শেষ! কেউ সঠিক উত্তর দিতে পারেনি।\n✅ সঠিক উত্তর ছিল: %1) %2",
      invalidOption: "⚠️ দয়া করে শুধুমাত্র A, B, C অথবা D লিখে রিপ্লাই দিন!"
    },
    en: {
      quizMsg: "🌍 𝐖𝐎𝐑𝐋𝐃 𝐆𝐊 𝐐𝐔𝐈𝐙 🌍\n\n❓ Question: %1\n\nA) %2\nB) %3\nC) %4\nD) %5\n\n⏳ Time: 30 seconds\n💡 Reply to this message with A, B, C, or D to answer!",
      correct: "🎉 Awesome %1! That's the right answer!\n💰 You won: +$%2",
      wrong: "❌ Wrong answer! The correct option was: %1) %2",
      timeout: "⏰ Time's up! Nobody answered correctly.\n✅ The correct option was: %1) %2",
      invalidOption: "⚠️ Please reply with only A, B, C, or D!"
    }
  },

  onStart: async function ({ api, event, message, getLang }) {
    const questions = [
      {
        q: "পৃথিবীর বৃহত্তম মহাসাগর কোনটি?",
        options: ["আটলান্টিক মহাসাগর", "প্রশান্ত মহাসাগর", "ভারত মহাসাগর", "আর্কটিক মহাসাগর"],
        answer: "B"
      },
      {
        q: "জাপানের মুদ্রার নাম কী?",
        options: ["ইউয়ান (Yuan)", "ওন (Won)", "ইয়েন (Yen)", "রিঙ্গিত (Ringgit)"],
        answer: "C"
      },
      {
        q: "আয়তনের দিক থেকে পৃথিবীর সবচেয়ে বড় দেশ কোনটি?",
        options: ["কানাডা", "চীন", "যুক্তরাষ্ট্র", "রাশিয়া"],
        answer: "D"
      },
      {
        q: "সূর্যোদয়ের দেশ (Land of the Rising Sun) বলা হয় কোন দেশকে?",
        options: ["জাপান", "দক্ষিণ কোরিয়া", "নরওয়ে", "থাইল্যান্ড"],
        answer: "A"
      },
      {
        q: "পৃথিবীর দীর্ঘতম নদীর নাম কী?",
        options: ["আমাজন নদী", "নীল নদ", "পদ্মা নদী", "মিসিসিপি নদী"],
        answer: "B"
      },
      {
        q: "অস্ট্রেলিয়ার রাজধানীর নাম কী?",
        options: ["সিডনি", "মেলবোর্ন", "ক্যানবেরা", "পার্থ"],
        answer: "C"
      },
      {
        q: "পৃথিবীর সর্বোচ্চ পর্বতশৃঙ্গ মাউন্ট এভারেস্ট কোন দেশে অবস্থিত?",
        options: ["ভারত", "ভুটান", "চীন", "নেপাল"],
        answer: "D"
      },
      {
        q: "সাহারা মরুভূমি কোন মহাদেশে অবস্থিত?",
        options: ["আফ্রিকা", "এশিয়া", "দক্ষিণ আমেরিকা", "অস্ট্রেলিয়া"],
        answer: "A"
      },
      {
        q: "জাতিসংঘের (UN) সদর দপ্তর কোথায় অবস্থিত?",
        options: ["জেনেভা", "নিউ ইয়র্ক", "প্যারিস", "লন্ডন"],
        answer: "B"
      },
      {
        q: "কোন দেশকে 'হাজার হ্রদের দেশ' (Land of a Thousand Lakes) বলা হয়?",
        options: ["সুইজারল্যান্ড", "সুইডেন", "ফিনল্যান্ড", "আইসল্যান্ড"],
        answer: "C"
      },
      {
        q: "পৃথিবীর ক্ষুদ্রতম দেশ কোনটি?",
        options: ["মোনাকো", "মালদ্বীপ", "নাউরু", "ভ্যাটিকান সিটি"],
        answer: "D"
      },
      {
        q: "ব্রাজিলের সরকারি ভাষা কী?",
        options: ["পর্তুগিজ", "স্প্যানিশ", "ইংরেজি", "ফরাসি"],
        answer: "A"
      },
      {
        q: "আইফেল টাওয়ার (Eiffel Tower) কোন শহরে অবস্থিত?",
        options: ["রোম", "প্যারিস", "বার্লিন", "মাদ্রিদ"],
        answer: "B"
      },
      {
        q: "পৃথিবীর গভীরতম স্থান 'মারিয়ানা ট্রেঞ্চ' কোন মহাসাগরে অবস্থিত?",
        options: ["ভারত মহাসাগর", "আটলান্টিক মহাসাগর", "প্রশান্ত মহাসাগর", "দক্ষিণ মহাসাগর"],
        answer: "C"
      },
      {
        q: "কানাডার রাজধানীর নাম কী?",
        options: ["টরন্টো", "ভ্যাঙ্কুভার", "মন্ট্রিল", "অটোয়া"],
        answer: "D"
      }
    ];

    const randomQuiz = questions[Math.floor(Math.random() * questions.length)];
    const reward = 500;

    const formattedMsg = getLang(
      "quizMsg",
      randomQuiz.q,
      randomQuiz.options[0],
      randomQuiz.options[1],
      randomQuiz.options[2],
      randomQuiz.options[3]
    );

    return message.reply(formattedMsg, (err, info) => {
      if (err || !info) return;

      const timer = setTimeout(() => {
        if (global.GoatBot.onReply.has(info.messageID)) {
          global.GoatBot.onReply.delete(info.messageID);
          const correctIndex = ["A", "B", "C", "D"].indexOf(randomQuiz.answer);
          message.reply(getLang("timeout", randomQuiz.answer, randomQuiz.options[correctIndex]));
        }
      }, 30000);

      global.GoatBot.onReply.set(info.messageID, {
        commandName: this.config.name,
        messageID: info.messageID,
        author: event.senderID,
        quizData: randomQuiz,
        reward,
        timer
      });
    });
  },

  onReply: async function ({ event, message, Reply, usersData, getLang }) {
    const { quizData, reward, timer, messageID } = Reply;
    const userAns = (event.body || "").trim().toUpperCase();

    if (!["A", "B", "C", "D"].includes(userAns)) {
      return message.reply(getLang("invalidOption"));
    }

    clearTimeout(timer);
    global.GoatBot.onReply.delete(messageID);

    const correctIndex = ["A", "B", "C", "D"].indexOf(quizData.answer);
    const correctText = quizData.options[correctIndex];

    if (userAns === quizData.answer) {
      const userName = await usersData.getName(event.senderID);
      const userData = await usersData.get(event.senderID);
      await usersData.set(event.senderID, {
        money: (userData.money || 0) + reward,
        exp: userData.exp || 0,
        data: userData.data || {}
      });

      return message.reply(getLang("correct", userName, reward));
    } else {
      return message.reply(getLang("wrong", quizData.answer, correctText));
    }
  }
};

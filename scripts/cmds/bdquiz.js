module.exports = {
  config: {
    name: "bdquiz",
    aliases: ["banglaquiz", "bangladeshquiz", "bdgk"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "বাংলাদেশ সাধারণ জ্ঞান কুইজ খেলে টাকা জিতুন",
      en: "Play Bangladesh general knowledge quiz and win money"
    },
    longDescription: {
      bn: "বাংলাদেশের ইতিহাস, মুক্তিযুদ্ধ, নদী, জেলা ও জাতীয় বিষয়াবলির প্রশ্নের উত্তর দিয়ে রিওয়ার্ড জিতুন",
      en: "Answer quiz questions about Bangladesh's history, liberation war, rivers, districts, and national facts to win rewards"
    },
    category: "game",
    guide: {
      bn: "   {pn}: বাংলাদেশ কুইজ শুরু করতে (উত্তর দিতে মেসেজে Reply দিয়ে A, B, C বা D লিখুন)",
      en: "   {pn}: Start a Bangladesh quiz (Reply to the message with A, B, C, or D to answer)"
    }
  },

  langs: {
    bn: {
      quizMsg: "🇧🇩 𝐁𝐀𝐍𝐆𝐋𝐀𝐃𝐄𝐒𝐇 𝐆𝐊 𝐐𝐔𝐈𝐙 🇧🇩\n\n❓ প্রশ্ন: %1\n\nA) %2\nB) %3\nC) %4\nD) %5\n\n⏳ সময়: ৩০ সেকেন্ড\n💡 উত্তর দিতে এই মেসেজে Reply দিয়ে A, B, C অথবা D লিখুন!",
      correct: "🎉 শাবাশ %1! একদম সঠিক উত্তর দিয়েছেন!\n💰 রিওয়ার্ড হিসেবে আপনি পেয়েছেন: +$%2",
      wrong: "❌ ভুল উত্তর! সঠিক উত্তর ছিল: %1) %2",
      timeout: "⏰ সময় শেষ! কেউ সঠিক উত্তর দিতে পারেনি।\n✅ সঠিক উত্তর ছিল: %1) %2",
      invalidOption: "⚠️ দয়া করে শুধুমাত্র A, B, C অথবা D লিখে রিপ্লাই দিন!"
    },
    en: {
      quizMsg: "🇧🇩 𝐁𝐀𝐍𝐆𝐋𝐀𝐃𝐄𝐒𝐇 𝐆𝐊 𝐐𝐔𝐈𝐙 🇧🇩\n\n❓ Question: %1\n\nA) %2\nB) %3\nC) %4\nD) %5\n\n⏳ Time: 30 seconds\n💡 Reply to this message with A, B, C, or D to answer!",
      correct: "🎉 Well done %1! That's the right answer!\n💰 You won: +$%2",
      wrong: "❌ Wrong answer! The correct option was: %1) %2",
      timeout: "⏰ Time's up! Nobody answered correctly.\n✅ The correct option was: %1) %2",
      invalidOption: "⚠️ Please reply with only A, B, C, or D!"
    }
  },

  onStart: async function ({ api, event, message, getLang }) {
    const questions = [
      {
        q: "বাংলাদেশের জাতীয় ফুলের নাম কী?",
        options: ["গোলাপ", "শাপলা", "সূর্যমুখী", "গাঁদা"],
        answer: "B"
      },
      {
        q: "বাংলাদেশ কত সালে স্বাধীনতা লাভ করে?",
        options: ["১৯৫২ সালে", "১৯৬৯ সালে", "১৯৭১ সালে", "১৯৭৫ সালে"],
        answer: "C"
      },
      {
        q: "বাংলাদেশের দীর্ঘতম নদীর নাম কী?",
        options: ["পদ্মা", "যমুনা", "মেঘনা", "সুরমা"],
        answer: "C"
      },
      {
        q: "বিশ্বের দীর্ঘতম প্রাকৃতিক সমুদ্র সৈকত কোনটি?",
        options: ["কুয়াকাটা", "পতেঙ্গা", "সেন্টমার্টিন", "কক্সবাজার"],
        answer: "D"
      },
      {
        q: "বাংলাদেশের জাতীয় সংগীত 'আমার সোনার বাংলা' কে রচনা করেন?",
        options: ["রবীন্দ্রনাথ ঠাকুর", "কাজী নজরুল ইসলাম", "জীবনানন্দ দাশ", "জসীমউদ্‌দীন"],
        answer: "A"
      },
      {
        q: "বাংলাদেশের জাতীয় সংসদ ভবনের স্থপতি কে?",
        options: ["ফজলুর রহমান খান", "লুই আই কান", "মাজহারুল ইসলাম", "হামিদুর রহমান"],
        answer: "B"
      },
      {
        q: "কোন জেলা নকশিকাঁথা ও চমচমের জন্য বিখ্যাত?",
        options: ["বগুড়া", "কুমিল্লা", "টাঙ্গাইল", "সিলেট"],
        answer: "C"
      },
      {
        q: "আন্তর্জাতিক মাতৃভাষা দিবস কবে পালিত হয়?",
        options: ["২৬শে মার্চ", "১৬ই ডিসেম্বর", "১৪ই এপ্রিল", "২১শে ফেব্রুয়ারি"],
        answer: "D"
      },
      {
        q: "বাংলাদেশের জাতীয় ফলের নাম কী?",
        options: ["কাঁঠাল", "আম", "লিচু", "কলা"],
        answer: "A"
      },
      {
        q: "বাংলাদেশের একমাত্র প্রবাল দ্বীপ কোনটি?",
        options: ["ভোলা", "সেন্টমার্টিন", "সন্দ্বীপ", "হাতিয়া"],
        answer: "B"
      },
      {
        q: "বাংলাদেশের জাতীয় পশুর নাম কী?",
        options: ["চিত্রা হরিণ", "এশীয় হাতি", "রয়েল বেঙ্গল টাইগার", "নীলগাই"],
        answer: "C"
      },
      {
        q: "আয়তনের দিক থেকে বাংলাদেশের বৃহত্তম জেলা কোনটি?",
        options: ["চট্টগ্রাম", "দিনাজপুর", "ময়মনসিংহ", "রাঙ্গামাটি"],
        answer: "D"
      },
      {
        q: "সুন্দরবনের কত শতাংশ বাংলাদেশে অবস্থিত?",
        options: ["প্রায় ৬০%", "প্রায় ৪০%", "প্রায় ৭৫%", "প্রায় ৫০%"],
        answer: "A"
      },
      {
        q: "বাংলাদেশের প্রথম অস্থায়ী সরকার কোথায় গঠিত হয়?",
        options: ["ঢাকায়", "মুজিবনগরে (মেহেরপুর)", "চট্টগ্রামে", "কলকাতায়"],
        answer: "B"
      },
      {
        q: "বাংলাদেশের জাতীয় পাখির নাম কী?",
        options: ["টিয়া", "ময়না", "দোয়েল", "মাছরাঙা"],
        answer: "C"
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

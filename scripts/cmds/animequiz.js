module.exports = {
  config: {
    name: "animequiz",
    aliases: ["aquiz", "animeq", "otakuquiz"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "অ্যানিমে কুইজ খেলে টাকা জিতুন",
      en: "Play anime quiz and win money"
    },
    longDescription: {
      bn: "জনপ্রিয় অ্যানিমে সিরিজ ও চরিত্রের উপর কুইজ প্রশ্ন উত্তর দিয়ে রিওয়ার্ড জিতুন",
      en: "Answer quiz questions based on popular anime series and characters to win rewards"
    },
    category: "game",
    guide: {
      bn: "   {pn}: অ্যানিমে কুইজ শুরু করতে (উত্তর দিতে মেসেজে Reply দিয়ে A, B, C বা D লিখুন)",
      en: "   {pn}: Start an anime quiz (Reply to the message with A, B, C, or D to answer)"
    }
  },

  langs: {
    bn: {
      quizMsg: "🎌 𝐀𝐍𝐈𝐌𝐄 𝐐𝐔𝐈𝐙 𝐓𝐈𝐌𝐄 🎌\n\n❓ প্রশ্ন: %1\n\nA) %2\nB) %3\nC) %4\nD) %5\n\n⏳ সময়: ৩০ সেকেন্ড\n💡 উত্তর দিতে এই মেসেজে Reply দিয়ে A, B, C অথবা D লিখুন!",
      correct: "🎉 অভিনন্দন %1! একদম সঠিক উত্তর দিয়েছেন!\n💰 রিওয়ার্ড হিসেবে আপনি পেয়েছেন: +$%2",
      wrong: "❌ ভুল উত্তর! সঠিক উত্তর ছিল: %1) %2",
      timeout: "⏰ সময় শেষ! কেউ সঠিক উত্তর দিতে পারেনি।\n✅ সঠিক উত্তর ছিল: %1) %2",
      invalidOption: "⚠️ দয়া করে শুধুমাত্র A, B, C অথবা D লিখে রিপ্লাই দিন!"
    },
    en: {
      quizMsg: "🎌 𝐀𝐍𝐈𝐌𝐄 𝐐𝐔𝐈𝐙 𝐓𝐈𝐌𝐄 🎌\n\n❓ Question: %1\n\nA) %2\nB) %3\nC) %4\nD) %5\n\n⏳ Time: 30 seconds\n💡 Reply to this message with A, B, C, or D to answer!",
      correct: "🎉 Congrats %1! That's the right answer!\n💰 You won: +$%2",
      wrong: "❌ Wrong answer! The correct option was: %1) %2",
      timeout: "⏰ Time's up! Nobody answered correctly.\n✅ The correct option was: %1) %2",
      invalidOption: "⚠️ Please reply with only A, B, C, or D!"
    }
  },

  onStart: async function ({ api, event, message, getLang }) {
    const questions = [
      {
        q: "Naruto Uzumaki-এর শরীরে কোন Tailed Beast সিল করা ছিল?",
        options: ["Shukaku (One-Tail)", "Kurama (Nine-Tails)", "Gyuki (Eight-Tails)", "Matatabi (Two-Tails)"],
        answer: "B"
      },
      {
        q: "One Piece-এ Monkey D. Luffy কোন Devil Fruit খেয়েছিল?",
        options: ["Mera Mera no Mi", "Ope Ope no Mi", "Gomu Gomu no Mi", "Yami Yami no Mi"],
        answer: "C"
      },
      {
        q: "Attack on Titan-এ Eren Yeager-এর টাইটান ফর্মের নাম কী?",
        options: ["Colossal Titan", "Armored Titan", "Beast Titan", "Attack Titan"],
        answer: "D"
      },
      {
        q: "Demon Slayer-এ Tanjiro Kamado-এর বোনের নাম কী?",
        options: ["Nezuko", "Shinobu", "Kanao", "Mitsuri"],
        answer: "A"
      },
      {
        q: "Death Note-এ Shinigami (মৃত্যুর দেবতা)-র নাম কী যে নোটবুকটি পৃথিবীতে ফেলেছিল?",
        options: ["Rem", "Ryuk", "Gelus", "Sidoh"],
        answer: "B"
      },
      {
        q: "Dragon Ball Z-তে Goku-র আসল Saiyan নাম কী?",
        options: ["Vegeta", "Broly", "Kakarot", "Raditz"],
        answer: "C"
      },
      {
        q: "Jujutsu Kaisen-এ 'King of Curses' কাকে বলা হয়?",
        options: ["Satoru Gojo", "Suguru Geto", "Mahito", "Ryomen Sukuna"],
        answer: "D"
      },
      {
        q: "Solo Leveling-এর মেইন ক্যারেক্টারের নাম কী?",
        options: ["Sung Jin-Woo", "Cha Hae-In", "Go Gun-Hee", "Thomas Andre"],
        answer: "A"
      },
      {
        q: "Chainsaw Man-এ Makima কোন ডেভিলের সাথে যুক্ত?",
        options: ["Blood Devil", "Control Devil", "Gun Devil", "Darkness Devil"],
        answer: "B"
      },
      {
        q: "Naruto-তে Uchiha ইটাচির (Itachi Uchiha) ছোট ভাইয়ের নাম কী?",
        options: ["Obito Uchiha", "Madara Uchiha", "Sasuke Uchiha", "Shisui Uchiha"],
        answer: "C"
      },
      {
        q: "One Piece-এ Straw Hat Pirates-দের তলোয়ারবাজ (Swordsman) কে?",
        options: ["Sanji", "Usopp", "Brook", "Roronoa Zoro"],
        answer: "D"
      },
      {
        q: "My Hero Academia-তে Izuku Midoriya-র সুপারপাওয়ার (Quirk)-এর নাম কী?",
        options: ["One For All", "All For One", "Explosion", "Half-Cold Half-Hot"],
        answer: "A"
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

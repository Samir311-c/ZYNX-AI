const axios = require("axios");

module.exports = {
  config: {
    name: "chatgpt",
    aliases: ["gpt", "ai", "ask"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "ChatGPT AI-এর সাথে কথা বলুন বা প্রশ্ন করুন",
      en: "Chat or ask questions to ChatGPT AI"
    },
    longDescription: {
      bn: "যেকোনো প্রশ্ন করুন এবং বটের রিপ্লাইয়ে উত্তর দিয়ে কথোপকথন চালিয়ে যান",
      en: "Ask any question and reply to the bot's message to continue the conversation"
    },
    category: "ai",
    guide: {
      bn: "   {pn} [আপনার প্রশ্ন]: AI-কে প্রশ্ন করতে\n   (বটের উত্তরে Reply দিয়ে পরের প্রশ্ন করতে পারবেন)",
      en: "   {pn} [your question]: Ask AI anything\n   (Reply to the bot's response to continue chatting)"
    }
  },

  langs: {
    bn: {
      noPrompt: "× আরে ভাই, কিছু তো জিজ্ঞেস করুন! যেমন: {pn} বাংলাদেশের রাজধানী কোথায়?",
      error: "× AI সার্ভার থেকে উত্তর আনতে সমস্যা হয়েছে: %1"
    },
    en: {
      noPrompt: "× Please ask something! Example: {pn} What is the capital of Bangladesh?",
      error: "× Failed to get response from AI server: %1"
    }
  },

  onStart: async function ({ api, event, args, message, getLang }) {
    const prompt = args.join(" ");
    if (!prompt) {
      return message.reply(getLang("noPrompt"));
    }

    await handleAIResponse(api, event, message, prompt, getLang, this.config.name);
  },

  onReply: async function ({ api, event, message, Reply, getLang }) {
    if (event.senderID !== Reply.author) return;
    const prompt = event.body;
    if (!prompt) return;

    await handleAIResponse(api, event, message, prompt, getLang, this.config.name);
  }
};

async function handleAIResponse(api, event, message, prompt, getLang, commandName) {
  try {
    api.setMessageReaction("⏳", event.messageID, () => {}, true);

    // Pollinations ফ্রি টেক্সট AI API (কোনো API Key লাগে না)
    const response = await axios.post(
      "https://pollinations.ai",
      {
        messages: [
          {
            role: "system",
            content: "You are a helpful, friendly, and smart AI assistant. Reply in the same language the user asks in (e.g., Bengali or English)."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "openai"
      },
      {
        headers: { "Content-Type": "application/json" }
      }
    );

    const replyText = typeof response.data === "string" 
      ? response.data.trim() 
      : JSON.stringify(response.data);

    api.setMessageReaction("✅", event.messageID, () => {}, true);

    return message.reply(
      `🤖 𝐂𝐡𝐚𝐭𝐆𝐏𝐓:\n\n${replyText}`,
      (err, info) => {
        if (!err && info) {
          global.GoatBot.onReply.set(info.messageID, {
            commandName,
            messageID: info.messageID,
            author: event.senderID
          });
        }
      }
    );

  } catch (err) {
    console.error("ChatGPT Error:", err);
    api.setMessageReaction("❌", event.messageID, () => {}, true);
    return message.reply(getLang("error", err.message));
  }
}

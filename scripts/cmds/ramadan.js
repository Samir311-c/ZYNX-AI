const axios = require("axios");

module.exports = {
  config: {
    name: "ramadan",
    aliases: ["sehri", "iftar", "roja", "ramzan"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "সাহরি ও ইফতারের সময়সূচি এবং রোজার দোয়া দেখুন",
      en: "Check Sehri & Iftar timings along with Ramadan duas"
    },
    longDescription: {
      bn: "বাংলাদেশের যেকোনো জেলার লাইভ সাহরি ও ইফতারের সময়, হিজরি তারিখ এবং সাহরি-ইফতারের দোয়া দেখুন",
      en: "Get live Sehri and Iftar timings for any city/district along with Hijri date and duas"
    },
    category: "islamic",
    guide: {
      bn: "   {pn}: ঢাকার সাহরি ও ইফতারের সময় দেখতে\n   {pn} [জেলার নাম]: নির্দিষ্ট জেলার সময় দেখতে (যেমন: {pn} Tangail)",
      en: "   {pn}: View Sehri & Iftar timings for Dhaka\n   {pn} [city]: View timings for a specific city (e.g., {pn} Tangail)"
    }
  },

  langs: {
    bn: {
      loading: "🌙 সাহরি ও ইফতারের সময়সূচি আনা হচ্ছে...",
      error: "❌ দুঃখিত, `%1` শহরের তথ্য পাওয়া যায়নি বা সার্ভার সমস্যা হয়েছে: %2"
    },
    en: {
      loading: "🌙 Fetching Sehri & Iftar timings...",
      error: "❌ Sorry, could not fetch timings for `%1`: %2"
    }
  },

  onStart: async function ({ api, event, args, message, getLang }) {
    const city = args.join(" ").trim() || "Dhaka";
    const country = "Bangladesh";

    try {
      api.setMessageReaction("🌙", event.messageID, () => {}, true);

      // Aladhan ফ্রি ইসলামিক API থেকে লাইভ সময়সূচি সংগ্রহ
      const res = await axios.get("https://aladhan.com", {
        params: {
          city: city,
          country: country,
          method: 1 // University of Islamic Sciences, Karachi (বাংলাদেশ ও উপমহাদেশের জন্য স্ট্যান্ডার্ড)
        }
      });

      const data = res.data?.data;
      if (!data) {
        return message.reply(getLang("error", city, "No data found"));
      }

      const timings = data.timings;
      const dateReadable = data.date.readable;
      const hijri = data.date.hijri;
      const hijriDate = `${hijri.day} ${hijri.month.en} (${hijri.month.ar}) ${hijri.year} AH`;

      // ২৪-ঘণ্টার সময়কে ১২-ঘণ্টায় (AM/PM) রূপান্তর
      const format12Hour = (time24) => {
        const [hourStr, minute] = time24.split(":");
        let hour = parseInt(hourStr, 10);
        const ampm = hour >= 12 ? "PM" : "AM";
        hour = hour % 12 || 12;
        return `${hour.toString().padStart(2, "0")}:${minute} ${ampm}`;
      };

      const sehriEnd = format12Hour(timings.Fajr);
      const iftarTime = format12Hour(timings.Maghrib);

      const replyMsg =
        `🌙 𝐑𝐀𝐌𝐀𝐃𝐀𝐍 & 𝐒𝐄𝐇𝐑𝐈-𝐈𝐅𝐓𝐀𝐑 𝐓𝐈𝐌𝐄 🌙\n\n` +
        `📍 স্থান: ${city}, ${country}\n` +
        `📅 ইংরেজি তারিখ: ${dateReadable}\n` +
        `🕌 হিজরি তারিখ: ${hijriDate}\n\n` +
        `⏰ সাহরির শেষ সময়: **${sehriEnd}**\n` +
        `🌇 ইফতারের সময়: **${iftarTime}**\n\n` +
        `🤲 **রোজার নিয়ত (সাহরির দোয়া):**\n` +
        `নওয়াইতু আন আছুমা গাদাম মিন শাহরি রামাদানাল মুবারাকি ফারদাল্লাকা ইয়া আল্লাহু ফাতাকাব্বাল মিন্নি ইন্নাকা আনতাস সামিউল আলিম।\n\n` +
        `🤲 **ইফতারের দোয়া:**\n` +
        `আল্লাহুম্মা লাকা ছুমতু ওয়া আলা রিযকিকা আফতারতু বিরাহমাতিকা ইয়া আরহামার রাহিমিন।\n\n` +
        `✨ আল্লাহ আমাদের সবাইকে রোজা রাখার তৌফিক দান করুন। আমিন!`;

      api.setMessageReaction("✅", event.messageID, () => {}, true);
      return message.reply(replyMsg);

    } catch (err) {
      console.error("ramadan Error:", err);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
      return message.reply(getLang("error", city, err.message));
    }
  }
};

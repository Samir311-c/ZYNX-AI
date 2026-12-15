const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "instagram",
    aliases: ["ig", "insta", "igdl"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Download Instagram Reels, Videos, and Photos via link"
    },
    category: "media",
    guide: {
      en: "{pn} <instagram link> - Download Instagram Reel, Video, or Photo"
    }
  },

  onStart: async function ({ message, event, args }) {
    const url = args[0];
    if (!url || !/^(https?:\/\/)?(www\.)?instagram\.com\/(p|reel|reels|tv|stories)\/.+/i.test(url)) {
      return message.reply(
        "⚠️ দয়া করে একটি সঠিক Instagram Reel বা Post-এর লিংক দাও!\n" +
        "উদাহরণ: `instagram https://instagram.com`"
      );
    }

    const waitMsg = await message.reply("⏳ Instagram মিডিয়াটি ডাউনলোড করা হচ্ছে, একটু অপেক্ষা করো...");

    try {
      // Fetching media using public Instagram downloader API
      const apiUrl = `https://vreden.my.id{encodeURIComponent(url)}`;
      const res = await axios.get(apiUrl, { timeout: 20000 });

      let mediaUrl = null;
      let isVideo = true;
      let title = "Instagram Media";

      if (res.data && res.data.result && res.data.result.response && res.data.result.response.data && res.data.result.response.data.length > 0) {
        const mediaItem = res.data.result.response.data[0];
        mediaUrl = mediaItem.url;
        isVideo = mediaItem.type === "video" || mediaUrl.includes(".mp4");
        title = res.data.result.response.title || "Instagram Post";
      } else {
        // Fallback API
        const fallbackRes = await axios.get(`https://ryzendesu.vip{encodeURIComponent(url)}`, { timeout: 20000 });
        if (fallbackRes.data && fallbackRes.data.data && fallbackRes.data.data.length > 0) {
          mediaUrl = fallbackRes.data.data[0].url;
          isVideo = mediaUrl.includes(".mp4");
        }
      }

      if (!mediaUrl) {
        if (waitMsg && waitMsg.messageID) message.unsend(waitMsg.messageID);
        return message.reply("❌ দুঃখিত! মিডিয়াটি খুঁজে পাওয়া যায়নি। পোস্টটি প্রাইভেট হতে পারে।");
      }

      const ext = isVideo ? "mp4" : "jpg";
      const cacheDir = path.join(__dirname, "cache");
      await fs.ensureDir(cacheDir);
      const filePath = path.join(cacheDir, `ig_${event.senderID}_${Date.now()}.${ext}`);

      const mediaStream = await axios({
        method: "GET",
        url: mediaUrl,
        responseType: "arraybuffer",
        timeout: 30000
      });

      await fs.writeFile(filePath, Buffer.from(mediaStream.data));

      if (waitMsg && waitMsg.messageID) {
        message.unsend(waitMsg.messageID);
      }

      await message.reply(
        {
          body:
            `📸 𝐈𝐍𝐒𝐓𝐀𝐆𝐑𝐀𝐌 𝐃𝐎𝐖𝐍𝐋𝐎𝐀𝐃𝐄𝐑 📸\n` +
            `━━━━━━━━━━━━━━━━━━\n` +
            `📝 𝐂𝐚𝐩𝐭𝐢𝐨𝐧: ${title.slice(0, 100)}`,
          attachment: fs.createReadStream(filePath)
        },
        () => {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
      );

    } catch (error) {
      console.error("Instagram Command Error:", error);
      if (waitMsg && waitMsg.messageID) message.unsend(waitMsg.messageID);
      return message.reply("❌ সার্ভার ব্যস্ত থাকার কারণে ডাউনলোড করা সম্ভব হয়নি। কিছুক্ষণ পর আবার চেষ্টা করো।");
    }
  }
};

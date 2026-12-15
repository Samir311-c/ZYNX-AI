
const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

const PHOTO_COUNT = 30;
const BATCH_SIZE = 10;

module.exports = {
  config: {
    name: "davidbeckham",
    aliases: ["beckham", "dbeckham", "david"],
    version: "24.0",
    author: "Ry Samir",
    countDown: 10,
    role: 0,
    shortDescription: "David Beckham photos",
    longDescription: "Search and send David Beckham photos",
    category: "photo",
    guide: "{pn}"
  },

  onStart: async function ({ message }) {
    const cacheDir = path.join(__dirname, "cache", "davidbeckham");

    try {
      await fs.ensureDir(cacheDir);
      await fs.emptyDir(cacheDir);

      message.reply("🔎 Searching David Beckham photos...");

      const queries = [
        "David Beckham",
        "David Beckham Manchester United",
        "David Beckham Real Madrid",
        "David Beckham England",
        "David Beckham LA Galaxy",
        "David Beckham Inter Miami",
        "David Beckham football",
        "David Beckham portrait",
        "David Beckham celebration"
      ];

      const allPages = [];

      for (const query of queries) {
        try {
          const response = await axios.get(
            "https://commons.wikimedia.org/w/api.php",
            {
              params: {
                action: "query",
                generator: "search",
                gsrsearch: query,
                gsrnamespace: 6,
                gsrlimit: 50,
                prop: "imageinfo",
                iiprop: "url|mime|size",
                iiurlwidth: 1200,
                format: "json"
              },
              headers: {
                "User-Agent": "RySamirGoatBot/1.0"
              },
              timeout: 15000
            }
          );

          if (response.data.query?.pages) {
            allPages.push(...Object.values(response.data.query.pages));
          }
        } catch (error) {
          // Continue with the next search.
        }
      }

      const seen = new Set();
      const photos = [];

      for (const page of allPages) {
        const info = page.imageinfo?.[0];
        if (!info) continue;

        const url = info.thumburl || info.url;
        if (!url || !/^https?:\/\//i.test(url)) continue;

        const mime = info.mime || "";
        const width = info.width || 0;
        const height = info.height || 0;

        if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) continue;
        if (width < 600 || height < 360) continue;
        if (seen.has(url)) continue;

        seen.add(url);
        photos.push(url);

        if (photos.length >= PHOTO_COUNT) break;
      }

      if (!photos.length) {
        return message.reply("❌ No David Beckham photos found. Try again later.");
      }

      const downloaded = [];

      for (let i = 0; i < photos.length; i++) {
        const filePath = path.join(cacheDir, `beckham_${i + 1}.jpg`);

        try {
          const response = await axios.get(photos[i], {
            responseType: "arraybuffer",
            timeout: 20000,
            maxContentLength: 12 * 1024 * 1024
          });

          await fs.writeFile(filePath, response.data);
          downloaded.push(filePath);
        } catch (error) {
          // Skip unavailable images.
        }
      }

      if (!downloaded.length) {
        return message.reply("❌ Couldn't download the photos. Please try again.");
      }

      for (let i = 0; i < downloaded.length; i += BATCH_SIZE) {
        const batch = downloaded.slice(i, i + BATCH_SIZE);

        await message.reply({
          body:
            `⚽ DAVID BECKHAM PHOTOS\n` +
            `📸 Photos: ${i + 1}-${i + batch.length} / ${downloaded.length}\n` +
            `👑 Developer: Ry Samir`,
          attachment: batch.map(file => fs.createReadStream(file))
        });
      }

      await new Promise(resolve => setTimeout(resolve, 30000));
      await fs.remove(cacheDir);

    } catch (error) {
      console.error("David Beckham command error:", error);
      message.reply("❌ Something went wrong while getting David Beckham photos.");
    }
  }
};

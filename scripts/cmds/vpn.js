module.exports = {
  config: {
    name: "vpn",
    aliases: ["supervpn", "proxy", "connectvpn"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    description: {
      en: "Fun Fake VPN Connection Prank Command"
    },
    category: "fun",
    guide: {
      en: "{pn} [server] - Connect to a hilarious fake VPN server\n"
        + "{pn} @mention - Check which weird VPN server your friend is using"
    }
  },

  onStart: async function ({ message, event, args, usersData }) {
    const { senderID, mentions } = event;
    const targetID = Object.keys(mentions)[0] || senderID;
    const targetData = await usersData.get(targetID);
    const targetName = targetData.name || "User";

    const servers = [
      {
        country: "👽 Area 51 (Secret Alien Server)",
        ping: "9999 ms",
        speed: "0.02 Mbps (কচ্ছপের গতি)",
        purpose: "এলিয়েনদের সাথে গোপনে চ্যাট করার জন্য! 🛸"
      },
      {
        country: "💍 শ্বশুরবাড়ি VIP Server (Noakhali)",
        ping: "12 ms",
        speed: "500 Mbps (জামাই আদর স্পিড)",
        purpose: "গরুর মাংস ও পিঠা খাওয়ার লোকেশন ট্র্যাক করার জন্য! 🍖"
      },
      {
        country: "🚀 মঙ্গল গ্রহ (Mars Colony #69)",
        ping: "420 ms",
        speed: "10 Gbps (এলন মাস্ক ফ্রি ওয়াইফাই)",
        purpose: "পৃথিবীর ক্রাশের ব্লক লিস্ট থেকে বাঁচার জন্য! 💔"
      },
      {
        country: "🇺🇸 USA - New York (Free Fire Pro Server)",
        ping: "35 ms",
        speed: "120 Mbps",
        purpose: "ওয়ান-ট্যাপ হেডশট মারার বাহানা দেওয়ার জন্য! 🔫"
      },
      {
        country: "🇧🇩 টাঙ্গাইল চমচম সার্ভার (Local Proxy)",
        ping: "5 ms",
        speed: "1 Gbps (মিষ্টি স্পিড)",
        purpose: "ফ্রি নেট চালানোর ধান্দা করার জন্য! 🍬"
      },
      {
        country: "🏝️ বারমুডা ট্রায়াঙ্গেল (Lost Connection)",
        ping: "Error 404",
        speed: "0 Kbps",
        purpose: "গ্রুপের এডমিনদের নজর এড়িয়ে গায়েব হওয়ার জন্য! 👻"
      }
    ];

    const customInput = args.filter(a => !a.startsWith("@")).join(" ");
    const chosen = customInput
      ? {
          country: `🌐 ${customInput.toUpperCase()} (Custom Server)`,
          ping: `${Math.floor(Math.random() * 80) + 15} ms`,
          speed: `${Math.floor(Math.random() * 200) + 50} Mbps`,
          purpose: "গোপন মিশন চালানোর জন্য! 🕵️‍♂️"
        }
      : servers[Math.floor(Math.random() * servers.length)];

    const fakeIP = `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
    const statusMsg = await message.reply(`🔄 **${targetName}**-এর ডিভাইসে Super VPN কানেক্ট করা হচ্ছে... [███░░░░░░░] 30%`);

    const delay = (ms) => new Promise(res => setTimeout(res, ms));

    try {
      await delay(1200);
      await message.editMessage(`🛡️ আইপি অ্যাড্রেস হাইড ও এনক্রিপ্ট করা হচ্ছে... [███████░░░] 75%`, statusMsg.messageID);

      await delay(1200);
      await message.editMessage(
        `✅ 𝐕𝐏𝐍 𝐂𝐎𝐍𝐍𝐄𝐂𝐓𝐄𝐃! (𝟏𝟎𝟎% 𝐒𝐄𝐂𝐔𝐑𝐄)\n` +
        `╔══✦ 𝐒𝐔𝐏𝐄𝐑 𝐕𝐏𝐍 𝐑𝐄𝐏𝐎𝐑𝐓 ✦══╗\n` +
        `👤 𝐔𝐬𝐞𝐫: **${targetName}**\n` +
        `🌍 𝐒𝐞𝐫𝐯𝐞𝐫: ${chosen.country}\n` +
        `🌐 𝐌𝐚𝐬𝐤𝐞𝐝 𝐈𝐏: \`${fakeIP}\`\n` +
        `📶 𝐏𝐢𝐧𝐠: ${chosen.ping}\n` +
        `⚡ 𝐒𝐩𝐞𝐞𝐝: ${chosen.speed}\n` +
        `🎯 𝐔𝐬𝐚𝐠𝐞: ${chosen.purpose}\n` +
        `╚═════════════════════════╝\n` +
        `⚠️ (Note: এটি শুধুমাত্র মজা করার জন্য একটি ফান কমান্ড!)`,
        statusMsg.messageID
      );
    } catch (e) {
      return message.reply(
        `✅ 𝐕𝐏𝐍 𝐂𝐎𝐍𝐍𝐄𝐂𝐓𝐄𝐃!\n` +
        `👤 𝐔𝐬𝐞𝐫: **${targetName}**\n` +
        `🌍 𝐒𝐞𝐫𝐯𝐞𝐫: ${chosen.country}\n` +
        `🌐 𝐈𝐏: \`${fakeIP}\`\n` +
        `🎯 𝐔𝐬𝐚𝐠𝐞: ${chosen.purpose}`
      );
    }
  }
};

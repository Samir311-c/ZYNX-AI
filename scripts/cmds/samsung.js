module.exports = {
  config: {
    name: "samsung",
    aliases: ["galaxy", "s24ultra", "s25ultra", "greenline"],
    version: "1.0",
    author: "Ry Samir",
    countDown: 5,
    role: 0,
    shortDescription: {
      bn: "বন্ধুদের ফানি Samsung Galaxy S25 Ultra ও গ্রিন লাইন প্র্যাঙ্ক দিন",
      en: "Send a funny Samsung Galaxy S25 Ultra & Green Line prank to friends"
    },
    longDescription: {
      bn: "কাউকে মেনশন বা রিপ্লাই দিয়ে মজার Samsung ফ্ল্যাগশিপ রিসিট ও গ্রিন লাইন স্পেশাল স্ট্যাটাস দেখান",
      en: "Mention or reply to someone to show a hilarious Samsung flagship status & green line prank"
    },
    category: "fun",
    guide: {
      bn: "   {pn}: নিজের Samsung স্ট্যাটাস দেখতে\n   {pn} @মেনশন অথবা রিপ্লাই: বন্ধুকে Samsung গিফট দিতে",
      en: "   {pn}: Check your Samsung status\n   {pn} @mention or reply: Gift a Samsung to a friend"
    }
  },

  langs: {
    bn: {
      giftMsg: "📱 𝐒𝐀𝐌𝐒𝐔𝐍𝐆 𝐆𝐀𝐋𝐀𝐗𝐘 𝐒𝟐𝟓 𝐔𝐋𝐓𝐑𝐀 📱\n\n🎉 অভিনন্দন %1!\n🎁 উপহার দিয়েছেন: %2\n\n📋 ফোনের স্পেশাল ফিচার:\n• ক্যামেরা: ১০০x জুম (চাঁদের গর্ত থেকে পাশের বাড়ির ছাদ সব দেখা যায় 🔭🌚)\n• ডিসপ্লে: Super AMOLED (সফটওয়্যার আপডেট দিলেই ৩টি ফ্রি গ্রিন লাইন! 💚💚💚)\n• স্টাইলাস পেন: S-Pen (দাঁত খোঁচানোর জন্য একদম পারফেক্ট 🖊️😂)\n• ব্যাটারি: ৫০০০ mAh (গেম খেললে হাতে ডিম ভাজা যাবে 🍳🔥)\n\n⚠️ বিঃদ্রঃ আপডেট দেওয়ার আগে নিজ দায়িত্বে বুকে ফুঁ দিয়ে নেবেন! 🐸"
    },
    en: {
      giftMsg: "📱 𝐒𝐀𝐌𝐒𝐔𝐍𝐆 𝐆𝐀𝐋𝐀𝐗𝐘 𝐒𝟐𝟓 𝐔𝐋𝐓𝐑𝐀 📱\n\n🎉 Congrats %1!\n🎁 Gifted by: %2\n\n📋 Special Features:\n• Camera: 100x Zoom (See the moon and your neighbor's roof 🔭🌚)\n• Display: Super AMOLED (Includes 3 FREE Green Lines after software update! 💚💚💚)\n• Stylus: S-Pen (Perfect for picking teeth 🖊️😂)\n• Battery: 5000 mAh (Heats up enough to fry an egg 🍳🔥)\n\n⚠️ Note: Update software at your own risk! 🐸"
    }
  },

  onStart: async function ({ api, event, message, usersData, getLang }) {
    const mentions = Object.keys(event.mentions);
    let targetID = mentions[0];

    if (!targetID && event.messageReply) {
      targetID = event.messageReply.senderID;
    }
    if (!targetID) {
      targetID = event.senderID;
    }

    const senderID = event.senderID;
    const [senderName, targetName] = await Promise.all([
      usersData.getName(senderID),
      usersData.getName(targetID)
    ]);

    const senderLabel = targetID === senderID ? "নিজেই কিস্তিতে কিনেছে 💸" : (senderName || "Friend");

    api.setMessageReaction("📱", event.messageID, () => {}, true);

    return message.reply({
      body: getLang("giftMsg", targetName || "User", senderLabel),
      mentions: [
        {
          tag: targetName || "User",
          id: targetID
        }
      ]
    });
  }
};

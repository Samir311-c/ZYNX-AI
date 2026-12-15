
const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

const UA = "GoatBotCR7/2.0 (chat bot; contact: bot-owner)";

const CAPTIONS = [
	"🐐 5x Ballon d'Or winner. Still hungry.",
	"🏆 Five Champions League titles. Legendary.",
	"🇵🇹 Portugal's captain and European champion.",
	"🚀 The legendary bicycle kick against Juventus.",
	"⚽ A goal machine. A football icon.",
	"🔥 Real Madrid's all-time leading goalscorer.",
	"💪 Discipline, hard work and mentality.",
	"👑 SIUUUU! The celebration everyone knows."
];

// 75+ Cristiano Ronaldo facts
const FACTS = [
	"1. His full name is Cristiano Ronaldo dos Santos Aveiro.",
	"2. He was born on February 5, 1985.",
	"3. He was born in Funchal, Madeira, Portugal.",
	"4. His nickname is CR7.",
	"5. His father's name was José Dinis Aveiro.",
	"6. His mother's name is Maria Dolores dos Santos Aveiro.",
	"7. His father helped at a local football club.",
	"8. His name Ronaldo was inspired by Ronald Reagan.",
	"9. He started playing football at a young age.",
	"10. He played for Andorinha as a child.",
	"11. He later played for Nacional.",
	"12. He joined Sporting CP's academy in 1997.",
	"13. He moved to Lisbon at around 12 years old.",
	"14. He made his Sporting first-team debut in 2002.",
	"15. He impressed Manchester United in a friendly in 2003.",
	"16. Sir Alex Ferguson signed him for Manchester United.",
	"17. He joined Manchester United in August 2003.",
	"18. He initially wanted the number 28 shirt at United.",
	"19. Sir Alex Ferguson gave him the famous number 7.",
	"20. He became known as one of football's greatest number 7s.",
	"21. He won his first Premier League title in 2007.",
	"22. He won three Premier League titles with Manchester United.",
	"23. He won the Champions League with United in 2008.",
	"24. He won the FIFA Club World Cup with United in 2008.",
	"25. He won his first Ballon d'Or in 2008.",
	"26. He received the FIFA Puskás Award in 2009.",
	"27. His Puskás-winning goal was against Porto.",
	"28. He joined Real Madrid in 2009.",
	"29. His Real Madrid presentation took place on July 6, 2009.",
	"30. He scored 451 goals in 438 competitive games for Real Madrid.",
	"31. He became Real Madrid's all-time leading goalscorer.",
	"32. He won four Champions League titles with Real Madrid.",
	"33. He won two La Liga titles with Real Madrid.",
	"34. He won two Copa del Rey titles with Real Madrid.",
	"35. He won three FIFA Club World Cups with Real Madrid.",
	"36. He scored 17 goals in the 2013-14 Champions League season.",
	"37. He won four Ballon d'Or awards while associated with Real Madrid.",
	"38. He scored in the 2014 Champions League final.",
	"39. He scored in the 2017 Champions League final.",
	"40. He scored in the 2018 Champions League final.",
	"41. He joined Juventus in 2018.",
	"42. He won two Serie A titles with Juventus.",
	"43. He won the Coppa Italia with Juventus.",
	"44. He won the Italian Super Cup with Juventus.",
	"45. He returned to Manchester United in 2021.",
	"46. He later joined Saudi Arabian club Al Nassr.",
	"47. He made his Al Nassr debut in January 2023.",
	"48. He helped Al Nassr win the 2023 Arab Club Champions Cup.",
	"49. He made his Portugal senior debut in 2003.",
	"50. He represented Portugal at Euro 2004.",
	"51. He captained Portugal to Euro 2016 glory.",
	"52. Portugal won its first major international trophy at Euro 2016.",
	"53. Portugal won the 2019 UEFA Nations League.",
	"54. Portugal also won the 2025 UEFA Nations League.",
	"55. He played in the 2006 FIFA World Cup.",
	"56. He scored at five different FIFA World Cups.",
	"57. He became the first men's player to score at five World Cups.",
	"58. He has represented Portugal at multiple European Championships.",
	"59. He is one of the leading goalscorers in men's international football.",
	"60. He is the UEFA Champions League's all-time leading goalscorer.",
	"61. He is also the Champions League's appearance record holder.",
	"62. He has won five Ballon d'Or awards.",
	"63. He has won five UEFA Champions League titles.",
	"64. He has won the European Golden Shoe four times.",
	"65. He has received two The Best FIFA Men's Player awards.",
	"66. He is famous for his powerful free kicks.",
	"67. He is famous for his incredible heading ability.",
	"68. His bicycle kick against Juventus in 2018 became iconic.",
	"69. Juventus supporters applauded his bicycle kick.",
	"70. His famous celebration is called SIUUU.",
	"71. He is known for his exceptional jumping ability.",
	"72. He is known for his dedication to training.",
	"73. He is famous for his strong work ethic.",
	"74. He is known for his powerful long-range shots.",
	"75. He has played in England, Spain, Italy and Saudi Arabia.",
	"76. He has played for Sporting CP, Manchester United, Real Madrid, Juventus and Al Nassr.",
	"77. He has won domestic league titles in England, Spain and Italy.",
	"78. He received the UEFA Best Player in Europe award multiple times.",
	"79. He has scored hat-tricks for both club and country.",
	"80. He scored a hat-trick against Spain at the 2018 World Cup.",
	"81. He scored a famous late hat-trick against Atletico Madrid in 2019.",
	"82. He has been a global ambassador for football.",
	"83. He is one of the most recognisable footballers in the world.",
	"84. He is famous for his CR7 brand.",
	"85. His career is known for longevity and consistency.",
	"86. He has played alongside many legendary footballers.",
	"87. His rivalry with Lionel Messi defined an era of football.",
	"88. He is known by the nickname El Bicho.",
	"89. He has played as both a winger and a centre-forward.",
	"90. He is widely regarded as one of football's greatest players."
];

const rand = arr => arr[Math.floor(Math.random() * arr.length)];

function getRandomFacts(count = 3) {
	const pool = [...FACTS];
	const selected = [];

	for (let i = 0; i < count && pool.length; i++) {
		const index = Math.floor(Math.random() * pool.length);
		selected.push(pool.splice(index, 1)[0]);
	}

	return selected;
}

async function getPhotoUrl() {
	const base = "https://commons.wikimedia.org/w/api.php";

	const common = {
		action: "query",
		prop: "imageinfo",
		iiprop: "url|mime|size",
		iiurlwidth: 1000,
		format: "json"
	};

	const tries = [
		{
			generator: "categorymembers",
			gcmtitle: "Category:Cristiano Ronaldo",
			gcmtype: "file",
			gcmlimit: 100
		},
		{
			generator: "search",
			gsrsearch: "Cristiano Ronaldo",
			gsrnamespace: 6,
			gsrlimit: 50
		}
	];

	for (const extra of tries) {
		try {
			const { data } = await axios.get(base, {
				params: { ...common, ...extra },
				headers: { "User-Agent": UA },
				timeout: 15000
			});

			const pages = Object.values(data?.query?.pages || {});

			const photos = pages
				.map(p => p.imageinfo && p.imageinfo[0])
				.filter(i =>
					i &&
					i.mime === "image/jpeg" &&
					i.width >= 600 &&
					i.height >= 360
				)
				.map(i => i.thumburl || i.url);

			if (photos.length) {
				return rand(photos);
			}
		}
		catch (err) {
			continue;
		}
	}

	return null;
}

module.exports = {
	config: {
		name: "cr7",
		aliases: ["ronaldo", "cristiano"],
		version: "2.0",
		author: "GoatBot",
		countDown: 5,
		role: 0,
		shortDescription: "Cristiano Ronaldo photos and 90 facts",
		longDescription: "Get real CR7 photos, random facts, achievements and iconic moments.",
		category: "fun",
		guide: "{pn}"
	},

	onStart: async function ({ message }) {
		return sendCR7(message);
	}
};

async function sendCR7(message) {
	const cacheDir = path.join(__dirname, "cache");

	await fs.ensureDir(cacheDir);

	const file = path.join(
		cacheDir,
		`cr7_${Date.now()}.jpg`
	);

	try {
		const url = await getPhotoUrl();

		if (!url) {
			throw new Error("No photo found");
		}

		const res = await axios.get(url, {
			responseType: "arraybuffer",
			headers: { "User-Agent": UA },
			timeout: 20000
		});

		await fs.writeFile(file, res.data);

		const facts = getRandomFacts(3)
			.map((fact, index) => `${index + 1}. ${fact}`)
			.join("\n");

		const body = [
			"🐐 𝗖𝗥𝟳 • 𝗖𝗥𝗜𝗦𝗧𝗜𝗔𝗡𝗢 𝗥𝗢𝗡𝗔𝗟𝗗𝗢",
			"",
			`💬 ${rand(CAPTIONS)}`,
			"",
			"━━━━━━━━━━━━━━━━",
			"📚 𝗖𝗥𝟳 𝗙𝗔𝗖𝗧𝗦",
			"━━━━━━━━━━━━━━━━",
			facts,
			"",
			"━━━━━━━━━━━━━━━━",
			`🧠 Total available facts: ${FACTS.length}`,
			"⚽ Type cr7 for more random facts!",
			"👑 SIUUUUUUUU! 🐐"
		].join("\n");

		await message.reply({
			body,
			attachment: fs.createReadStream(file)
		});
	}
	catch (err) {
		console.error("[CR7 ERROR]", err);

		await message.reply(
			"❌ Couldn't load a CR7 photo right now. Please try again!"
		);
	}
	finally {
		await fs.remove(file).catch(() => {});
	}
}

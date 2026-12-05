// Yahan questions badal sakte ho. type: "choice" | "text" | "scale"
//
// LADKA / LADKI ke hisaab se text:  {ladke ke liye|ladki ke liye}
//   jaise: "Kya tum {mere banoge|meri banogi}?"
//   ladke ko dikhega: "Kya tum mere banoge?"   ladki ko: "Kya tum meri banogi?"
//
// react = jawab dene ke baad dikhne wala chhota reply

export function g(text, gender) {
  if (!text) return text;
  return text.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => (gender === "female" ? f : m));
}

export const QUESTS = {
  friend: [
    {
      id: "firstMeet", type: "choice",
      q: "Quest 1 · Hamari dosti shuru kaise hui thi?",
      options: ["School / college me", "Instagram pe DM se", "Kisi common friend se", "Yaad nahi, bas ho gayi 😄"],
      react: "{Wahi din to sabse khaas tha, bhai 😄|Wahi din to sabse khaas tha, yaar 😄}",
    },
    {
      id: "bestThing", type: "text",
      q: "Quest 2 · Tumhe mujhme sabse achhi baat kya lagti hai?",
      placeholder: "Sach sach likhna...",
      react: "{Bhai, tu bhi kam nahi hai 😎|Tum bhi kitni pyaari ho yaar 🥹}",
    },
    {
      id: "memory", type: "text",
      q: "Quest 3 · Hamari sabse yaadgar memory kaunsi hai?",
      placeholder: "Wo din jab...",
      react: "{Yaad karke hasi aa gayi 😂 tu legend hai|Yaad karke hasi aa gayi 😂 tum best ho}",
    },
    {
      id: "trip", type: "choice",
      q: "Quest 4 · Saath me trip pe {chaloge|chalogi} to kahan?",
      options: ["Goa 🏖️", "Manali ⛰️", "Rishikesh 🌊", "Ghar pe Maggi party 🍜"],
      react: "{Bag pack kar le, plan pakka! 🎒|Bag pack kar lo, plan pakka! 🎒}",
    },
    {
      id: "rating", type: "scale",
      q: "Quest 5 · Hamari dosti ko 10 me se kitne number {doge|dogi}?",
      react: "{Thanks bhai, dil jeet liya 🤝|Thanks yaar, dil jeet liya 💛}",
    },
  ],
  couple: [
    {
      id: "firstNotice", type: "choice",
      q: "Quest 1 · Tumne mujhe pehli baar notice kab kiya?",
      options: ["Pehli nazar me 👀", "Baaton baaton me", "Meri story dekh ke", "{Abhi bhi soch rahe ho 😏|Abhi bhi soch rahi ho 😏}"],
      react: "{Mujhe pata tha tum dekh rahe the 😏|Mujhe pata tha tum dekh rahi thi 😏}",
    },
    {
      id: "likeMost", type: "text",
      q: "Quest 2 · Tumhe mujhme sabse pyaari cheez kya lagti hai?",
      placeholder: "Smile, baatein, ya kuch aur...",
      react: "Ye padh ke dil khush ho gaya 🙈",
    },
    {
      id: "dream", type: "choice",
      q: "Quest 3 · Hamari perfect date kaisi hogi?",
      options: ["Candle light dinner 🕯️", "Long drive + gaane 🚗", "Beach pe sunset 🌅", "Chai aur lambi baatein ☕"],
      react: "{Done! Date tumhare hisaab se hogi, janab 😌|Done! Date tumhare hisaab se hogi, madam 😌}",
    },
    {
      id: "song", type: "text",
      q: "Quest 4 · Kaunsa gaana sunke tumhe meri yaad aati hai?",
      placeholder: "Song ka naam...",
      react: "Ab ye gaana humara hai 🎶",
    },
    {
      id: "rating", type: "scale",
      q: "Quest 5 · Mujhe 10 me se kitna pasand {karte|karti} ho?",
      react: "{Itna pyaar? Tum sach me special ho ❤️|Itna pyaar? Tum sach me sabse special ho ❤️}",
    },
  ],
};

export const WELCOME = {
  friend: "Mujhe pata tha tum {aaoge|aaogi}! Pehle 5 chhote quests, phir ek special sawaal.",
  couple: "Tum yahan {aaye|aayi} ho, matlab kismat bhi chahti hai ki ye baat ho. Kuch sawaal hain, phir ek dil ki baat.",
};

export const PROPOSAL = {
  friend: {
    title: "Ek chhota sa sawaal...",
    ask: "kya tum zindagi bhar {mere Best Friend banoge|meri Best Friend banogi}? 🤝💛",
    yes: "Haan, forever!",
    no: "Nahi",
    success: "{Mera bhai, mera best friend. Ye dosti kabhi nahi tootegi 🤝|Meri best friend, hamesha ke liye. Ye dosti kabhi nahi tootegi 💛}",
  },
  couple: {
    title: "Dil ki baat...",
    ask: "kya tum {mere banoge|meri banogi}? Will you be mine? 💍❤️",
    yes: "Haan, hamesha ke liye ❤️",
    no: "Nahi",
    success: "{Mere hero|Meri jaan}, tumne mera din nahi, poori zindagi bana di ❤️",
  },
};

export const NO_TEXTS = [
  "Pakka? 🥺", "Ek baar aur soch lo...", "Dil tod {doge|dogi}? 💔", "Button pakad ke dikhao 😜",
  "Ye option kaam nahi karta", "Haan hi daba do na 🙈",
];

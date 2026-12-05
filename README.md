# Dil Se 💖 — Instagram Friendship & Proposal Website (React)

Visitor apna **naam + Instagram username** daal ke enter karta hai → Welcome → 5 Quests → Proposal (runaway "Nahi" button 😄).
Aap **Admin Panel** (`/#admin`) me dekh sakte ho kaun aaya, kab aaya, kis device se, kya jawab diye aur "Haan" bola ya nahi.

Do modes: **🤝 Dost** (friendship quests + best friend proposal) aur **❤️ Couple** (romantic quests + "Will you be mine?").

---

## 1. Computer pe chalao (2 minute)

Node.js 18+ install hona chahiye.

```bash
npm install
npm run dev
```

Browser me `http://localhost:5173` kholo. Admin panel: `http://localhost:5173/#admin` (Demo PIN: `1234`).

> Bina Firebase ke ye **Demo mode** hai: data sirf usi browser me save hota hai. Doston ka data dekhne ke liye step 2 karo.

## 2. Asli tracking ke liye Firebase lagao (free)

1. https://console.firebase.google.com → **Add project**
2. **Build → Firestore Database → Create database** (production mode)
3. **Build → Authentication → Get started → Email/Password** enable karo, phir **Users → Add user** me apna email + password banao (ye admin login hai)
4. **Project settings (⚙️) → Your apps → Web app (</>)** → config values copy karo
5. Project folder me `.env.example` ko copy karke `.env` banao aur values bharo. `VITE_OWNER_NAME` me apna naam likho.
6. Firestore → **Rules** tab me `firestore.rules` file ka content paste karo, `YOUR_EMAIL@gmail.com` ko apne admin email se badlo → **Publish**

Ab `npm run dev` dobara chalao. Neeche "Demo mode" likha nahi aana chahiye.

## 3. Online daalo (Vercel, free)

1. Code ko GitHub pe push karo
2. https://vercel.com → **New Project** → repo select karo (Framework: Vite)
3. **Environment Variables** me `.env` wali saari values daalo → **Deploy**
4. Mila hua link Instagram bio / story / DM me share karo
5. Admin panel: `https://aapka-link.vercel.app/#admin`

## DM verification (asli Instagram account check)

Enter karne ke baad har visitor ko ek code milta hai (jaise `DIL-5G2A`) jo use **aapke Instagram account ko DM** karna hota hai.

1. `.env` me `VITE_OWNER_INSTAGRAM` me apna Instagram username likho (bina @)
2. Admin panel me "⏳ Verify baaki" filter dabao
3. Instagram DMs me code dhoondo → dekho kis account se aaya:
   - Wahi account jo visitor ne likha → **"✓ Verify karo"**
   - Kisi aur account se → **"Kisi aur account se aaya?"** → asli username daalo. Panel me asli account dikhega aur "(likha tha @fake)" warning aayegi
   - Code DM aaya hi nahi → entry "⏳" hi rahegi, matlab username pe bharosa mat karo

Visitor khud ko verified nahi kar sakta. Ye `firestore.rules` me block hai.

**Lock:** code bhejne ke baad visitor "Tumhara DM check ho raha hai..." screen pe ruka rehta hai. Quests aur proposal tab tak nahi khulte jab tak aap admin panel me Verify na dabao. Verify dabate hi uska page **apne aap** aage badh jaata hai, refresh ki zaroorat nahi. Page refresh karke ya dobara khol ke bhi lock bypass nahi hota.

## Background romantic gaana 🎵

Default naam "Arz Kiya Hai – Anuv Jain (Coke Studio Bharat)" hai, jo December 2026 me trending chart pe #1 hai. Gaana chalane ke liye `.env` me **ek** option bharo:

- **YouTube (aasaan):** YouTube pe gaana kholo → Share → Copy link → `VITE_SONG_YOUTUBE=` ke aage paste karo. Website pe ek chhota video player neeche dikhega.
- **Apni mp3 file:** file ko `public/song.mp3` naam se rakho aur `VITE_SONG_FILE=/song.mp3` likho. Sirf wahi file use karo jiska aapke paas haq ho.

Koi aur gaana lagana ho to `VITE_SONG_TITLE` / `VITE_SONG_ARTIST` badlo. `VITE_SONG_START=45` likhoge to gaana 45 second se (jaise chorus se) shuru hoga.
Browser khud se awaaz nahi chalane dete, isliye gaana visitor ke "Enter karo" dabate hi shuru hota hai. Neeche wale player se wo use rok bhi sakta hai.

## Questions badalna

`src/questions.js` me saare quests, har jawab ke baad ka reply (`react`) aur proposal ki lines hain. Text badlo, save karo, ho gaya.

**Ladka / Ladki ke hisaab se text:** entry pe visitor "👦 Ladka" ya "👧 Ladki" chunta hai. Text me `{ladke wala|ladki wala}` likho:

```
"Mujhe 10 me se kitna pasand {karte|karti} ho?"
→ ladke ko: "...pasand karte ho?"   ladki ko: "...pasand karti ho?"
```

Admin panel me har entry pe 👦/👧 dikhta hai, aur "👦 Ladke" / "👧 Ladkiyan" filter bhi hai.

## Instagram login ke baare me zaroori baat

Asli "Login with Instagram" button ab aam (personal) accounts ke liye kaam nahi karta — Meta ne Instagram Basic Display API Dec 2024 me band kar diya, aur naya API sirf Business/Creator accounts aur Meta app review ke saath chalta hai. Isliye website username se entry leti hai.
**Kabhi bhi visitor ka Instagram password mat maangna** — wo phishing hai, Instagram account ban kar deta hai aur kanoon ke khilaaf hai.

Entry page pe ek chhoti line likhi hai ki jawab website banane wale ko dikhenge — use rehne do, taaki sab honest rahe.

## Testing ke baad dobara shuru karna

Website yaad rakhti hai ki visitor kahan tak pahuncha, isliye proposal poora hone ke baad dobara kholne pe last screen hi dikhti hai.
- Last screen pe **"🏠 Main page pe jao"** button dabao, ya
- Link ke aage **`#reset`** lagao, jaise `http://localhost:5173/#reset`

Proposal ke neeche "— Main" ki jagah apna naam chahiye to `.env` me `VITE_OWNER_NAME=Aapka Naam` likho aur `npm run dev` dobara chalao.

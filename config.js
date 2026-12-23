/**
 * ============================================================
 *  BIRTHDAY GIFT TEMPLATE — EASY CUSTOMIZATION FILE
 * ============================================================
 *  Edit the values below (or click the discreet "Customize"
 *  button in the bottom-right corner of the page to preview
 *  changes live and export a fresh config.js).
 *
 *  Tip: Before sending the final gift, set SHOW_CUSTOMIZER to false.
 */

window.BIRTHDAY_CONFIG = {
  // ---- General & Recipient ----
  RECIPIENT_NAME: "Crystal Dawn Bonales",
  SENDER_NAME: "Your Name",
  EDITION_LABEL: "BIRTHDAY EDITION",
  AGE_OR_CHAPTER: "No. 24",
  BIRTHDAY_DATE: "2026-12-23", // YYYY-MM-DD (used for the countdown / day banner)
  MONOGRAM: "C", // Single letter or short initials shown on the wax seal

  // ---- Cover / Gift Envelope ----
  COVER_EYEBROW: "A PRIVATE KEEPSAKE",
  COVER_TITLE: "For You, On Your Birthday",
  COVER_SUBTITLE: "A quiet little corner of the internet made just for your day.",
  COVER_BUTTON_LABEL: "Open Your Gift",

  // ---- Hero Portrait ----
  HERO_PHOTO: "assets/photo.jpg",
  HERO_PHOTO_ALT: "Crystal Dawn Bonales birthday portrait",
  HERO_PHOTO_CAPTION: "ARCHIVE 01 — WINTER LIGHT",
  HERO_HEADLINE_TOP: "Happy Birthday,",
  HERO_TAGLINE:
    "Here is to softer mornings, louder laughter, and every bright chapter waiting ahead of you.",

  // ---- The Letter ----
  LETTER_EYEBROW: "A NOTE FOR YOU",
  LETTER_GREETING: "My dearest Crystal,",
  LETTER_PARAGRAPHS: [
    "Every year feels a little brighter simply because you are in it. I wanted to pause the rush for a moment and gather a few quiet reminders of how deeply loved and appreciated you are.",
    "Thank you for the warmth you bring into ordinary rooms, the way you notice small details everyone else misses, and the effortless grace you carry through everything you do.",
    "May this new year treat you gently, surprise you often, and give you every reason to feel proud of how far you have come. I am endlessly lucky to celebrate you today."
  ],
  LETTER_CLOSING: "Always yours,",
  LETTER_POSTSCRIPT: "P.S. Don't forget to make a wish on the candle below.",

  // ---- Little Things / Wishes Cards (click or tap to flip) ----
  NOTES_EYEBROW: "SIX LITTLE NOTES",
  NOTES_TITLE: "Things Worth Remembering",
  NOTES: [
    {
      index: "01",
      label: "Your Presence",
      title: "Effortless Calm",
      body: "You have a rare way of making even the busiest days feel unhurried and grounded just by being there."
    },
    {
      index: "02",
      label: "Your Taste",
      title: "An Eye for Beauty",
      body: "From music to late-night photography to tiny everyday details, you always turn simple moments into art."
    },
    {
      index: "03",
      label: "Your Laugh",
      title: "Instant Light",
      body: "The sound of you genuinely laughing can fix almost any kind of bad day in under five seconds."
    },
    {
      index: "04",
      label: "Your Strength",
      title: "Quiet Resilience",
      body: "Even when things get complicated, you stay thoughtful, kind, and unmistakably yourself."
    },
    {
      index: "05",
      label: "Shared Moments",
      title: "Favorite Memories",
      body: "Every spontaneous detour, midnight conversation, and shared playlist is a memory I still replay."
    },
    {
      index: "06",
      label: "This Year",
      title: "My Birthday Wish",
      body: "More slow Sundays, new cities to explore, good coffee, and dreams that unfold better than planned."
    }
  ],

  // ---- Film Contact Sheet / Photo Gallery ----
  // Replace `src` with your own image files placed inside `assets/` (e.g. "assets/photo-2.jpg").
  // Leave `src` empty ("") to display a clean editorial frame placeholder until you add photos.
  GALLERY_EYEBROW: "FILM CONTACT SHEET",
  GALLERY_TITLE: "Moments & Frames",
  GALLERY: [
    {
      src: "assets/photo-1.jpg",
      frame: "01A",
      date: "FRAME 01",
      caption: "Us — caught in a silly mood",
      position: "center 20%"
    },
    {
      src: "assets/photo-2.jpg",
      frame: "02A",
      date: "FRAME 02",
      caption: "Backseat peace sign & good energy",
      position: "center 32%"
    },
    {
      src: "assets/photo-6.jpg",
      frame: "03A",
      date: "FRAME 03",
      caption: "Monochrome portrait — timeless frame",
      position: "center 18%"
    },
    {
      src: "assets/photo-4.jpg",
      frame: "04A",
      date: "FRAME 04",
      caption: "Road-trip laughter with the crew",
      position: "center 38%",
      wide: true
    },
    {
      src: "assets/photo-7.jpg",
      frame: "05A",
      date: "FRAME 05",
      caption: "Late-night air & quiet glow",
      position: "center 24%",
      wide: true
    },
    {
      src: "assets/photo-3.jpg",
      frame: "06A",
      date: "FRAME 06",
      caption: "That playful chocolate-cheek smile",
      position: "center 25%"
    },
    {
      src: "assets/photo-5.jpg",
      frame: "07A",
      date: "FRAME 07",
      caption: "Slow afternoon under the nipa roof",
      position: "center 35%"
    },
    {
      src: "assets/photo-8.jpg",
      frame: "08A",
      date: "FRAME 08",
      caption: "Close-up in midnight blue",
      position: "center 24%"
    }
  ],

  // ---- Make a Wish Candle ----
  WISH_EYEBROW: "MAKE A WISH",
  WISH_TITLE: "Tap the flame to blow it out",
  WISH_REVEALED_TITLE: "Wish Sent to the Stars",
  WISH_REVEALED_TEXT:
    "Whatever you just wished for — may it find its way to you quietly, completely, and right on time.",

  // ---- Scratch-Off Gift Reveal ----
  GIFT_EYEBROW: "YOUR BIRTHDAY SURPRISE",
  GIFT_TITLE: "Scratch to Reveal",
  GIFT_SUBTITLE: "Drag across the silver foil below (or tap the button underneath) to unwrap your gift.",
  GIFT_VOUCHER_TAG: "ADMIT ONE · GIFT VOUCHER",
  GIFT_VOUCHER_NAME: "Dinner for Two & A Weekend Escape",
  GIFT_VOUCHER_DETAIL:
    "Good for any Friday evening you choose — dressed up, phones away, your favorite restaurant, followed by dessert and zero rush.",
  GIFT_VOUCHER_CODE: "BDAY-2026-FOR-YOU",
  GIFT_REDEEM_NOTE: "Redeemable anytime · Valid forever",

  // ---- Music / Ambient Sound ----
  // Place your own licensed copy of "Mistletoe" at `assets/mistletoe.mp3`.
  // Playback starts automatically when clicking "Open Your Gift".
  // If the MP3 file is missing, the player gently falls back to the built-in music box.
  MUSIC_SRC: "assets/mistletoe.mp3",
  MUSIC_LABEL: "Mistletoe — Justin Bieber",
  AUTO_PLAY_ON_OPEN: true,

  // ---- Footer & Template Controls ----
  FOOTER_NOTE: "Made with love, just for your birthday.",
  SHOW_CUSTOMIZER: false // Set to false before sending the finished gift!
};

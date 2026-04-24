import * as SQLite from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';

const db = SQLite.openDatabaseSync('memeverse.db');

const SEED_KEY = '@memeverse_seeded_v3';

// ─── Demo users ───────────────────────────────────────────────────────────────

const DEMO_USERS = [
  { username: 'MemeProf',  password: 'demo1234' },
  { username: 'Memer1',    password: 'demo1234' },
  { username: 'CodeMemer', password: 'demo1234' },
];

// ─── Captions ─────────────────────────────────────────────────────────────────

const CAPTIONS = [
  // Meme 3 — Drake Approves
  { meme_id: '3', by: 'MemeProf',  text: 'Reading the textbook ❌   Watching a 4-hour coding tutorial at midnight ✅' },
  { meme_id: '3', by: 'Memer1',    text: 'Sleeping before midnight ❌   Finishing the project one hour before the deadline ✅' },

  // Meme 6 — Change My Mind
  { meme_id: '6', by: 'MemeProf',  text: 'Writing good comments in your code matters more than the code itself. Change my mind.' },
  { meme_id: '6', by: 'CodeMemer', text: 'Teaching your kids to code is the best gift a parent can give. Change my mind.' },
  { meme_id: '6', by: 'Memer1',    text: 'Dark mode makes you a better programmer. I will not be taking questions. Change my mind.' },

  // Meme 7 — Expanding Brain
  { meme_id: '7', by: 'Memer1',    text: 'Copy paste → Google the error → Ask a classmate → Ask the teacher → Actually read the docs' },
  { meme_id: '7', by: 'MemeProf',  text: 'Failing the quiz → Studying harder → Visiting office hours → Reading the material from day one' },

  // Meme 8 — Two Buttons
  { meme_id: '8', by: 'CodeMemer', text: 'Help my child finish their coding project | Watch the cricket match. Both buttons are sweating 😅' },
  { meme_id: '8', by: 'Memer1',    text: 'Ask the teacher for help | Spend 5 hours debugging alone at 2am and figure it out' },

  // Meme 9 — Success Kid
  { meme_id: '9', by: 'Memer1',    text: 'Finally fixed the bug that took me 3 whole days. It was a missing semicolon. 🏆' },
  { meme_id: '9', by: 'MemeProf',  text: 'When the entire class passes the exam and you can see they actually learned something!' },
  { meme_id: '9', by: 'CodeMemer', text: 'When my kid shows me the first app they built completely on their own. Proudest parent ever! ❤️' },

  // Meme 12 — iShowSpeed Screaming
  { meme_id: '12', by: 'Memer1',    text: 'ME WHEN MY CODE FINALLY WORKS AFTER 4 HOURS OF DEBUGGING 🔥🔥🔥' },
  { meme_id: '12', by: 'CodeMemer', text: 'Me watching my kid present their first coding project to the class!!' },
  { meme_id: '12', by: 'MemeProf',  text: 'When the entire class scores above 90 on the final exam!!! 🎉' },

  // Meme 14 — Orange Cat Staring
  { meme_id: '14', by: 'MemeProf',  text: 'Me staring at students who still have not submitted their assignments... I see you 👀' },
  { meme_id: '14', by: 'Memer1',    text: 'Me looking at my own code 3 days after writing it, wondering what I was thinking 😂' },
];

// ─── Reactions ────────────────────────────────────────────────────────────────

const REACTIONS = [
  { on: '3_MemeProf',  by: 'Memer1',    emoji: 'savage' },
  { on: '3_MemeProf',  by: 'CodeMemer', emoji: 'funny'  },
  { on: '3_Memer1',    by: 'CodeMemer', emoji: 'funny'  },
  { on: '3_Memer1',    by: 'MemeProf',  emoji: 'funny'  },

  { on: '6_MemeProf',  by: 'Memer1',    emoji: 'funny'  },
  { on: '6_MemeProf',  by: 'CodeMemer', emoji: 'savage' },
  { on: '6_CodeMemer', by: 'MemeProf',  emoji: 'funny'  },
  { on: '6_CodeMemer', by: 'Memer1',    emoji: 'funny'  },
  { on: '6_Memer1',    by: 'CodeMemer', emoji: 'savage' },
  { on: '6_Memer1',    by: 'MemeProf',  emoji: 'funny'  },

  { on: '7_Memer1',    by: 'MemeProf',  emoji: 'funny'  },
  { on: '7_Memer1',    by: 'CodeMemer', emoji: 'savage' },
  { on: '7_MemeProf',  by: 'Memer1',    emoji: 'funny'  },
  { on: '7_MemeProf',  by: 'CodeMemer', emoji: 'funny'  },

  { on: '8_CodeMemer', by: 'Memer1',    emoji: 'funny'  },
  { on: '8_CodeMemer', by: 'MemeProf',  emoji: 'funny'  },
  { on: '8_Memer1',    by: 'CodeMemer', emoji: 'funny'  },
  { on: '8_Memer1',    by: 'MemeProf',  emoji: 'savage' },

  { on: '9_Memer1',    by: 'MemeProf',  emoji: 'funny'  },
  { on: '9_Memer1',    by: 'CodeMemer', emoji: 'savage' },
  { on: '9_MemeProf',  by: 'Memer1',    emoji: 'funny'  },
  { on: '9_MemeProf',  by: 'CodeMemer', emoji: 'funny'  },
  { on: '9_CodeMemer', by: 'Memer1',    emoji: 'funny'  },
  { on: '9_CodeMemer', by: 'MemeProf',  emoji: 'funny'  },

  { on: '12_Memer1',    by: 'MemeProf',  emoji: 'funny'  },
  { on: '12_Memer1',    by: 'CodeMemer', emoji: 'savage' },
  { on: '12_CodeMemer', by: 'Memer1',    emoji: 'funny'  },
  { on: '12_CodeMemer', by: 'MemeProf',  emoji: 'funny'  },
  { on: '12_MemeProf',  by: 'Memer1',    emoji: 'savage' },
  { on: '12_MemeProf',  by: 'CodeMemer', emoji: 'funny'  },

  { on: '14_MemeProf',  by: 'Memer1',    emoji: 'funny'  },
  { on: '14_MemeProf',  by: 'CodeMemer', emoji: 'funny'  },
  { on: '14_Memer1',    by: 'MemeProf',  emoji: 'funny'  },
  { on: '14_Memer1',    by: 'CodeMemer', emoji: 'savage' },
];

// ─── Runner ───────────────────────────────────────────────────────────────────

export const seedDemoData = async () => {
  const alreadySeeded = await AsyncStorage.getItem(SEED_KEY);
  if (alreadySeeded) return;

  try {
    // Rename existing demo users from old names to new names
    const renames = [
      { from: 'prof_sharma', to: 'MemeProf'  },
      { from: 'coder_riya',  to: 'Memer1'    },
      { from: 'dev_dad',     to: 'CodeMemer' },
    ];
    for (const { from, to } of renames) {
      try {
        db.runSync('UPDATE users SET username = ? WHERE username = ?', [to, from]);
      } catch (_) {}
    }

    // Insert demo users (ignored if they already exist under the new names)
    const userIds = {};
    for (const u of DEMO_USERS) {
      db.runSync(
        'INSERT OR IGNORE INTO users (username, password) VALUES (?, ?)',
        [u.username, u.password]
      );
      const row = db.getFirstSync('SELECT id FROM users WHERE username = ?', [u.username]);
      if (row) userIds[u.username] = row.id;
    }

    // Insert captions — stagger timestamps so they appear in today's feed
    const captionIds = {};
    const now = Date.now();
    CAPTIONS.forEach((c, i) => {
      const userId = userIds[c.by];
      if (!userId) return;
      const ts = new Date(now - i * 8 * 60000).toISOString();
      db.runSync(
        'INSERT OR IGNORE INTO captions (meme_id, user_id, text, created_date) VALUES (?, ?, ?, ?)',
        [c.meme_id, userId, c.text, ts]
      );
      const row = db.getFirstSync(
        'SELECT caption_id FROM captions WHERE meme_id = ? AND user_id = ?',
        [c.meme_id, userId]
      );
      if (row) captionIds[`${c.meme_id}_${c.by}`] = row.caption_id;
    });

    // Insert reactions
    for (const rx of REACTIONS) {
      const captionId = captionIds[rx.on];
      const reactorId = userIds[rx.by];
      if (!captionId || !reactorId) continue;
      db.runSync(
        'INSERT OR IGNORE INTO reactions (caption_id, user_id, emoji_type) VALUES (?, ?, ?)',
        [captionId, reactorId, rx.emoji]
      );
    }

    await AsyncStorage.setItem(SEED_KEY, 'true');
  } catch (err) {
    console.error('Seed failed:', err);
  }
};

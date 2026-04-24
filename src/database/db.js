import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('memeverse.db');

// ─── Schema ──────────────────────────────────────────────────────────────────

export const initDB = () => {
  try {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS users (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS captions (
        caption_id   INTEGER PRIMARY KEY AUTOINCREMENT,
        meme_id      TEXT    NOT NULL,
        user_id      INTEGER NOT NULL,
        text         TEXT    NOT NULL,
        created_date TEXT    NOT NULL,
        UNIQUE(meme_id, user_id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS reactions (
        reaction_id INTEGER PRIMARY KEY AUTOINCREMENT,
        caption_id  INTEGER NOT NULL,
        user_id     INTEGER NOT NULL,
        emoji_type  TEXT    NOT NULL,
        UNIQUE(caption_id, user_id),
        FOREIGN KEY (caption_id) REFERENCES captions(caption_id),
        FOREIGN KEY (user_id)    REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS shared_captions (
        share_id    INTEGER PRIMARY KEY AUTOINCREMENT,
        caption_id  INTEGER NOT NULL,
        sender_id   INTEGER NOT NULL,
        receiver_id INTEGER NOT NULL,
        shared_at   TEXT    NOT NULL,
        UNIQUE(caption_id, sender_id, receiver_id),
        FOREIGN KEY (caption_id)  REFERENCES captions(caption_id),
        FOREIGN KEY (sender_id)   REFERENCES users(id),
        FOREIGN KEY (receiver_id) REFERENCES users(id)
      );
    `);
    return Promise.resolve();
  } catch (err) {
    return Promise.reject(err);
  }
};

// ─── Users ────────────────────────────────────────────────────────────────────

export const createUser = (username, password) => {
  try {
    const result = db.runSync(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username, password]
    );
    return Promise.resolve({ insertId: result.lastInsertRowId });
  } catch (err) {
    return Promise.reject(err);
  }
};

export const getUserByUsername = (username) => {
  try {
    const row = db.getFirstSync('SELECT * FROM users WHERE username = ?', [username]);
    return Promise.resolve(row ?? null);
  } catch (err) {
    return Promise.reject(err);
  }
};

export const getUserByCredentials = (username, password) => {
  try {
    const row = db.getFirstSync(
      'SELECT * FROM users WHERE username = ? AND password = ?',
      [username, password]
    );
    return Promise.resolve(row ?? null);
  } catch (err) {
    return Promise.reject(err);
  }
};

// ─── Captions ─────────────────────────────────────────────────────────────────

export const upsertCaption = (meme_id, user_id, text) => {
  try {
    const existing = db.getFirstSync(
      'SELECT caption_id FROM captions WHERE meme_id = ? AND user_id = ?',
      [meme_id, user_id]
    );
    if (existing) {
      db.runSync(
        'UPDATE captions SET text = ?, created_date = ? WHERE caption_id = ?',
        [text, new Date().toISOString(), existing.caption_id]
      );
      return Promise.resolve({ caption_id: existing.caption_id, isNew: false });
    } else {
      const result = db.runSync(
        'INSERT INTO captions (meme_id, user_id, text, created_date) VALUES (?, ?, ?, ?)',
        [meme_id, user_id, text, new Date().toISOString()]
      );
      return Promise.resolve({ caption_id: result.lastInsertRowId, isNew: true });
    }
  } catch (err) {
    return Promise.reject(err);
  }
};

const SCORE_SQL = `
  COALESCE(SUM(CASE WHEN r.emoji_type = 'funny'  THEN 1 ELSE 0 END), 0) AS funny_count,
  COALESCE(SUM(CASE WHEN r.emoji_type = 'savage' THEN 1 ELSE 0 END), 0) AS savage_count,
  COALESCE(SUM(CASE WHEN r.emoji_type = 'cringe' THEN 1 ELSE 0 END), 0) AS cringe_count,
  (COALESCE(SUM(CASE WHEN r.emoji_type = 'funny'  THEN 1 ELSE 0 END), 0) +
   COALESCE(SUM(CASE WHEN r.emoji_type = 'savage' THEN 1 ELSE 0 END), 0) -
   COALESCE(SUM(CASE WHEN r.emoji_type = 'cringe' THEN 1 ELSE 0 END), 0)) AS score
`;

export const getCaptionsForMeme = (meme_id, current_user_id) => {
  try {
    const captions = db.getAllSync(
      `SELECT c.caption_id, c.meme_id, c.user_id, c.text, c.created_date,
              u.username, ${SCORE_SQL}
       FROM captions c
       JOIN users u ON c.user_id = u.id
       LEFT JOIN reactions r ON c.caption_id = r.caption_id
       WHERE c.meme_id = ?
       GROUP BY c.caption_id
       ORDER BY score DESC`,
      [meme_id]
    );

    if (captions.length === 0) return Promise.resolve([]);

    const placeholders = captions.map(() => '?').join(',');
    const userReactionRows = db.getAllSync(
      `SELECT caption_id, emoji_type FROM reactions
       WHERE user_id = ? AND caption_id IN (${placeholders})`,
      [current_user_id, ...captions.map((c) => c.caption_id)]
    );

    const userReactions = {};
    userReactionRows.forEach((r) => { userReactions[r.caption_id] = r.emoji_type; });

    return Promise.resolve(
      captions.map((c) => ({ ...c, user_reaction: userReactions[c.caption_id] ?? null }))
    );
  } catch (err) {
    return Promise.reject(err);
  }
};

export const getAllCaptionsWithScores = () => {
  try {
    const rows = db.getAllSync(
      `SELECT c.caption_id, c.meme_id, c.user_id, c.text, c.created_date,
              u.username, ${SCORE_SQL}
       FROM captions c
       JOIN users u ON c.user_id = u.id
       LEFT JOIN reactions r ON c.caption_id = r.caption_id
       GROUP BY c.caption_id
       ORDER BY score DESC`,
      []
    );
    return Promise.resolve(rows);
  } catch (err) {
    return Promise.reject(err);
  }
};

export const getUserCaptions = (user_id) => {
  try {
    const rows = db.getAllSync(
      `SELECT c.caption_id, c.meme_id, c.text, c.created_date, ${SCORE_SQL}
       FROM captions c
       LEFT JOIN reactions r ON c.caption_id = r.caption_id
       WHERE c.user_id = ?
       GROUP BY c.caption_id
       ORDER BY c.created_date DESC`,
      [user_id]
    );
    return Promise.resolve(rows);
  } catch (err) {
    return Promise.reject(err);
  }
};

export const getUserStats = (user_id) => {
  try {
    const captionRow = db.getFirstSync(
      'SELECT COUNT(*) AS count FROM captions WHERE user_id = ?',
      [user_id]
    );
    const reactRow = db.getFirstSync(
      `SELECT COUNT(*) AS count
       FROM reactions r
       JOIN captions c ON r.caption_id = c.caption_id
       WHERE c.user_id = ?`,
      [user_id]
    );
    return Promise.resolve({
      captionCount: captionRow?.count ?? 0,
      reactionsReceived: reactRow?.count ?? 0,
    });
  } catch (err) {
    return Promise.reject(err);
  }
};

// ─── Reactions ────────────────────────────────────────────────────────────────

export const toggleReaction = (caption_id, user_id, emoji_type) => {
  try {
    const existing = db.getFirstSync(
      'SELECT reaction_id, emoji_type FROM reactions WHERE caption_id = ? AND user_id = ?',
      [caption_id, user_id]
    );
    if (existing) {
      if (existing.emoji_type === emoji_type) {
        db.runSync('DELETE FROM reactions WHERE reaction_id = ?', [existing.reaction_id]);
        return Promise.resolve({ action: 'removed' });
      } else {
        db.runSync(
          'UPDATE reactions SET emoji_type = ? WHERE reaction_id = ?',
          [emoji_type, existing.reaction_id]
        );
        return Promise.resolve({ action: 'changed', emoji_type });
      }
    } else {
      db.runSync(
        'INSERT INTO reactions (caption_id, user_id, emoji_type) VALUES (?, ?, ?)',
        [caption_id, user_id, emoji_type]
      );
      return Promise.resolve({ action: 'added', emoji_type });
    }
  } catch (err) {
    return Promise.reject(err);
  }
};

// ─── Sharing ─────────────────────────────────────────────────────────────────

export const searchUsers = (query, excludeUserId) => {
  try {
    const rows = db.getAllSync(
      `SELECT id, username FROM users
       WHERE LOWER(username) LIKE ? AND id != ?
       ORDER BY username LIMIT 15`,
      [`%${query.toLowerCase()}%`, excludeUserId]
    );
    return Promise.resolve(rows);
  } catch (err) {
    return Promise.reject(err);
  }
};

export const shareCaption = (caption_id, sender_id, receiver_id) => {
  try {
    const result = db.runSync(
      `INSERT OR IGNORE INTO shared_captions (caption_id, sender_id, receiver_id, shared_at)
       VALUES (?, ?, ?, ?)`,
      [caption_id, sender_id, receiver_id, new Date().toISOString()]
    );
    return Promise.resolve({ inserted: result.changes > 0 });
  } catch (err) {
    return Promise.reject(err);
  }
};

export const getSharedWithMe = (receiver_id) => {
  try {
    const rows = db.getAllSync(
      `SELECT
         sc.share_id,
         sc.shared_at,
         sender.username  AS sender_username,
         c.caption_id,
         c.meme_id,
         c.text           AS caption_text,
         owner.username   AS caption_owner_username,
         COALESCE(SUM(CASE WHEN r.emoji_type = 'funny'  THEN 1 ELSE 0 END), 0) AS funny_count,
         COALESCE(SUM(CASE WHEN r.emoji_type = 'savage' THEN 1 ELSE 0 END), 0) AS savage_count,
         COALESCE(SUM(CASE WHEN r.emoji_type = 'cringe' THEN 1 ELSE 0 END), 0) AS cringe_count,
         (COALESCE(SUM(CASE WHEN r.emoji_type = 'funny'  THEN 1 ELSE 0 END), 0) +
          COALESCE(SUM(CASE WHEN r.emoji_type = 'savage' THEN 1 ELSE 0 END), 0) -
          COALESCE(SUM(CASE WHEN r.emoji_type = 'cringe' THEN 1 ELSE 0 END), 0)) AS score
       FROM shared_captions sc
       JOIN users sender ON sc.sender_id   = sender.id
       JOIN captions c   ON sc.caption_id  = c.caption_id
       JOIN users owner  ON c.user_id      = owner.id
       LEFT JOIN reactions r ON c.caption_id = r.caption_id
       WHERE sc.receiver_id = ?
       GROUP BY sc.share_id
       ORDER BY sc.shared_at DESC`,
      [receiver_id]
    );
    return Promise.resolve(rows);
  } catch (err) {
    return Promise.reject(err);
  }
};

export const deleteSharedItem = (share_id, receiver_id) => {
  try {
    const result = db.runSync(
      'DELETE FROM shared_captions WHERE share_id = ? AND receiver_id = ?',
      [share_id, receiver_id]
    );
    return Promise.resolve(result.changes > 0);
  } catch (err) {
    return Promise.reject(err);
  }
};

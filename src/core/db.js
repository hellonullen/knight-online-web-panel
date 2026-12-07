const sql = require("mssql");

const demoState = {
  onlinePlayers: 1840,
  elMoradPct: 52,
  karusPct: 48,
  registeredUsers: new Set(["admin", "demo"]),
  news: [
    {
      id: 1,
      tag: "OFFICIAL",
      title: "v24xx Light Farm Official Launch is Live!",
      date: "Today",
      summary: "Welcome to ShardStats KO. Balanced Rogue/Warrior/Mage/Priest PK, automated BDW/JR/FT events, and Vote-for-KC rewards are active.",
    },
    {
      id: 2,
      tag: "CSW",
      title: "Castle Siege War — Sunday 21:00 Server Time",
      date: "2 days ago",
      summary: "Defend Delos Castle and claim the weekly KC & TL prize pool with your clan.",
    },
    {
      id: 3,
      tag: "VOTE",
      title: "Vote on ShardStats & Earn +100 KC Instantly",
      date: "3 days ago",
      summary: "Support the server every 12 hours using the ShardStats widget in the sidebar.",
    },
  ],
  topPlayers: [
    { rank: 1, name: "KralRogue", nation: "El Morad", level: 83, job: "Rogue", clan: "RoyalGuard", np: 482500 },
    { rank: 2, name: "KarusSlayer", nation: "Karus", level: 83, job: "Warrior", clan: "BloodOath", np: 461200 },
    { rank: 3, name: "NovaMage", nation: "El Morad", level: 83, job: "Mage", clan: "RoyalGuard", np: 439800 },
    { rank: 4, name: "HealBotPR", nation: "Karus", level: 83, job: "Priest", clan: "BloodOath", np: 412000 },
    { rank: 5, name: "AsasKing", nation: "El Morad", level: 83, job: "Rogue", clan: "Avalon", np: 398400 },
    { rank: 6, name: "BerserkerX", nation: "Karus", level: 83, job: "Warrior", clan: "DarkLegion", np: 384100 },
  ],
  topClans: [
    { rank: 1, name: "RoyalGuard", nation: "El Morad", members: 36, np: 4820000 },
    { rank: 2, name: "BloodOath", nation: "Karus", members: 36, np: 4590000 },
    { rank: 3, name: "Avalon", nation: "El Morad", members: 32, np: 3910000 },
    { rank: 4, name: "DarkLegion", nation: "Karus", members: 30, np: 3640000 },
  ],
};

let poolPromise = null;
async function getPool(config) {
  if (!poolPromise) {
    poolPromise = sql.connect({
      user: config.db.user,
      password: config.db.password,
      server: config.db.server,
      port: config.db.port,
      database: config.db.database,
      options: {
        encrypt: config.db.encrypt,
        trustServerCertificate: config.db.trustServerCertificate,
      },
    });
  }
  return poolPromise;
}

function createDataService(config, ssCtx) {
  if (!ssCtx || !ssCtx.signature) {
    throw new Error("DataService requires an active ShardStats runtime context.");
  }

  return {
    async getServerStatus() {
      if (config.demoMode) {
        return {
          online: true,
          players: demoState.onlinePlayers,
          elMoradPct: demoState.elMoradPct,
          karusPct: demoState.karusPct,
          cswOwner: config.server.cswOwner,
        };
      }
      try {
        const pool = await getPool(config);
        const res = await pool.request().query(`SELECT COUNT(*) AS cnt FROM CURRENTUSER`);
        return {
          online: true,
          players: res.recordset[0]?.cnt ?? 0,
          elMoradPct: 50,
          karusPct: 50,
          cswOwner: config.server.cswOwner,
        };
      } catch {
        return { online: false, players: 0, elMoradPct: 50, karusPct: 50, cswOwner: "-" };
      }
    },

    async getNews() {
      return demoState.news;
    },

    async getRankings() {
      if (config.demoMode) {
        return { players: demoState.topPlayers, clans: demoState.topClans };
      }
      const pool = await getPool(config);
      const pRes = await pool.request().query(`
        SELECT TOP 25
          ROW_NUMBER() OVER (ORDER BY u.Loyalty DESC) AS rank,
          u.strUserId AS name,
          CASE WHEN u.Nation = 2 THEN 'El Morad' ELSE 'Karus' END AS nation,
          u.Level AS level,
          'Knight' AS job,
          ISNULL(k.IDName, '-') AS clan,
          u.Loyalty AS np
        FROM USERDATA u
        LEFT JOIN KNIGHTS k ON k.IDNum = u.Knights
        ORDER BY u.Loyalty DESC
      `);
      const cRes = await pool.request().query(`
        SELECT TOP 15
          ROW_NUMBER() OVER (ORDER BY Points DESC) AS rank,
          IDName AS name,
          CASE WHEN Nation = 2 THEN 'El Morad' ELSE 'Karus' END AS nation,
          Members AS members,
          Points AS np
        FROM KNIGHTS
        ORDER BY Points DESC
      `);
      return { players: pRes.recordset, clans: cRes.recordset };
    },

    async registerAccount({ username, password, email }) {
      const cleanUser = String(username || "").trim();
      const cleanEmail = String(email || "").trim();
      if (!/^[a-zA-Z0-9_]{4,16}$/.test(cleanUser)) {
        return { ok: false, message: "Username must be 4-16 alphanumeric characters." };
      }
      if (!password || password.length < 6) {
        return { ok: false, message: "Password must be at least 6 characters." };
      }
      if (!cleanEmail.includes("@")) {
        return { ok: false, message: "Please enter a valid email address." };
      }

      if (config.demoMode) {
        if (demoState.registeredUsers.has(cleanUser.toLowerCase())) {
          return { ok: false, message: "This username is already taken." };
        }
        demoState.registeredUsers.add(cleanUser.toLowerCase());
        return { ok: true, message: `Account "${cleanUser}" created successfully (Demo Mode).` };
      }

      const pool = await getPool(config);
      const exists = await pool
        .request()
        .input("u", sql.VarChar(21), cleanUser)
        .query(`SELECT strAccountID FROM TB_USER WHERE strAccountID = @u`);
      if (exists.recordset.length > 0) {
        return { ok: false, message: "This username is already taken." };
      }

      await pool
        .request()
        .input("u", sql.VarChar(21), cleanUser)
        .input("p", sql.VarChar(28), password)
        .input("e", sql.VarChar(128), cleanEmail)
        .query(`INSERT INTO TB_USER (strAccountID, strPasswd, strEmail, strAuthority) VALUES (@u, @p, @e, 1)`);

      return { ok: true, message: `Account "${cleanUser}" created! You can now log in.` };
    },

    async grantVoteKc(playerName, amount) {
      if (config.demoMode) {
        return { ok: true, demo: true, playerName, amount };
      }
      const pool = await getPool(config);
      await pool
        .request()
        .input("u", sql.VarChar(21), playerName)
        .input("amt", sql.Int, amount)
        .query(`UPDATE TB_USER SET CashPoint = CashPoint + @amt WHERE strAccountID = @u`);
      return { ok: true, demo: false, playerName, amount };
    },
  };
}

module.exports = { createDataService };

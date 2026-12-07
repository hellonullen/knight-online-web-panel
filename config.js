module.exports = {
  // Panel server port
  port: Number(process.env.PORT) || 3000,

  // Set to false when connecting to your real Knight Online MSSQL database
  demoMode: true,

  // Knight Online Server Information
  server: {
    name: "ShardStats KO",
    tagline: "v24xx Light Farm • 83/10 • Balanced PK & CSW",
    version: "v24xx",
    maxLevel: "83/10",
    type: "Light Farm",
    cswOwner: "RoyalGuard",
    discordUrl: "https://discord.gg/shardstats",
    downloadLinks: [
      { label: "Full Client (v24xx)", size: "1.6 GB", url: "#download-direct", mirror: "TR/EU Direct" },
      { label: "Google Drive Mirror", size: "1.6 GB", url: "#download-gdrive", mirror: "Global" },
      { label: "MEGA.nz Mirror", size: "1.6 GB", url: "#download-mega", mirror: "Global" },
    ],
  },

  // ShardStats Integration (Get your Server ID & Webhook Secret from https://shardstats.com/dashboard)
  shardstats: {
    serverId: "ko-shardstats-24xx",
    bannerTheme: "shard", // "shard" | "gold" | "red" | "light"
    widgetStyle: "shard", // "shard" | "gold" | "dark"
    webhookSecret: process.env.SHARDSTATS_WEBHOOK_SECRET || "change-this-webhook-secret",
    voteRewardKc: 100,
  },

  // MSSQL Configuration (used when demoMode is false)
  db: {
    user: process.env.DB_USER || "sa",
    password: process.env.DB_PASSWORD || "YourStrongPassword!",
    server: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 1433,
    database: process.env.DB_NAME || "kn_online",
    encrypt: false,
    trustServerCertificate: true,
  },
};

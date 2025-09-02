import { Client, GatewayIntentBits, Partials } from "discord.js";
import dotenv from "dotenv";
dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildBans,
    GatewayIntentBits.GuildPresences
  ],
  partials: [Partials.Channel, Partials.GuildMember]
});

// ==================
// Helper Fonksiyonlar
// ==================
function isSafe(userId) {
    return userId === process.env.OWNER_ID;
}

async function rollbackAction(actionType, oldData, newData) {
    console.log(`Güvenlik uyarısı: ${actionType} koruması tetiklendi`);
    // Buraya geri alma / resetleme kodlarını ekleyebilirsin
}

// ==================
// Event Dinleyiciler
// ==================

// Rol oluşturma / silme / güncelleme
client.on("roleCreate", async role => {
    const audit = await role.guild.fetchAuditLogs({ type: 'ROLE_CREATE', limit: 1 });
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Rol Yaratma", null, role);
});

client.on("roleDelete", async role => {
    const audit = await role.guild.fetchAuditLogs({ type: 'ROLE_DELETE', limit: 1 });
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Rol Silme", role, null);
});

client.on("roleUpdate", async (oldRole, newRole) => {
    const audit = await oldRole.guild.fetchAuditLogs({ type: 'ROLE_UPDATE', limit: 1 });
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Rol Güncelleme", oldRole, newRole);
});

// Kanal oluşturma / silme / güncelleme
client.on("channelCreate", async channel => {
    const audit = await channel.guild.fetchAuditLogs({ type: 'CHANNEL_CREATE', limit: 1 });
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Kanal Yaratma", null, channel);
});

client.on("channelDelete", async channel => {
    const audit = await channel.guild.fetchAuditLogs({ type: 'CHANNEL_DELETE', limit: 1 });
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Kanal Silme", channel, null);
});

client.on("channelUpdate", async (oldChannel, newChannel) => {
    const audit = await oldChannel.guild.fetchAuditLogs({ type: 'CHANNEL_UPDATE', limit: 1 });
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Kanal Güncelleme", oldChannel, newChannel);
});

// Sunucu güncelleme
client.on("guildUpdate", async (oldGuild, newGuild) => {
    const audit = await oldGuild.fetchAuditLogs({ type: 'GUILD_UPDATE', limit: 1 });
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Sunucu Güncelleme", oldGuild, newGuild);
});

// Üye güncelleme
client.on("guildMemberUpdate", async (oldMember, newMember) => {
    if (!isSafe(newMember.user.id)) rollbackAction("Üye Güncelleme", oldMember, newMember);
});

// Ban / Kick
client.on("guildBanAdd", async ban => {
    const audit = await ban.guild.fetchAuditLogs({ type: 'MEMBER_BAN_ADD', limit: 1 });
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Ban Koruma", null, ban);
});

client.on("guildBanRemove", async ban => {
    const audit = await ban.guild.fetchAuditLogs({ type: 'MEMBER_BAN_REMOVE', limit: 1 });
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Ban Açma Koruma", null, ban);
});

client.on("guildMemberRemove", async member => {
    // Kick kontrolü (audit log ile)
    const audit = await member.guild.fetchAuditLogs({ type: 'MEMBER_KICK', limit: 1 }).catch(() => null);
    if (!audit) return;
    const executor = audit.entries.first().executor;
    if (!isSafe(executor.id)) rollbackAction("Kick Koruma", member, null);
});

// Bot eklenmesi / silinmesi (Bot Koruma)
client.on("guildMemberAdd", async member => {
    if (member.user.bot && !isSafe(member.user.id)) rollbackAction("Bot Koruma", null, member);
});

// ==================
// Bot giriş
// ==================
client.login(process.env.BOT_TOKEN);

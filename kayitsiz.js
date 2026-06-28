const Database = require("../../database/db");
const { embed, yetkiKontrol } = require("../../utils/utils");
const roller = require("../../config/roller");

module.exports = {
  isim: "kayitsiz",
  aliases: ["unregister", "k"],
  aciklama: "Üyeyi kayıtsız yapar.",
  kullanim: ".kayitsiz @uye",

  async execute(message, args, client) {
    if (!yetkiKontrol(message.member, roller.teyitciRolleri)) {
      return message.reply("Bu komutu kullanma yetkin yok.");
    }

    const uye = message.mentions.members.first();
    if (!uye) return message.reply("Lütfen bir üye etiketle.");

    const kayitsizRoller = roller.kayitsizRolleri.filter(Boolean);
    try {
      await uye.roles.set(kayitsizRoller);
      await uye.setNickname(null).catch(() => {});
    } catch {
      return message.reply("Rol ayarlarken hata oluştu.");
    }

    await Database.kayitsizYap(uye.id);

    const e = embed(message.guild)
      .setDescription(`${uye} kayıtsız yapıldı.`);
    message.reply({ embeds: [e] });
  },
};

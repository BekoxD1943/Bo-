const Database = require("../../database/db");
const { embed, sayilariFormatla, yetkiKontrol } = require("../../utils/utils");
const roller = require("../../config/roller");
const terfisystem = require("../../config/terfisystem");

module.exports = {
  isim: "terfi",
  aliases: ["puan", "xp"],
  aciklama: "Terfi puanını ve seviyesini gösterir.",
  kullanim: ".terfi [@uye]",

  async execute(message, args, client) {
    const uye = message.mentions.members.first() || message.member;
    const puan = await Database.puanGetir(uye.id);
    const seviye = await Database.seviyeGetir(uye.id);

    const maxSeviye = Object.keys(terfisystem.seviyePuan).length;
    const siradakiPuan = seviye < maxSeviye ? terfisystem.seviyePuan[String(seviye + 1)] : null;
    const gereken = siradakiPuan ? siradakiPuan - puan : 0;

    const e = embed(message.guild)
      .setAuthor({ name: uye.displayName, iconURL: uye.displayAvatarURL({ dynamic: true }) })
      .addFields(
        { name: "⭐ Puan", value: sayilariFormatla(puan), inline: true },
        { name: "🎖️ Seviye", value: String(seviye), inline: true },
        { name: "⬆️ Sonraki Seviye", value: siradakiPuan ? `${sayilariFormatla(gereken)} puan gerekiyor` : "Maksimum seviye!", inline: true },
      );

    message.reply({ embeds: [e] });
  },
};

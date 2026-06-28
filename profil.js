const Database = require("../../database/db");
const { embed, tarihsel, sayilariFormatla } = require("../../utils/utils");
const coinsystem = require("../../config/coinsystem");

module.exports = {
  isim: "profil",
  aliases: ["p", "profile", "istatistik"],
  aciklama: "Kullanıcı profilini gösterir.",
  kullanim: ".profil [@uye]",

  async execute(message, args, client) {
    const uye = message.mentions.members.first() || message.member;
    const veri = await Database.profilGetir(uye.id);
    const cezalar = await Database.kullaniciCezalari(uye.id);
    const aktifCeza = cezalar.filter((c) => c.aktif).length;

    const e = embed(message.guild)
      .setAuthor({ name: uye.displayName, iconURL: uye.displayAvatarURL({ dynamic: true }) })
      .setThumbnail(uye.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: "👤 Cinsiyet", value: veri.cinsiyet || "Kayıtsız", inline: true },
        { name: "💰 " + coinsystem.coinIsmi, value: sayilariFormatla(veri.coin || 0), inline: true },
        { name: "⭐ Puan", value: sayilariFormatla(veri.puan || 0), inline: true },
        { name: "⚠️ Ceza Puanı", value: String(veri.cezaPuan || 0), inline: true },
        { name: "🔨 Aktif Ceza", value: String(aktifCeza), inline: true },
        { name: "📅 Sunucuya Katılım", value: tarihsel(uye.joinedAt), inline: true },
        { name: "📅 Hesap Oluşturma", value: tarihsel(uye.user.createdAt), inline: true },
      );

    message.reply({ embeds: [e] });
  },
};

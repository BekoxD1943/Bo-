const Database = require("../../database/db");
const { embed, tarihsel, sureHesapla, yetkiKontrol } = require("../../utils/utils");
const roller = require("../../config/roller");

module.exports = {
  isim: "cezabilgi",
  aliases: ["cb", "ceza"],
  aciklama: "Ceza bilgisini gösterir.",
  kullanim: ".cezabilgi #cezaNo VEYA .cezabilgi @uye",

  async execute(message, args, client) {
    if (!yetkiKontrol(message.member, roller.yonetimRolleri)) {
      return message.reply("Bu komutu kullanma yetkin yok.");
    }

    // Üye ile arama
    const uye = message.mentions.members.first();
    if (uye) {
      const cezalar = await Database.kullaniciCezalari(uye.id);
      if (!cezalar.length) return message.reply("Bu üyenin ceza kaydı yok.");

      const aktif = cezalar.filter((c) => c.aktif);
      const gecmis = cezalar.filter((c) => !c.aktif);

      const e = embed(message.guild)
        .setAuthor({ name: uye.displayName, iconURL: uye.displayAvatarURL({ dynamic: true }) })
        .addFields(
          { name: "✅ Aktif Ceza", value: String(aktif.length), inline: true },
          { name: "📋 Geçmiş Ceza", value: String(gecmis.length), inline: true },
          { name: "📊 Toplam", value: String(cezalar.length), inline: true },
        );

      const sonCeza = cezalar[cezalar.length - 1];
      if (sonCeza) {
        e.addFields({ name: `Son Ceza #${sonCeza.no}`, value: `**Tip:** ${sonCeza.tip}\n**Sebep:** ${sonCeza.sebep}\n**Tarih:** ${tarihsel(sonCeza.zaman)}` });
      }

      return message.reply({ embeds: [e] });
    }

    // Numara ile arama
    const cezaNo = args[0]?.replace("#", "");
    if (!cezaNo || isNaN(cezaNo)) return message.reply("Ceza numarası veya üye etiketi gir.");

    const ceza = await Database.cezaGetir(parseInt(cezaNo));
    if (!ceza) return message.reply("Bu numarada ceza bulunamadı.");

    const cezaliUye = await message.guild.members.fetch(ceza.cezalanan).catch(() => null);
    const yetkiliUye = await message.guild.members.fetch(ceza.yetkili).catch(() => null);

    const e = embed(message.guild)
      .setTitle(`Ceza #${ceza.no}`)
      .addFields(
        { name: "👤 Cezalanan", value: cezaliUye ? `${cezaliUye}` : `<@${ceza.cezalanan}>`, inline: true },
        { name: "🔨 Yetkili", value: yetkiliUye ? `${yetkiliUye}` : `<@${ceza.yetkili}>`, inline: true },
        { name: "📌 Tip", value: ceza.tip, inline: true },
        { name: "📝 Sebep", value: ceza.sebep, inline: false },
        { name: "⏰ Süre", value: ceza.sure || "Süresiz", inline: true },
        { name: "✅ Aktif", value: ceza.aktif ? "Evet" : "Hayır", inline: true },
        { name: "📅 Tarih", value: tarihsel(ceza.zaman), inline: true },
      );

    if (!ceza.aktif && ceza.kaldiran) {
      e.addFields({ name: "🔓 Kaldıran", value: `<@${ceza.kaldiran}>`, inline: true });
    }

    message.reply({ embeds: [e] });
  },
};

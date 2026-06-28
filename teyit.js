const Database = require("../../database/db");
const { embed, yetkiKontrol, kayitLog } = require("../../utils/utils");
const config = require("../../config/config");
const roller = require("../../config/roller");

module.exports = {
  isim: "teyit",
  aliases: ["t", "verify"],
  aciklama: "Üyeyi teyit eder (cinsiyet verisi varsa otomatik kayıt).",
  kullanim: ".teyit @uye",

  async execute(message, args, client) {
    if (!yetkiKontrol(message.member, roller.teyitciRolleri)) {
      return message.reply("Bu komutu kullanma yetkin yok.");
    }

    const uye = message.mentions.members.first();
    if (!uye) return message.reply("Lütfen bir üye etiketle.");

    const cinsiyet = await Database.cinsiyetGetir(uye.id);
    if (!cinsiyet) {
      return message.reply("Bu üyenin cinsiyet verisi bulunamadı. `.isim` komutuyla kayıt et.");
    }

    const rolListesi = cinsiyet === "erkek" ? roller.erkekRolleri : roller.kadinRolleri;
    const verilecekRoller = rolListesi.filter(Boolean);

    try {
      await uye.roles.set(verilecekRoller);
      const sonIsim = await Database.sonIsimCek(uye.id);
      if (sonIsim) {
        await uye.setNickname(`${config.tag} ${sonIsim.isim} | ${sonIsim.yas}`).catch(() => {});
      }
    } catch {
      return message.reply("Rol ayarlarken hata oluştu.");
    }

    await Database.teyitEkle(message.author.id, cinsiyet);
    await kayitLog(message.guild, message.member, uye, cinsiyet);

    const e = embed(message.guild)
      .setDescription(`${uye} başarıyla teyit edildi. (**${cinsiyet}**)`);
    message.reply({ embeds: [e] });
  },
};

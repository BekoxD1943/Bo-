const { EmbedBuilder } = require("discord.js");
const Database = require("../../database/db");
const { embed, yetkiKontrol, tagKontrol, yasakTagKontrol, kayitLog } = require("../../utils/utils");
const config = require("../../config/config");
const roller = require("../../config/roller");

module.exports = {
  isim: "isim",
  aliases: ["kayit", "register", "isimkayit"],
  aciklama: "Üyeyi kayıt eder.",
  kullanim: ".isim @uye isim yaş cinsiyet",

  async execute(message, args, client) {
    if (!yetkiKontrol(message.member, roller.teyitciRolleri)) {
      return message.reply("Bu komutu kullanma yetkin yok.");
    }

    const uye = message.mentions.members.first();
    if (!uye) return message.reply("Lütfen bir üye etiketle.");

    const isim = args[1];
    const yas = args[2];
    const cinsiyet = args[3]?.toLowerCase();

    if (!isim || !yas || !cinsiyet) {
      return message.reply(`Kullanım: \`.isim @uye isim yaş erkek/kadın\``);
    }

    if (!["erkek", "kadın", "kadin"].includes(cinsiyet)) {
      return message.reply("Cinsiyet **erkek** veya **kadın** olmalı.");
    }

    const yasNum = parseInt(yas);
    if (isNaN(yasNum) || yasNum < parseInt(config.minYas)) {
      return message.reply(`Minimum yaş ${config.minYas} olmalı.`);
    }

    const cinsiyetDuz = cinsiyet === "kadin" ? "kadın" : cinsiyet;

    // Taglı alım kontrolü
    if (config.tagliAlim) {
      if (!tagKontrol(uye)) {
        return message.reply(`Taglı alım modu açık. Üyenin adında **${config.tag}** tagı olmalı.`);
      }
      if (yasakTagKontrol(uye)) {
        return message.reply("Bu üye yasaklı tag içeriyor, kayıt edilemez.");
      }
      const cezalar = await Database.kullaniciCezalari(uye.id);
      const aktifJail = cezalar.find((c) => c.aktif && (c.tur === "jail" || c.tur === "tempjail"));
      if (aktifJail) {
        return message.reply("Üye cezalı olduğu için taglı alım modunda kayıt edilemez.");
      }
    }

    // Rol ver
    const rolListesi = cinsiyetDuz === "erkek" ? roller.erkekRolleri : roller.kadinRolleri;
    const vipKontrol = uye.roles.cache.has(roller.vipRolu);
    const verilecekRoller = vipKontrol
      ? [...rolListesi.filter(Boolean), roller.vipRolu].filter(Boolean)
      : rolListesi.filter(Boolean);

    try {
      await uye.roles.set(verilecekRoller);
      await uye.setNickname(`${config.tag} ${isim} | ${yasNum}`).catch(() => {});
    } catch {
      return message.reply("Rolleri ayarlarken hata oluştu. Bot rolü yeterince yüksek değil olabilir.");
    }

    // Veritabanına kaydet
    await Database.isimEkle(uye.id, isim, yas, message.author.id, "Kayıt");
    await Database.cinsiyetBelirle(uye.id, cinsiyetDuz);
    await Database.teyitEkle(message.author.id, cinsiyetDuz);

    // Log gönder
    await kayitLog(message.guild, message.member, uye, cinsiyetDuz);

    const e = embed(message.guild)
      .setDescription(`${uye} başarıyla **${cinsiyetDuz}** olarak kayıt edildi.\n**İsim:** ${isim}\n**Yaş:** ${yasNum}`)
      .setThumbnail(uye.displayAvatarURL({ dynamic: true }));

    message.reply({ embeds: [e] });
  },
};

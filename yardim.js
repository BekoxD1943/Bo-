const { embed } = require("../../utils/utils");

module.exports = {
  isim: "yardim",
  aliases: ["help", "yardım", "komutlar"],
  aciklama: "Tüm komutları listeler.",
  kullanim: ".yardim",

  async execute(message, args, client) {
    const kategoriler = {
      "📝 Kayıt": [],
      "🔨 Moderasyon": [],
      "💰 Coin": [],
      "📊 Bilgi": [],
      "⚙️ Yönetim": [],
    };

    client.komutlar.forEach((komut) => {
      const kat = komut.kategori || "📊 Bilgi";
      if (kategoriler[kat]) kategoriler[kat].push(`\`${client.prefix}${komut.isim}\``);
    });

    const e = embed(message.guild)
      .setTitle("📋 Komut Listesi");

    for (const [kat, komutlar] of Object.entries(kategoriler)) {
      if (komutlar.length) {
        e.addFields({ name: kat, value: komutlar.join(", ") || "—", inline: false });
      }
    }

    message.reply({ embeds: [e] });
  },
};

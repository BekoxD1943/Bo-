const { embed } = require("../../utils/utils");

module.exports = {
  isim: "avatar",
  aliases: ["av", "pp"],
  aciklama: "Kullanıcının avatarını gösterir.",
  kullanim: ".avatar [@uye]",

  async execute(message, args, client) {
    const uye = message.mentions.members.first() || message.member;
    const url = uye.displayAvatarURL({ dynamic: true, size: 2048 });

    const e = embed(message.guild)
      .setAuthor({ name: uye.displayName })
      .setImage(url)
      .setDescription(`[Avatar Linki](${url})`);

    message.reply({ embeds: [e] });
  },
};

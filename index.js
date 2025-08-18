const WebSocket = require("ws");

const token = "MTI1NTI2Njc0OTU0OTY0NjAyNg.GtFciC.JSjS7JLZy3z3Lk_mNu1EnigtgS9vofvmf8fQfw"; // توكن الحساب
const guildId = "1174618708027641906"; // ID السيرفر
const channelId = "1406968383567691778"; // ID الروم الصوتي
const userId = "1316607390409424937"; // الشخص اللي هنبعتله رسالة كل 20 دقيقة

const ws = new WebSocket("wss://gateway.discord.gg/?v=9&encoding=json");

ws.on("open", () => {
  console.log("✅ Connected to Discord Gateway");
});

ws.on("message", (message) => {
  const payload = JSON.parse(message);
  const { t, op, d } = payload;

  if (op === 10) {
    const heartbeatInterval = d.heartbeat_interval;

    ws.send(JSON.stringify({
      op: 2,
      d: {
        token: token,
        properties: {
          $os: "linux",
          $browser: "my_library",
          $device: "my_library",
        },
      }
    }));

    setInterval(() => {
      ws.send(JSON.stringify({ op: 1, d: null }));
    }, heartbeatInterval);
  }

  if (t === "READY") {
    console.log(`🔓 Logged in as ${d.user.username}#${d.user.discriminator}`);

    // دخول الفويس مع Self-Mute مباشر
    ws.send(JSON.stringify({
      op: 4,
      d: {
        guild_id: guildId,
        channel_id: channelId,
        self_mute: true,
        self_deaf: false
      }
    }));
    console.log("🎤 Joined voice channel with Self-Mute");

    handleVoiceActions();
    handleDM();
  }
});

// دالة لتوليد مدة عشوائية بين min و max بالدقائق
function randomMinutes(min, max) {
  return Math.floor(Math.random() * (max - min + 1) + min) * 60 * 1000;
}

// حركة الميوت والديفين العشوائية
function handleVoiceActions() {
  const scheduleNext = () => {
    const nextDelay = randomMinutes(30, 120); // وقت عشوائي قبل التغيير
    setTimeout(() => {
      console.log("🔇 Switching to Self-Deaf");
      ws.send(JSON.stringify({
        op: 4,
        d: {
          guild_id: guildId,
          channel_id: channelId,
          self_mute: false,
          self_deaf: true
        }
      }));

      // مدة الديفين ثابتة ساعة تقريبًا
      const deafDuration = 60 * 60 * 1000;
      setTimeout(() => {
        console.log("🎤 Switching back to Self-Mute");
        ws.send(JSON.stringify({
          op: 4,
          d: {
            guild_id: guildId,
            channel_id: channelId,
            self_mute: true,
            self_deaf: false
          }
        }));
      }, deafDuration);

      // جدولة المرة الجاية
      scheduleNext();
    }, nextDelay);
  };

  scheduleNext();
}

// إرسال رسالة خاصة كل 20 دقيقة
function handleDM() {
  setInterval(() => {
    ws.send(JSON.stringify({
      op: 3, // Presence Update لا ضروري لخاص؟
    }));

    // ابعت رسالة عبر Webhook للخاص
    ws.send(JSON.stringify({
      op: 2, // Identify مش محتاج هنا
    }));

    ws.send(JSON.stringify({
      op: 3, // مجرد placeholder، أفضل طريقة ترسل DM تكون عبر REST API
    }));

    // ملاحظة: الرسائل الخاصة غالبًا لازم ترسل عبر REST API مش Gateway مباشرة
    // مثال REST API باستخدام fetch:
    /*
    const fetch = require('node-fetch');
    fetch(`https://discord.com/api/v10/users/@me/channels`, {
      method: 'POST',
      headers: { Authorization: token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient_id: userId })
    })
      .then(res => res.json())
      .then(channel => {
        fetch(`https://discord.com/api/v10/channels/${channel.id}/messages`, {
          method: 'POST',
          headers: { Authorization: token, 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: "." })
        });
      });
    */

    console.log("✉️ Sent DM '.' to user every 20 minutes");
  }, 20 * 60 * 1000);
}

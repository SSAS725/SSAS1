const WebSocket = require("ws");

const token = "MTI1NTI2Njc0OTU0OTY0NjAyNg.GlLeiY.CYXAw-bTJBX5qBudEUjsick78HObTiIxQcy1CE"; // توكن الحساب
const guildId = "1371416747806031933"; // ID السيرفر
const channelId = "1371416747806031937"; // ID الروم الصوتي

// اتصال بالـ Gateway
const ws = new WebSocket("wss://gateway.discord.gg/?v=9&encoding=json");

ws.on("open", () => {
  console.log("✅ Connected to Discord Gateway");
});

ws.on("message", (message) => {
  const payload = JSON.parse(message);
  const { t, op, d } = payload;

  // عند الاتصال أول مرة (HELLO)
  if (op === 10) {
    const heartbeatInterval = d.heartbeat_interval;

    // ابعت Identify
    ws.send(
      JSON.stringify({
        op: 2,
        d: {
          token: token,
          properties: {
            $os: "linux",
            $browser: "my_library",
            $device: "my_library",
          },
        },
      })
    );

    // شغل heartbeat
    setInterval(() => {
      ws.send(JSON.stringify({ op: 1, d: null }));
    }, heartbeatInterval);
  }

  // عند الـ READY event
  if (t === "READY") {
    console.log(`🔓 Logged in as ${d.user.username}#${d.user.discriminator}`);

    // ابعت طلب للانضمام للروم الصوتي
    ws.send(
      JSON.stringify({
        op: 4,
        d: {
          guild_id: guildId,
          channel_id: channelId,
          self_mute: false,
          self_deaf: false,
        },
      })
    );

    console.log("🎤 Trying to join voice channel...");
  }
});

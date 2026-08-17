// Sends the Zoom link automatically to a parent right after they register.
// Requires a RESEND_API_KEY environment variable set in Netlify (Site settings > Environment variables).
// Sign up free at https://resend.com to get a key.

const ZOOM_LINK = "https://us05web.zoom.us/j/87033505807?pwd=Twyqb6ieUKwh62BMJO9ARdX8S9Ao5X.1";
const ZOOM_PASSCODE = "1QY4za";

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const params = new URLSearchParams(event.body);
    const name = (params.get("name") || "").trim();
    const email = (params.get("email") || "").trim();
    const child = (params.get("child") || "").trim();

    console.log("send-confirmation called for:", email, "| RESEND_API_KEY present:", !!process.env.RESEND_API_KEY);

    if (!email) {
      console.log("Rejected: missing email");
      return { statusCode: 400, body: JSON.stringify({ error: "Missing email" }) };
    }

    const html = `
      <div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#241C12;">
        <p>Hi ${name || "there"},</p>
        <p>You're registered for <strong>AMA — Ask Me Anything</strong>${child ? " (" + child + ")" : ""}, on <strong>Tuesday 25 August, 8:00–8:45</strong>.</p>
        <p>
          <strong>Join on Zoom:</strong><br>
          <a href="${ZOOM_LINK}">${ZOOM_LINK}</a>
          ${ZOOM_PASSCODE && ZOOM_PASSCODE !== "PASTE_PASSCODE_HERE_OR_LEAVE_BLANK" ? "<br><strong>Passcode:</strong> " + ZOOM_PASSCODE : ""}
        </p>
        <p>Come with your questions ready — it's only 45 minutes, so we'll get straight into it.</p>
        <p>See you there!<br>Everything's Education</p>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Everything's Education <onboarding@resend.dev>",
        to: [email],
        subject: "Your Zoom link — AMA: Ask Me Anything (Tue 25 Aug)",
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Resend API error, status", res.status, ":", errText);
      return { statusCode: 502, body: JSON.stringify({ error: errText }) };
    }

    console.log("Email sent successfully to", email);
    return { statusCode: 200, body: JSON.stringify({ success: true }) };
  } catch (err) {
    console.error("send-confirmation crashed:", err.message);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};

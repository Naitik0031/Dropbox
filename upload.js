import fetch from "node-fetch";  // Netlify supports this in functions

export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const DROPBOX_ACCESS_TOKEN = process.env.DROPBOX_ACCESS_TOKEN; // Hidden API Key

  // Parse multipart/form-data
  const { parse } = require("parse-multipart");
  const bodyBuffer = Buffer.from(event.body, "base64");
  const boundary = event.headers["content-type"].split("boundary=")[1];
  const parts = parse(bodyBuffer, boundary);

  const file = parts[0]; // first uploaded file

  try {
    const dropboxRes = await fetch("https://content.dropboxapi.com/2/files/upload", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${DROPBOX_ACCESS_TOKEN}`,
        "Content-Type": "application/octet-stream",
        "Dropbox-API-Arg": JSON.stringify({
          path: "/" + file.filename,
          mode: "add",
          autorename: true,
          mute: false
        })
      },
      body: file.data
    });

    const fileData = await dropboxRes.json();

    // Create a shared link
    const linkRes = await fetch("https://api.dropboxapi.com/2/sharing/create_shared_link_with_settings", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${DROPBOX_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ path: fileData.path_lower })
    });

    const linkData = await linkRes.json();

    return {
      statusCode: 200,
      body: JSON.stringify({ link: linkData.url.replace("?dl=0", "?dl=1") })
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
}
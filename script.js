const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const status = document.getElementById("status");

uploadBtn.addEventListener("click", async () => {
  const file = fileInput.files[0];
  if (!file) {
    status.textContent = "Please select a file!";
    return;
  }

  status.textContent = "Uploading...";
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("/.netlify/functions/upload", {
      method: "POST",
      body: formData
    });
    const data = await res.json();
    if (data.link) {
      status.innerHTML = `File uploaded! <a href="${data.link}" target="_blank">View File</a>`;
    } else {
      status.textContent = "Upload failed!";
    }
  } catch (err) {
    status.textContent = "Error: " + err.message;
  }
});
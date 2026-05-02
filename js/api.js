const BASE_URL = "http://localhost:8000/api";

async function apiRequest(endpoint, method, data) {
  try {
    const res = await fetch(BASE_URL + endpoint, {
      method: method,
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + localStorage.getItem("token")
      },
      body: data ? JSON.stringify(data) : null
    });

    if (!res.ok) {
      throw new Error("API Error");
    }

    return await res.json();

  } catch (err) {
    console.error("API Error:", err);
    return { error: err.message };
  }
}
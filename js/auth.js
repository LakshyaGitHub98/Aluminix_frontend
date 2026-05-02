async function loginUser(e) {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const data = await apiRequest("/auth/login", "POST", { email, password });

  if (data.token) {
    localStorage.setItem("token", data.token);
    window.location.href = "dashboard.html";
  } else {
    alert(data.error || "Login failed");
  }
}

async function signupUser(e) {
  e.preventDefault();

  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const data = await apiRequest("/auth/signup", "POST", {
    name,
    email,
    password
  });

  if (!data.error) {
    window.location.href = "login.html";
  } else {
    alert(data.error || "Signup failed");
  }
}
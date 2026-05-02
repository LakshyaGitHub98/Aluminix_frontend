async function predictCareer(e) {
  e.preventDefault();

  const branch = document.getElementById("branch").value;
  const skills = document.getElementById("skills").value.replace(/,/g, " ");

  const data = await apiRequest("/predict", "POST", {
    branch,
    skills
  });

  localStorage.setItem("result", JSON.stringify(data));
  window.location.href = "result.html";
}
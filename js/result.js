window.onload = function () {
  const data = JSON.parse(localStorage.getItem("result"));

  const el = document.getElementById("result");

  if (data && data.career) {
    el.innerText = data.career;
  } else {
    el.innerText = "No prediction available";
  }
};
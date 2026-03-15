
const loginBtn  = document.getElementById("Loginbtn");
const signinBtn = document.getElementById("Signinbtn");

if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    window.location.href = "login.html";
  });
}

if (signinBtn) {
  signinBtn.addEventListener("click", () => {
    alert("Page d'inscription en cours de développement !");
  });
}

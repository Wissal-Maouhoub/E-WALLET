
import finduserbymail from "../models/database.js";

const mailInput     = document.getElementById("mail");
const passwordInput = document.getElementById("password");
const submitBtn     = document.getElementById("submitbtn");
const resultEl      = document.getElementById("result");
const displayBtn    = document.getElementById("display");

// Afficher / masquer mot de passe
displayBtn.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  displayBtn.textContent = isPassword ? "🙈" : "👁";
});

// Validation des champs
function validateFields(mail, password) {
  if (!mail || !password)
    return "Veuillez remplir tous les champs.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail))
    return "Adresse e-mail invalide.";
  if (password.length < 4)
    return "Le mot de passe doit contenir au moins 4 caractères.";
  return null;
}

// Connexion
submitBtn.addEventListener("click", () => {
  const mail     = mailInput.value.trim();
  const password = passwordInput.value.trim();

  const errorMsg = validateFields(mail, password);
  if (errorMsg) {
    resultEl.style.color = "red";
    resultEl.textContent = errorMsg;
    return;
  }

  const user = finduserbymail(mail, password);

  if (user) {
    resultEl.style.color = "green";
    resultEl.textContent = ` Bienvenue, ${user.name} !`;
    sessionStorage.setItem("currentUser", JSON.stringify(user));
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1000);
  } else {
    resultEl.style.color = "red";
    resultEl.textContent = "❌ Email ou mot de passe incorrect.";
  }
});

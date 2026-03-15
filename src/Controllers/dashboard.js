
// 1. UTILISATEUR CONNECTÉ

const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
if (!currentUser) window.location.href = "login.html";

const wallet       = currentUser.wallet;
const cards        = wallet.cards;
const transactions = wallet.transactions;


// 2. VUE D'ENSEMBLE

document.getElementById("greetingName").textContent = currentUser.name;
document.getElementById("currentDate").textContent =
  new Date().toLocaleDateString("fr-FR", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

function updateSummary() {

  let totalBalance = 0;
  cards.forEach(function(card) {              
    totalBalance += parseFloat(card.balance);
  });
  document.getElementById("availableBalance").textContent =
    totalBalance.toFixed(2) + " MAD";

  const totalRevenus = transactions
    .filter(function(t) {                     
      return t.type === "credit";
    })
    .reduce(function(total, t) {             
      return total + t.amount;
    }, 0);
  document.getElementById("monthlyIncome").textContent =
    "+" + totalRevenus.toFixed(2) + " MAD";

  const totalDepenses = transactions
    .filter(function(t) {                      
      return t.type === "debit";
    })
    .reduce(function(total, t) {              
      return total + t.amount;
    }, 0);
  document.getElementById("monthlyExpenses").textContent =
    "-" + totalDepenses.toFixed(2) + " MAD";

  document.getElementById("activeCards").textContent = cards.length;
}

updateSummary();

// 3. AFFICHAGE DES TRANSACTIONS

function renderTransactions() {
  const recentList = document.getElementById("recentTransactionsList");
  const allList    = document.getElementById("allTransactionsList");

  if (recentList) recentList.innerHTML = "";
  if (allList)    allList.innerHTML    = "";

  if (transactions.length === 0) {
    const msg = "<p style='color:#999;text-align:center;padding:2rem;'>Aucune transaction.</p>";
    if (recentList) recentList.innerHTML = msg;
    if (allList)    allList.innerHTML    = msg;
    return;
  }

  transactions.forEach(function(t) {           

    const isCredit = t.type === "credit";
    const div = document.createElement("div");
    div.classList.add("transaction-item");
    div.innerHTML =
      '<div class="transaction-icon ' + (isCredit ? "green" : "red") + '">' +
        '<i class="fas fa-arrow-' + (isCredit ? "down" : "up") + '"></i>' +
      '</div>' +
      '<div class="transaction-details">' +
        '<span class="transaction-name">' +
          (isCredit ? "De : " + t.from : "Vers : " + t.to) +
        '</span>' +
        '<span class="transaction-date">' + t.date + '</span>' +
      '</div>' +
      '<span class="transaction-amount ' + t.type + '">' +
        (isCredit ? "+" : "-") + t.amount + " MAD" +
      '</span>';

    if (recentList) recentList.appendChild(div.cloneNode(true)); 
    if (allList)    allList.appendChild(div);                    
  });
}

renderTransactions();


// 4. AFFICHAGE DES CARTES

function renderCards() {
  const grid = document.getElementById("cardsGrid");
  if (!grid) return;
  grid.innerHTML = "";

  if (cards.length === 0) {
    grid.innerHTML = "<p style='color:#999;'>Aucune carte enregistrée.</p>";
    return;
  }

  cards.forEach(function(card, i) {         

    const div = document.createElement("div");
    div.classList.add("card-item");
    div.innerHTML =
      '<div class="card-preview ' + card.type + '">' +
        '<div class="card-chip"></div>' +
        '<div class="card-type">' + card.type.toUpperCase() + '</div>' +
        '<div class="card-number">**** **** **** ' + card.numcards.slice(-4) + '</div>' +
        '<div class="card-holder">' + currentUser.name.toUpperCase() + '</div>' +
        '<div class="card-expiry">Exp : ' + card.expiry + '</div>' +
      '</div>' +
      '<div style="margin:0.5rem 0;color:#555;">' +
        'Solde : <strong>' + parseFloat(card.balance).toFixed(2) + ' MAD</strong>' +
      '</div>' +
      '<div class="card-actions">' +
        '<button class="card-action" title="Geler" onclick="freezeCard(' + i + ')">' +
          '<i class="fas fa-snowflake"></i>' +
        '</button>' +
        '<button class="card-action" title="Supprimer" onclick="deleteCard(' + i + ')">' +
          '<i class="fas fa-trash"></i>' +
        '</button>' +
      '</div>';

    grid.appendChild(div);                 
  });
}

renderCards();

window.freezeCard = function(i) {
  alert("Carte **** " + cards[i].numcards.slice(-4) + " gelée.");
};

window.deleteCard = function(i) {
  if (confirm("Supprimer la carte **** " + cards[i].numcards.slice(-4) + " ?")) {
    cards.splice(i, 1);
    renderCards();
    updateSummary();
  }
};

// 5. NAVIGATION SIDEBAR

const sidebarLinks = document.querySelectorAll(".sidebar-nav a");
const sections     = document.querySelectorAll(".dashboard-section");
const sidebarItems = document.querySelectorAll(".sidebar-nav li");

function goToSection(id) {
  sections.forEach(function(s) { s.classList.remove("active"); });   
  sidebarItems.forEach(function(li) { li.classList.remove("active"); }); 

  const sec = document.getElementById(id);
  if (sec) sec.classList.add("active");

  sidebarLinks.forEach(function(l) {            
    if (l.getAttribute("href") === "#" + id) {
      l.parentElement.classList.add("active");  
    }
  });
}

sidebarLinks.forEach(function(link) {          
  link.addEventListener("click", function(e) { 
    const href = link.getAttribute("href");
    if (!href || href === "#") return;
    e.preventDefault();
    const id = href.replace("#", "");
    goToSection(id);
    if (id === "transfers") populateTransferForm();
  });
});

const quickTransferBtn = document.getElementById("quickTransfer");
if (quickTransferBtn) {
  quickTransferBtn.addEventListener("click", function() {
    goToSection("transfers");
    populateTransferForm();
  });
}

// 6. FORMULAIRE DE TRANSFERT

const transferForm      = document.getElementById("transferForm");
const beneficiarySelect = document.getElementById("beneficiary");
const sourceCardSelect  = document.getElementById("sourceCard");
const amountInput       = document.getElementById("amount");
const instantCheck      = document.getElementById("instantTransfer");
const summaryBox        = document.getElementById("transferSummaryBox");

function populateTransferForm() {

  sourceCardSelect.innerHTML =
    '<option value="" disabled selected>Sélectionner une carte</option>';

  cards.forEach(function(card) {             
    const opt = document.createElement("option");
    opt.value = card.numcards;
    opt.textContent =
      card.type.toUpperCase() + " **** " + card.numcards.slice(-4) +
      " — " + parseFloat(card.balance).toFixed(2) + " MAD";
    sourceCardSelect.appendChild(opt);        
  });

  
  beneficiarySelect.innerHTML =
    '<option value="" disabled selected>Choisir un bénéficiaire</option>';

  const expediteurs = transactions
    .filter(function(t) { return t.type === "credit"; }) 
    .map(function(t)    { return t.from; });             

  const destinataires = transactions
    .filter(function(t) { return t.type === "debit"; })  
    .map(function(t)    { return t.to; });              

  const tousLesNoms = [...new Set([...expediteurs, ...destinataires])]
    .filter(function(name) { return name; });           

  tousLesNoms.forEach(function(name) {                  
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    beneficiarySelect.appendChild(opt);
  });
}

// Récapitulatif en temps réel
function updateSummaryBox() {
  const amount = parseFloat(amountInput.value) || 0;
  const fee    = instantCheck.checked ? 13.4 : 0;
  summaryBox.style.display = amount > 0 ? "block" : "none";
  document.getElementById("sumAmount").textContent = amount.toFixed(2) + " MAD";
  document.getElementById("sumFee").textContent    = fee.toFixed(2) + " MAD";
  document.getElementById("sumTotal").textContent  = (amount + fee).toFixed(2) + " MAD";
}

if (amountInput)  amountInput.addEventListener("input",  function() { updateSummaryBox(); });
if (instantCheck) instantCheck.addEventListener("change", function() { updateSummaryBox(); });

// Gestion des erreurs
function clearErrors() {
  document.querySelectorAll(".error-msg").forEach(function(el) { el.remove(); });
  document.querySelectorAll(".field-error").forEach(function(el) {
    el.classList.remove("field-error");
  });
}

function showError(field, msg) {
  field.classList.add("field-error");
  const span = document.createElement("span");
  span.className = "error-msg";
  span.style.cssText = "color:red;font-size:0.82rem;margin-top:4px;display:block;";
  span.textContent = msg;
  field.closest(".form-group").appendChild(span);
}

if (transferForm) {
  transferForm.addEventListener("submit", function(e) { 

    e.preventDefault();
    clearErrors();

    const beneficiary  = beneficiarySelect.value;
    const cardNum      = sourceCardSelect.value;
    const amount       = parseFloat(amountInput.value);
    const fee          = instantCheck.checked ? 13.4 : 0;
    const total        = amount + fee;

    
    const selectedCard = cards.find(function(c) {      // callback 2 imbriqué
      return c.numcards === cardNum;
    });

    let valid = true;

    // Vérification bénéficiaire
    if (!beneficiary) {
      showError(beneficiarySelect, "⚠ Veuillez choisir un bénéficiaire.");
      valid = false;
    }

    //  Vérification carte source
    if (!cardNum) {
      showError(sourceCardSelect, "⚠ Veuillez sélectionner une carte.");
      valid = false;
    }

    //  Vérification montant
    if (!amount || isNaN(amount) || amount <= 0) {
      showError(amountInput, "⚠ Entrez un montant valide (supérieur à 0).");
      valid = false;
    }

    // Vérification solde suffisant
    if (selectedCard && amount > 0 && total > parseFloat(selectedCard.balance)) {
      showError(
        amountInput,
        "⚠ Solde insuffisant. Disponible : " +
        parseFloat(selectedCard.balance).toFixed(2) + " MAD" +
        (fee > 0 ? " (frais inclus : " + fee + " MAD)" : "") + "."
      );
      valid = false;
    }

    if (!valid) return;

    //  Effectuer le transfert
    selectedCard.balance = (parseFloat(selectedCard.balance) - total).toFixed(2);

    transactions.unshift({
      id:     String(transactions.length + 1),
      type:   "debit",
      amount: total,
      date:   new Date().toLocaleDateString("fr-FR").replace(/\//g, "-"),
      from:   selectedCard.numcards,
      to:     beneficiary,
    });

    sessionStorage.setItem("currentUser", JSON.stringify(currentUser));

    updateSummary();
    renderTransactions();
    renderCards();

    alert(
      " Transfert de " + amount.toFixed(2) + " MAD" +
      (fee > 0 ? " + " + fee + " MAD de frais" : "") +
      " vers " + beneficiary + " effectué !"
    );

    transferForm.reset();
    summaryBox.style.display = "none";
    populateTransferForm();

  }); 
}

// Styles champs erreur
const styleErreur = document.createElement("style");
styleErreur.textContent =
  ".field-error { border: 2px solid red !important; background: #fff5f5 !important; }";
document.head.appendChild(styleErreur);

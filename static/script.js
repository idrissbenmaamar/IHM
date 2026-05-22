let selectedFile = null;
let currentRole = null;

const loginScreen = document.getElementById('login-screen');
const mainApplication = document.getElementById('main-application');
const btnLogin = document.getElementById('btn-login');
const btnLogout = document.getElementById('btn-logout'); // Nouveau bouton
const loginError = document.getElementById('login-error');

const dropZone = document.getElementById('drop-zone');
const fileLabel = document.getElementById('file-label');
const btnChiffrer = document.getElementById('btn-chiffrer');
const btnDechiffrer = document.getElementById('btn-dechiffrer');
const userFeedback = document.getElementById('user-feedback');
const auditConsole = document.querySelector('.audit-console');

// 1. Connexion
btnLogin.addEventListener('click', () => {
    const userIn = document.getElementById('username').value;
    const passIn = document.getElementById('password').value;

    fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: userIn, password: passIn })
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "success") {
            currentRole = data.role;
            
            loginScreen.classList.add('hidden');
            mainApplication.classList.remove('hidden');
            btnLogout.classList.remove('hidden'); // On montre le bouton déconnexion
            
            const titleElement = document.querySelector('.crypto-box h2');
            
            if (currentRole === "Root") {
                titleElement.innerText = "PANNEAU DE CHIFFREMENT — VUE MASTER [ADMIN]";
                auditConsole.classList.remove('hidden');
                updateLogsTable(data.logs);
            } else if (currentRole === "RH") {
                titleElement.innerText = "PANNEAU DE CHIFFREMENT — ACCÈS SERVICE [RH]";
                auditConsole.classList.add('hidden');
                userFeedback.innerText = "Espace RH opérationnel.";
            } else {
                titleElement.innerText = "PANNEAU DE CHIFFREMENT — ESPACE COLLABORATEUR";
                auditConsole.classList.add('hidden');
                userFeedback.innerText = "Session standard initialisée.";
            }
        } else {
            loginError.innerText = data.message;
        }
    });
});

// 2. NOUVEAU : Action de Déconnexion
btnLogout.addEventListener('click', () => {
    currentRole = null;
    selectedFile = null;
    
    document.getElementById('username').value = "";
    document.getElementById('password').value = "";
    loginError.innerText = "";
    
    btnChiffrer.disabled = true;
    btnDechiffrer.disabled = true;
    fileLabel.innerHTML = "Cliquez ici pour charger le fichier de flux";
    userFeedback.innerText = "Prêt pour traitement";

    mainApplication.classList.add('hidden');
    btnLogout.classList.add('hidden');
    loginScreen.classList.remove('hidden');
});

// 3. Sélection de fichier
dropZone.addEventListener('click', () => {
    selectedFile = currentRole === "RH" ? "registre_personnel_rh.xlsx" : "flux_drone_alpha.dat";
    fileLabel.innerHTML = `<strong>Fichier chargé en mémoire :</strong> ${selectedFile}`;
    btnChiffrer.disabled = false;
    btnDechiffrer.disabled = false;
    userFeedback.innerText = "Fichier prêt pour calcul d'empreinte.";
});

// 4. Traitement des boutons
btnChiffrer.addEventListener('click', () => runCrypto('chiffrer'));
btnDechiffrer.addEventListener('click', () => runCrypto('dechiffrer'));

function runCrypto(actionType) {
    if (!selectedFile) return;

    fetch('/api/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: actionType, filename: selectedFile, role: currentRole })
    })
    .then(res => res.json())
    .then(data => {
        userFeedback.innerText = data.message;
        if (currentRole === "Root") {
            updateLogsTable(data.logs);
        }
    });
}

function updateLogsTable(logs) {
    const tbody = document.getElementById('logs-body');
    if (!tbody) return;
    tbody.innerHTML = ""; 

    logs.slice().reverse().forEach(log => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>[${log.time}]</td>
            <td class="log-${log.type}">${log.type}</td>
            <td>>> ${log.message}</td>
        `;
        tbody.appendChild(row);
    });
}

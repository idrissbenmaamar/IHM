from flask import Flask, render_template, jsonify, request
import datetime

app = Flask(__name__)

logs_database = []

def add_log(log_type, message):
    current_time = datetime.datetime.now().strftime("%H:%M:%S")
    logs_database.append({"time": current_time, "type": log_type, "message": message})

add_log("SUCCESS", "Canal sécurisé Auto-Type (KeePassXC) initialisé.")

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username', '').lower().strip()
    password = data.get('password', '')
    
    # 1. Profil Administrateur Général (Root)
    if username == "admin" and password == "cyberwall":
        add_log("SUCCESS", "Connexion réussie : Administrateur Général (Privilèges Root).")
        return jsonify({"status": "success", "role": "Root", "logs": logs_database})
        
    # 2. Profil Ressources Humaines (RH)
    elif username == "rh" and password == "rh2026":
        add_log("SUCCESS", "Connexion réussie : Responsable RH (Cloisonnement de service activé).")
        return jsonify({"status": "success", "role": "RH", "logs": logs_database})
        
    # 3. Profil Utilisateur Standard
    elif username == "user" and password == "user123":
        add_log("SUCCESS", "Connexion réussie : Opérateur Standard (Mode restreint).")
        return jsonify({"status": "success", "role": "Utilisateur", "logs": logs_database})
        
    else:
        add_log("WARNING", f"Échec d'authentification sur le compte générique : '{username}'.")
        return jsonify({"status": "error", "message": "Identifiants invalides.", "logs": logs_database})

@app.route('/api/action', methods=['POST'])
def process_file():
    data = request.get_json()
    action = data.get('action') 
    filename = data.get('filename')
    user_role = data.get('role', 'Utilisateur')

    if action == 'chiffrer':
        msg = f"[{user_role}] Fichier '{filename}' chiffré via l'algorithme standard."
        add_log("SUCCESS", msg)
    elif action == 'dechiffrer':
        msg = f"[{user_role}] Restauration de l'élément '{filename}' validée."
        add_log("SUCCESS", msg)
    else:
        return jsonify({"status": "error", "message": "Action inconnue."})
        
    return jsonify({"status": "success", "message": msg, "logs": logs_database})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
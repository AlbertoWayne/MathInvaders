function register() {
  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");

  if (!username || !email || !password) {
    message.textContent = "Por favor, completa todos los campos.";
    return;
  }

  auth.createUserWithEmailAndPassword(email, password)
    .then(userCredential => {
      const user = userCredential.user;
      return db.collection("users").doc(user.uid).set({
        username: username,
        email: email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    })
    .then(() => {
      message.textContent = "Registro exitoso. ¡Bienvenido!";
      // window.location.href = "index.html";
    })
    .catch(error => {
      message.textContent = "Error: " + error.message;
    });
}

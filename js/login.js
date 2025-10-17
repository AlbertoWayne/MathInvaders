function login(){
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  
  if(!email || !password){
    alert("Por favor llena todos los campos.");
    return;
  }

  auth.signInWithEmailAndPassword(email, password)
    .then(() => {
      window.location.href = "./mathInvaders.html";
    })
    .catch(error => {
      alert("Error al iniciar sesión: " + error.message);
    });
}

window.login = login;

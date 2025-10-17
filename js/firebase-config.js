
const firebaseConfig = {
  apiKey: "AIzaSyDozbeP51B7sNn8Tz22eizdg8tLyLgoauM",
  authDomain: "mathinvaders-a6ba6.firebaseapp.com",
  projectId: "mathinvaders-a6ba6",
  storageBucket: "mathinvaders-a6ba6.firebasestorage.app",
  messagingSenderId: "680672840084",
  appId: "1:680672840084:web:95d5bfba0bb3b35eeba781"
};

firebase.initializeApp(firebaseConfig);

// Exportar variables globales
const auth = firebase.auth();
const db = firebase.firestore();


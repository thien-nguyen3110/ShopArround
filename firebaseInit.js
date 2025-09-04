// firebaseInit.js  (BROWSER, using compat SDKs loaded by <script> tags)
// No imports here!

const firebaseConfig = {
  apiKey:            "AIzaSyDudod-e1YE-G7qGEJ46ZwM4g-XNMXrfw",
  authDomain:        "challenge-6c3ee.firebaseapp.com",
  projectId:         "challenge-6c3ee",
  storageBucket:     "challenge-6c3ee.appspot.com",
  messagingSenderId: "96117555548",
  appId:             "1:96117555548:web:696f7c0a26bf11a4830199",
  measurementId:     "G-E6PD1RNP2E"
};

if (!window.firebase?.apps?.length) {
  firebase.initializeApp(firebaseConfig);
}

window.firebaseApp        = firebase.app();
window.firebaseFirestore  = firebase.firestore(); // compat Firestore
window.firebaseStorage    = firebase.storage();   // compat Storage

console.log("[Firebase] initialized:", firebase.apps.length ? "YES" : "NO");

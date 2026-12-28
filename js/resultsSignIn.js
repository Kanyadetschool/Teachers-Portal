// Signs the same person in to the results project (kanyadet-school-admin) right after the portal login.
// Never blocks login: failures are logged and give up after 5 seconds.
// Uses SDK 10.12.2 so its default app is separate from the login's 10.4.0 one and index.html can reuse the session.
import { FIREBASE_CONFIG } from './config.js';

const V = 'https://www.gstatic.com/firebasejs/10.12.2/';

export function linkResults({ idToken, email, password }) {
  const run = async () => {
    const [{ initializeApp, getApps }, a] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js')]);
    const auth = a.getAuth(getApps()[0] || initializeApp(FIREBASE_CONFIG));
    await auth.authStateReady();
    await a.signOut(auth); // never keep the previous user's results session on a shared computer
    if (idToken) await a.signInWithCredential(auth, a.GoogleAuthProvider.credential(idToken));
    else if (email && password) await a.signInWithEmailAndPassword(auth, email, password);
  };
  return Promise.race([run(), new Promise(done => setTimeout(done, 5000))])
    .catch(err => console.warn('Results sign-in skipped:', err.code || err.message));
}

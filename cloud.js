// Login and sync. These Firebase values only identify the project; the database rules protect the data.
{
firebase.initializeApp({apiKey:"AIzaSyCortXh7NPmGKBsrSJFjSh1Gym6EgHlDXs",authDomain:"ascent-183dd.firebaseapp.com",projectId:"ascent-183dd",storageBucket:"ascent-183dd.firebasestorage.app",messagingSenderId:"1034470906338",appId:"1:1034470906338:web:c0b0083bbf2a61b4ce41bb"});
const auth=firebase.auth(),fs=firebase.firestore(),$=s=>document.querySelector(s);
const kept=fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
let go,user=null;const signedIn=new Promise(r=>go=r);
const say=t=>$('#lmsg').textContent=t;
const WHY={'auth/network-request-failed':'No connection. Check your internet and try again.','auth/too-many-requests':'Too many tries. Wait a few minutes, then try again.','auth/invalid-email':'That email address is not complete.','auth/operation-not-allowed':'Email and password sign-in is not turned on in Firebase yet.'};
auth.onAuthStateChanged(u=>{$('#login').hidden=!!u;document.body.classList.toggle('locked',!u);if(u&&!user){user=u;go(u)}});
$('#login form').onsubmit=async e=>{e.preventDefault();const b=$('#lgo');b.disabled=true;say('Signing in…');
 try{await auth.signInWithEmailAndPassword($('#lmail').value.trim(),$('#lpass').value);$('#lpass').value='';say('')}catch(x){say(WHY[x.code]||'That email or password is not right.')}b.disabled=false};
$('#lreset').onclick=async()=>{const m=$('#lmail').value.trim();if(!m)return say('Type your email first.');try{await auth.sendPasswordResetEmail(m);say('If that email has an account, a reset link is on its way.')}catch(x){say(WHY[x.code]||'The reset email could not be sent.')}};
window.cloud={
 failed(){},
 email:()=>user?.email||'',
 async signOut(){const sent=await Promise.race([fs.waitForPendingWrites().then(()=>1),new Promise(r=>setTimeout(r,8000))]);if(!sent)return false;await auth.signOut();try{localStorage.clear();await fs.terminate();await fs.clearPersistence()}catch{}location.reload()},
 async db(){const u=await signedIn;await kept;const base='users/'+u.uid+'/',flag='synced-'+u.uid;return{
  // Offline, Firestore queues the write on the device and sends it later, so this does not wait for the server.
  doc:p=>({set(v){const w=fs.doc(base+p).set(v);w.catch(e=>cloud.failed(e));return Promise.race([w,new Promise(r=>setTimeout(r,400))])}}),
  collection:p=>({onSnapshot(next,err){let t,live=false;
   const give=(s,cached)=>next({docs:s.docs,metadata:{fromCache:cached}});
   return fs.collection(base+p).onSnapshot({includeMetadataChanges:true},s=>{
    if(!s.metadata.fromCache){clearTimeout(t);live=true;try{localStorage.setItem(flag,1)}catch{}return give(s,false)}
    if(live)return give(s,false);
    // The device's copy is used only if it was synced before, and only once the server has not answered.
    let ok=false;try{ok=!!localStorage.getItem(flag)}catch{}
    clearTimeout(t);if(ok&&s.docs.length)t=setTimeout(()=>{live=true;give(s,false)},navigator.onLine?4000:0)},err)}})}}
};
}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

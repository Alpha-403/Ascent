// Login and sync. These Firebase values only identify the project; the database rules protect the data.
{
const CONFIG={apiKey:"AIzaSyCortXh7NPmGKBsrSJFjSh1Gym6EgHlDXs",authDomain:"ascent-183dd.firebaseapp.com",projectId:"ascent-183dd",storageBucket:"ascent-183dd.firebasestorage.app",messagingSenderId:"1034470906338",appId:"1:1034470906338:web:c0b0083bbf2a61b4ce41bb"};
// The reCAPTCHA Enterprise site key (public). If it is empty, AI lessons are switched off.
const SITE_KEY='6LekRlIuAAAAADKUG2l4KP5XD-nBVpj2xSTRZbos';
// YouTube Data API key, locked to this website in Google Cloud. If it is empty, lessons link to a YouTube search instead.
const YT_KEY='';
firebase.initializeApp(CONFIG);
const auth=firebase.auth(),fs=firebase.firestore(),$=s=>document.querySelector(s);
const kept=fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
let go,user=null;const signedIn=new Promise(r=>go=r);
const say=t=>$('#lmsg').textContent=t;
const WHY={'auth/network-request-failed':'No connection. Check your internet and try again.','auth/too-many-requests':'Too many tries. Wait a few minutes, then try again.','auth/invalid-email':'That email address is not complete.','auth/operation-not-allowed':'Email and password accounts are not turned on in Firebase.','auth/admin-restricted-operation':'New accounts are turned off for this app.','auth/email-already-in-use':'That email already has an account. Sign in instead.','auth/weak-password':'Use a longer password, at least 6 characters.','auth/password-does-not-meet-requirements':'Use a stronger password: longer, with letters and numbers.'};
auth.onAuthStateChanged(u=>{$('#login').hidden=!!u;document.body.classList.toggle('locked',!u);if(u&&!user){user=u;go(u)}});
let joining=false;
$('#lmode').onclick=()=>{joining=!joining;$('#lsub').textContent=joining?'Create your account. Other users can’t see your plan.':'Sign in to see your study plan.';$('#lgo').textContent=joining?'Create account':'Sign in';$('#lmode').textContent=joining?'I already have an account':'Create an account';$('#lagain').hidden=$('#lpass2').hidden=!joining;$('#lpass2').required=$('#ladult').required=joining;$('#lage').hidden=!joining;$('#lreset').hidden=joining;$('#lpass').autocomplete=joining?'new-password':'current-password';say('')};
$('#login form').onsubmit=async e=>{e.preventDefault();const b=$('#lgo'),m=$('#lmail').value.trim(),p=$('#lpass').value;if(joining&&p!==$('#lpass2').value)return say('The two passwords are not the same.');b.disabled=true;say(joining?'Creating your account…':'Signing in…');
 try{await(joining?auth.createUserWithEmailAndPassword(m,p):auth.signInWithEmailAndPassword(m,p));$('#lpass').value=$('#lpass2').value='';say('')}catch(x){say(WHY[x.code]||(joining?'The account could not be created. Try again.':'That email or password is not right.'))}b.disabled=false};
$('#lreset').onclick=async()=>{const m=$('#lmail').value.trim();if(!m)return say('Type your email first.');try{await auth.sendPasswordResetEmail(m);say('If that email has an account, a reset link is on its way.')}catch(x){say(WHY[x.code]||'The reset email could not be sent.')}};
window.cloud={
 failed(){},
 ai:!!SITE_KEY,
 async write(o){return(await import('./ai.js')).write({...o,config:CONFIG,siteKey:SITE_KEY})},
 yt:!!YT_KEY,
 async videos(q){const u='https://www.googleapis.com/youtube/v3/search?'+new URLSearchParams({part:'snippet',type:'video',maxResults:4,safeSearch:'strict',videoEmbeddable:'true',q,key:YT_KEY,fields:'items(id/videoId,snippet(title,channelTitle))'});
  const r=await fetch(u),j=await r.json();if(!r.ok){console.warn('YouTube',r.status,j.error?.message);throw Error(j.error?.errors?.[0]?.reason||String(r.status))}
  const plain=t=>new DOMParser().parseFromString(t||'','text/html').documentElement.textContent;
  return(j.items||[]).filter(x=>/^[\w-]{11}$/.test(x.id?.videoId)).map(x=>({id:x.id.videoId,t:plain(x.snippet.title).slice(0,120),c:plain(x.snippet.channelTitle).slice(0,60)}))},
 email:()=>user?.email||'',
 // Tells the app's owner which topic someone typed, so lessons can be written for it. No email is included.
 ask(topic){if(user)fs.collection('requests').add({topic,uid:user.uid,at:firebase.firestore.FieldValue.serverTimestamp()}).catch(()=>{})},
 async signOut(){const sent=await Promise.race([fs.waitForPendingWrites().then(()=>1),new Promise(r=>setTimeout(r,8000))]);if(!sent)return false;await auth.signOut();try{localStorage.clear();await fs.terminate();await fs.clearPersistence()}catch{}location.reload()},
 async db(){const u=await signedIn;await kept;const base='users/'+u.uid+'/',flag='synced-'+u.uid;return{
  // Offline, Firestore queues the write on the device and sends it later, so this does not wait for the server.
  doc:p=>({set(v){const w=fs.doc(base+p).set(v);w.catch(e=>cloud.failed(e));return Promise.race([w,new Promise(r=>setTimeout(r,400))])}}),
  remove:p=>fs.doc(base+p).delete().catch(()=>{}),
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

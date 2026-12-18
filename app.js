const $=s=>document.querySelector(s);const app=$('#app');const modal=$('#modal');const modalContent=$('#modalContent');const toast=$('#toast');let toastTimer;$('#year').textContent=new Date().getFullYear();
// Browser receives only the Supabase publishable key. Privileged keys stay in Edge Function secrets.
const SUPABASE_URL='https://ahxgpqfmfeojvrkdnrtp.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_DoAVoatozMlbQoqJRq7waQ_-CHSh1gc';

// One consistent, lightweight loading system for every Supabase-backed page and action.
// It observes requests without changing their URL, method, headers, body or response.
(function installJufraGlobalLoading(){
  if(window.__jufraGlobalLoadingInstalled)return;
  window.__jufraGlobalLoadingInstalled=true;
  const loader=document.createElement('div');
  loader.id='jufraGlobalLoader';
  loader.className='jufra-global-loader';
  loader.setAttribute('role','status');
  loader.setAttribute('aria-live','polite');
  loader.setAttribute('aria-hidden','true');
  loader.innerHTML='<span class="jufra-loader-mark" aria-hidden="true">✣</span><span class="jufra-loader-spinner" aria-hidden="true"></span><span class="jufra-loader-copy"><b>JUFRA MANYAMA</b><small data-jufra-loader-message>Connecting securely…</small></span>';
  document.body.appendChild(loader);
  let active=0,showTimer=null,hideTimer=null;
  const message=loader.querySelector('[data-jufra-loader-message]');
  function requestLabel(input,init){
    const url=String(typeof input==='string'?input:(input?.url||''));
    const method=String(init?.method||input?.method||'GET').toUpperCase();
    if(url.includes('/auth/v1/'))return method==='GET'?'Checking your session…':'Verifying your account…';
    if(url.includes('/storage/v1/'))return method==='GET'?'Loading photos and media…':'Uploading your media…';
    if(url.includes('/functions/v1/'))return 'Processing your request securely…';
    if(url.includes('/rest/v1/'))return ['GET','HEAD'].includes(method)?'Loading live records…':method==='DELETE'?'Removing the selected record…':'Saving your changes…';
    return 'Connecting to JUFRA services…';
  }
  const nativeFetch=window.fetch.bind(window);
  window.fetch=async function(input,init){
    const label=requestLabel(input,init);active++;
    if(hideTimer){clearTimeout(hideTimer);hideTimer=null;}
    if(message)message.textContent=label;
    if(!loader.classList.contains('is-visible')&&!showTimer){
      showTimer=setTimeout(()=>{showTimer=null;if(active>0){loader.classList.add('is-visible');loader.setAttribute('aria-hidden','false');}},160);
    }
    try{return await nativeFetch(input,init);}
    finally{
      active=Math.max(0,active-1);
      if(active===0){
        if(showTimer){clearTimeout(showTimer);showTimer=null;}
        hideTimer=setTimeout(()=>{if(active===0){loader.classList.remove('is-visible');loader.setAttribute('aria-hidden','true');}},220);
      }
    }
  };
})();

const supabaseClient=window.supabase?.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const edgeUrl=SUPABASE_URL+'/functions/v1/';
let authenticatedPortalRole=null;let currentPortalDisplayName="JUFRA member";

// Public website navigation: show one independent page at a time instead of a long scrolling homepage.
function showPublicPage(pageId, updateHash=true){
  const pages=[...document.querySelectorAll('#main .page-view')];
  if(!pages.length) return;
  const target=pages.find(p=>p.id===pageId) || pages[0];
  pages.forEach(p=>p.classList.toggle('page-active',p===target));
  const footer=document.querySelector('#main .page-footer');
  if(footer) footer.classList.add('page-footer-active');
  if(updateHash && location.hash !== '#'+target.id) history.replaceState(null,'','#'+target.id);
  document.querySelectorAll('.menu-pop a').forEach(a=>a.classList.toggle('current',a.getAttribute('href')==='#'+target.id));
  document.querySelectorAll('.menu-pop').forEach(m=>m.classList.remove('open'));
  window.scrollTo({top:0,behavior:'instant'});
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link) return;
  const id=link.getAttribute('href').slice(1);
  if(id==='home' && currentPortalUser && authenticatedPortalRole){
    e.preventDefault();
    const shell=document.getElementById('portalApp');
    if(shell) shell.hidden=false;
    const overview=shell?.querySelector('[data-portal-page="Overview"]');
    if(overview){
      shell.querySelectorAll('[data-portal-page]').forEach(b=>b.classList.toggle('active',b===overview));
      loadPortalPage(authenticatedPortalRole,'Overview');
    }
    shell?.scrollIntoView({behavior:'smooth',block:'start'});
    document.querySelectorAll('.menu-pop').forEach(m=>m.classList.remove('open'));
    return;
  }
  if(document.getElementById(id)?.classList.contains('page-view')){
    e.preventDefault(); showPublicPage(id);
  }
});
window.addEventListener('hashchange',()=>{
  // Hash changes while the authenticated portal is open belong to portal/chat routing.
  // The popstate handler restores the previous portal page. Do not reveal the public
  // homepage underneath the portal when a phone's Back button leaves a chat hash.
  const portal=document.getElementById('portalApp');
  if(currentPortalUser && authenticatedPortalRole && portal && !portal.hidden)return;
  if(location.hash.startsWith('#chat/'))return;
  showPublicPage(location.hash.slice(1)||'home',false);
});
showPublicPage(location.hash.slice(1)||'home',false);

$('#menuToggle').addEventListener('click',()=>{const open=$('#menuPop').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open));});
// Theme-aware colors: first visit follows the device; manual choice is remembered.
const themeRoot=document.documentElement;
const savedTheme=localStorage.getItem('jufra-theme');
const systemDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
if(savedTheme==='dark'||savedTheme==='light')themeRoot.dataset.theme=savedTheme;
else themeRoot.dataset.theme=systemDark?'dark':'light';
const updateThemeButton=()=>{const dark=themeRoot.dataset.theme==='dark';$('#themeToggle').textContent=dark?'☀':'◐';$('#themeToggle').setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');};
updateThemeButton();
$('#themeToggle').addEventListener('click',()=>{const dark=themeRoot.dataset.theme!=='dark';themeRoot.dataset.theme=dark?'dark':'light';localStorage.setItem('jufra-theme',dark?'dark':'light');updateThemeButton();notify(dark?'Dark mode enabled':'Light mode enabled');});
if(!savedTheme&&window.matchMedia){const systemTheme=window.matchMedia('(prefers-color-scheme: dark)');const syncSystemTheme=e=>{if(!localStorage.getItem('jufra-theme')){themeRoot.dataset.theme=e.matches?'dark':'light';updateThemeButton();}};if(systemTheme.addEventListener)systemTheme.addEventListener('change',syncSystemTheme);else if(systemTheme.addListener)systemTheme.addListener(syncSystemTheme);}
// Search across public pages and learning areas. Selecting a result opens its page.
const searchItems=[['Home','home','Homepage and community updates'],['About JUFRA','about','Junior Franciscans, prayer, simplicity and service'],['St. Francis of Assisi','francis','Our Franciscan inspiration'],['Activities','activities','Prayer, formation, service and fraternity'],['Prayer & Worship','activity-prayer','Prayer gatherings and worship'],['Formation','activity-formation','Bible study and Franciscan learning'],['Community Service','activity-service','Outreach and care for creation'],['Fraternity','activity-fraternity','Friendship and community life'],['Member Portal','portal-info','Member and leader portal'],['Gallery','gallery','Community photographs and artwork'],['Contact','contact','Contact parish JUFRA leadership'],['Learning Materials','portal-info','Formation notes and resources'],['AI Quizzes','portal-info','Formation quiz access']];
$('#searchToggle').addEventListener('click',()=>{const panel=$('#searchPanel');panel.hidden=!panel.hidden;if(!panel.hidden){$('#siteSearch').focus();$('#menuPop').classList.remove('open');}});
$('#siteSearch').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();const hits=searchItems.filter(x=>(x[0]+' '+x[2]).toLowerCase().includes(q));$('#searchResults').innerHTML=q?hits.map(x=>`<a href="#${x[1]}"><b>${x[0]}</b><small>${x[2]}</small></a>`).join('')||'<p class="muted">No matching pages found.</p>':'<p class="muted">Search pages, activities and formation topics.</p>';});
$('#searchResults').addEventListener('click',e=>{if(e.target.closest('a'))$('#searchPanel').hidden=true;});
document.addEventListener('click',e=>{if(!e.target.closest('.top-actions')&&!e.target.closest('.menu-pop'))$('#menuPop').classList.remove('open')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;if(a==='login')showLogin();if(a==='register')showRegistration();if(a==='close')closeModal()});
function notify(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),3000)}
let jufraAudioContext=null;
function unlockJufraNotificationSound(){try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;jufraAudioContext=jufraAudioContext||new Ctx();if(jufraAudioContext.state==='suspended')jufraAudioContext.resume();}catch(e){}}
document.addEventListener('pointerdown',unlockJufraNotificationSound,{once:true,passive:true});
document.addEventListener('keydown',unlockJufraNotificationSound,{once:true});
function playJufraNotificationSound(){try{if(!jufraAudioContext||jufraAudioContext.state!=='running')return;const now=jufraAudioContext.currentTime;[0,0.16].forEach((offset,i)=>{const osc=jufraAudioContext.createOscillator(),gain=jufraAudioContext.createGain();osc.type='sine';osc.frequency.value=i?880:660;gain.gain.setValueAtTime(0.0001,now+offset);gain.gain.exponentialRampToValueAtTime(0.12,now+offset+0.025);gain.gain.exponentialRampToValueAtTime(0.0001,now+offset+0.13);osc.connect(gain);gain.connect(jufraAudioContext.destination);osc.start(now+offset);osc.stop(now+offset+0.14);});}catch(e){}}
function openModal(html){modalContent.innerHTML=html;modal.hidden=false}function closeModal(){modal.classList.remove('jufra-login-backdrop','jufra-status-page-backdrop');const loginBox=modal.querySelector('.modal');if(loginBox)loginBox.classList.remove('jufra-login-modal');if(window.__jufraStatusTimer){clearTimeout(window.__jufraStatusTimer);window.__jufraStatusTimer=null;}if(window.__jufraStatusRealtimeDetail){supabaseClient?.removeChannel(window.__jufraStatusRealtimeDetail);window.__jufraStatusRealtimeDetail=null;}modal.hidden=true}modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});
function showMemberActivation(){
  openModal(`<div class="section-kicker">JUFRA ACCOUNT SETUP</div><h2>Activate your account</h2><p>Enter your JUFRA membership number and the one-time code supplied by email or your Minister. Then create your own password.</p><form id="memberActivationForm"><div class="field"><label for="activationMembershipNumber">Membership number</label><input id="activationMembershipNumber" required maxlength="40" autocomplete="off" placeholder="JFA-SM-0003"></div><div class="field"><label for="activationCode">8-digit activation code</label><input id="activationCode" required inputmode="numeric" pattern="[0-9]{8}" maxlength="8" autocomplete="one-time-code" placeholder="00000000"></div><div class="field"><label for="activationNewPassword">Create password</label><input id="activationNewPassword" type="password" required minlength="12" maxlength="128" autocomplete="new-password" placeholder="At least 12 characters"></div><div class="field"><label for="activationConfirmPassword">Confirm password</label><input id="activationConfirmPassword" type="password" required minlength="12" maxlength="128" autocomplete="new-password" placeholder="Enter the same password again"></div><button class="btn btn-dark" id="completeMemberActivation" type="submit">Activate my account</button></form><p class="muted">Your code expires after 24 hours and can only be used once. Never share it publicly.</p><button class="text-button" id="activationBackToLogin" type="button">← Back to sign in</button>`);
  $('#activationBackToLogin').onclick=showLogin;
  $('#memberActivationForm').addEventListener('submit',async e=>{
    e.preventDefault();const button=$('#completeMemberActivation');
    const membership_number=$('#activationMembershipNumber').value.trim();
    const activation_code=$('#activationCode').value.trim();
    const new_password=$('#activationNewPassword').value;
    if(new_password!==$('#activationConfirmPassword').value){notify('The passwords do not match.');return;}
    if(new_password.length<12){notify('Choose a password with at least 12 characters.');return;}
    button.disabled=true;button.textContent='Activating account…';
    try{
      const response=await fetch(edgeUrl+'complete-member-activation',{method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify({membership_number,activation_code,new_password})});
      const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||'Account activation could not be completed.');
      openModal(`<div class="section-kicker">ACCOUNT ACTIVATED</div><h2>Welcome to JUFRA Manyama!</h2><p>Your password has been saved securely. You can now sign in using your registered email address and the password you just created.</p><button class="btn btn-dark" id="activationGoToLogin" type="button">Continue to sign in</button>`);
      $('#activationGoToLogin').onclick=showLogin;
    }catch(err){notify(err.message||'Unable to activate your account.');button.disabled=false;button.textContent='Try again';}
  });
}
function showLogin(){
  if(!supabaseClient){openModal('<div class="section-kicker">PORTAL SIGN-IN</div><h2>Authentication library unavailable</h2><p>Please refresh the page or contact the portal administrator.</p>');return;}
  openModal(`<div class="jufra-login-scene">
    <section class="jufra-login-card" aria-label="JUFRA account login">
      <button class="modal-close jufra-login-close" data-action="close" aria-label="Close">×</button>
      <img class="jufra-login-mark" src="images/tau-logo.webp" alt="JUFRA Franciscan symbol">
      <h2><strong>Log in</strong> your Account</h2>
      <p class="jufra-login-intro">Welcome back to JUFRA Manyama.</p>
      <form id="loginForm">
        <div class="jufra-login-role" role="group" aria-label="Account type">
          <label><input type="radio" name="accountType" value="member" checked><span>Member</span></label>
          <label><input type="radio" name="accountType" value="leader"><span>Leader</span></label>
        </div>
        <div class="field" id="leaderPositionField" hidden><label for="leaderPosition">Leadership position</label><select id="leaderPosition"><option value="minister">Chairperson (Minister)</option><option value="vice">Vice Chairperson</option><option value="secretary">Secretary</option><option value="treasurer">Treasurer</option><option value="teacher">Teacher (Formator)</option></select></div>
        <label class="jufra-login-input"><span aria-hidden="true">✉</span><input id="loginEmail" type="email" required autocomplete="username" placeholder="Enter Email Id" aria-label="Email address"></label>
        <label class="jufra-login-input"><span aria-hidden="true">♙</span><input id="loginPassword" type="password" required autocomplete="current-password" placeholder="Enter Password" aria-label="Password"></label>
        <div class="jufra-login-forgot"><button type="button" id="forgotLoginPassword">Forgot Password?</button></div>
        <button class="jufra-login-submit" id="loginContinue" type="submit">Login</button>
      </form>
      <div class="jufra-login-foot"><span>Don’t have an account?</span> <button type="button" id="openRegistration">SIGN UP</button></div>
      <div class="jufra-login-activation"><span>Have an activation code?</span> <button type="button" id="openMemberActivation">Activate account</button></div>
      <p class="jufra-login-security">Sign-in is protected by email verification and an active account check.</p>
    </section>
    <section class="jufra-login-art" aria-label="Saint Francis of Assisi">
      <div class="jufra-login-art-glow"></div>
      <div class="jufra-login-art-brand"><img src="images/tau-logo.webp" alt=""><span>ST. MARK PARISH<small>JUFRA MANYAMA</small></span></div>
      <img src="images/st-francis-login.webp" alt="Saint Francis of Assisi — Pray for us">
      <div class="jufra-login-art-caption"><span>FAITH · FRATERNITY · SERVICE</span><h3>Walk in the way<br>of St. Francis.</h3><p>Growing together in faith. Serving with love. Living in peace.</p><b>PEACE AND ALL GOOD <i>✦</i></b></div>
    </section>
  </div>`);
  modal.classList.add('jufra-login-backdrop');
  const modalBox=modal.querySelector('.modal');if(modalBox)modalBox.classList.add('jufra-login-modal');
  const leaveLoginDesign=()=>{modal.classList.remove('jufra-login-backdrop');const box=modal.querySelector('.modal');if(box)box.classList.remove('jufra-login-modal');};
  $('#openRegistration').onclick=()=>{leaveLoginDesign();showRegistration();};
  $('#openMemberActivation').onclick=()=>{leaveLoginDesign();showMemberActivation();};
  $('#forgotLoginPassword').onclick=async()=>{
    const email=$('#loginEmail').value.trim().toLowerCase();
    if(!email){notify('Enter your email address first.');$('#loginEmail').focus();return;}
    const button=$('#forgotLoginPassword');button.disabled=true;button.textContent='Sending…';
    try{const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw error;notify('If the email is registered, a password reset link has been sent.');}
    catch(err){notify(err.message||'Unable to send the reset email.');}
    finally{button.disabled=false;button.textContent='Forgot Password?';}
  };
  const form=$('#loginForm'), positionField=$('#leaderPositionField'), submit=$('#loginContinue');
  form.querySelectorAll('input[name="accountType"]').forEach(r=>r.addEventListener('change',()=>{positionField.hidden=form.querySelector('input[name="accountType"]:checked').value!=='leader';}));
  form.addEventListener('submit',async e=>{
    e.preventDefault();const type=form.querySelector('input[name="accountType"]:checked').value;
    const role=type==='leader'?$('#leaderPosition').value:'member';
    const portalRole=({vice:'vice_chairperson',teacher:'teacher_formator'})[role]||role;
    const email=$('#loginEmail').value.trim().toLowerCase(),password=$('#loginPassword').value;
    submit.disabled=true;submit.textContent='Checking…';
    try{
      const response=await fetch(edgeUrl+'begin-login',{method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify({email,password,portal_role:portalRole,role})});
      const result=await response.json();if(!response.ok)throw new Error(result.error||'Unable to start sign-in.');
      const challengeId=result.challenge_id||result.challengeId;
      const maskedEmail=result.masked_email||result.maskedEmail||email.replace(/^(.).+(@.*)$/,'$1••••$2');
      if(!challengeId)throw new Error('The login service did not return a verification challenge.');
      leaveLoginDesign();
      showOtpStep(challengeId,maskedEmail,role);
    }catch(err){notify(err.message||'Unable to start sign-in.');submit.disabled=false;submit.textContent='Login';}
  });
}
function showOtpStep(challengeId, maskedEmail, selectedRole) {
  openModal(`
    <div class="section-kicker">EMAIL VERIFICATION</div>
    <h2>Check your inbox.</h2>
    <p>We sent a six-digit sign-in code to
      <b>${safeText(maskedEmail)}</b>. The code expires in five minutes.
    </p>
    <form id="otpForm">
      <div class="field">
        <label for="otpCode">Six-digit verification code</label>
        <input id="otpCode" inputmode="numeric"
          autocomplete="one-time-code" pattern="[0-9]{6}"
          maxlength="6" required placeholder="000000">
      </div>
      <button class="btn btn-dark" id="verifyOtpButton" type="submit">
        Verify and continue →
      </button>
    </form>
    <p class="muted">Never share your verification code with anyone.</p>
    <button class="text-button" id="backToLogin" type="button">
      ← Back to sign in
    </button>
  `);

  $('#backToLogin').onclick = showLogin;

  $('#otpForm').addEventListener('submit', async e => {
    e.preventDefault();

    const button = $('#verifyOtpButton');
    const code = $('#otpCode').value.trim();

    button.disabled = true;
    button.textContent = 'Verifying…';

    try {
      const response = await fetch(edgeUrl + 'verify-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify({
          challengeId,
          code
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'The code could not be verified.');
      }

      // Temporary-password accounts must change their password first.
      if (result.mustChangePassword === true) {
        if (!result.passwordChangeToken) {
          throw new Error('Password setup could not be started. Please contact your leader.');
        }

        showMandatoryPasswordChange(
          result.passwordChangeToken,
          result.user || {}
        );
        return;
      }

      // Ordinary accounts receive a session only after OTP verification.
      if (!result.session?.access_token ||
          !result.session?.refresh_token) {
        throw new Error('The verification service did not return a valid login session.');
      }

      const { error } = await supabaseClient.auth.setSession({
        access_token: result.session.access_token,
        refresh_token: result.session.refresh_token
      });

      if (error) throw error;

      const verifiedUser = await getSignedInUser();
      const profileRows = await dbRows('profiles','id,full_name,role,active',q=>q.eq('id',verifiedUser.id).limit(1));
      const verifiedProfile = profileRows[0];
      if (!verifiedProfile || verifiedProfile.active !== true) throw new Error('Your JUFRA profile is inactive or unavailable.');
      const dbRole = verifiedProfile.role;
      const uiRole = ({vice_chairperson:'vice',vice_minister:'vice',teacher_formator:'teacher',teacher_formater:'teacher'})[dbRole] || dbRole;
      const allowedRoles = ['member','minister','vice','secretary','treasurer','teacher'];
      if (!allowedRoles.includes(uiRole)) throw new Error('Your account does not have a supported JUFRA portal role.');
      authenticatedPortalRole = uiRole;
      closeModal();
      await renderPortal(uiRole, verifiedUser.email || result.email || '');
      notify('Email verified. You are signed in.');

    } catch (err) {
      notify(err.message || 'Verification failed.');
      button.disabled = false;
      button.textContent = 'Verify and continue →';
    }
  });
}


function showMandatoryPasswordChange(passwordChangeToken, user) {
  openModal(`
    <div class="section-kicker">SECURE ACCOUNT ACTIVATION</div>
    <h2>Create your own password.</h2>

    <p>
      Welcome, <b>${safeText(user.full_name || 'JUFRA Member')}</b>.
      Your temporary password has been verified. Before accessing
      the member portal, create your own permanent password.
    </p>

    <form id="firstPasswordForm">
      <div class="field">
        <label for="newMemberPassword">New password</label>
        <input id="newMemberPassword" type="password"
          minlength="12" maxlength="128"
          autocomplete="new-password" required
          placeholder="At least 12 characters">
      </div>

      <div class="field">
        <label for="confirmMemberPassword">Confirm new password</label>
        <input id="confirmMemberPassword" type="password"
          minlength="12" maxlength="128"
          autocomplete="new-password" required
          placeholder="Enter your password again">
      </div>

      <div class="notice">
        Your password is private. Leaders cannot see your new password.
        You will need to sign in again after changing it.
      </div>

      <button class="btn btn-dark" id="saveMemberPassword" type="submit">
        Save my permanent password
      </button>
    </form>
  `);

  $('#firstPasswordForm').addEventListener('submit', async e => {
    e.preventDefault();

    const button = $('#saveMemberPassword');
    const password = $('#newMemberPassword').value;
    const confirmation = $('#confirmMemberPassword').value;

    if (password.length < 12) {
      notify('Your password must contain at least 12 characters.');
      return;
    }

    if (password !== confirmation) {
      notify('The passwords do not match.');
      return;
    }

    button.disabled = true;
    button.textContent = 'Saving password…';

    try {
      const response = await fetch(edgeUrl + 'complete-password-change', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify({
          passwordChangeToken,
          newPassword: password
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Unable to change your password.');
      }

      if (result.success !== true) {
        throw new Error('Password change was not confirmed.');
      }

      // Clear password fields from the form.
      $('#newMemberPassword').value = '';
      $('#confirmMemberPassword').value = '';

      showLogin();
      notify('Password changed successfully. Sign in again and verify your email OTP.');

    } catch (err) {
      notify(err.message || 'Password change failed.');
      button.disabled = false;
      button.textContent = 'Save my permanent password';
    }
  });
}


function safeText(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let currentPortalUser=null;
const roleNames={member:'Member',minister:'Chairperson (Minister)',vice:'Vice Chairperson',secretary:'Secretary',treasurer:'Treasurer',teacher:'Teacher (Formator)',teacher_formator:'Teacher / Formator'};
const menuByRole={member:['Overview','My Profile','Member Directory','My Attendance','My Formation','Learning Materials','My Quizzes','My Results','Competition Leaderboard','My Responsibilities','Chat Room','Private Chats','Status','Notifications','Notification Preferences'],minister:['Overview','Attendance','Attendance Reports','Attendance Audit','Community Gallery','Member Directory','Member Applications','Member Register','Leadership Team','Quiz Management','Quiz Results','Quiz Leaderboards','Learning Materials','Responsibilities','Task Approvals','Meeting Records','Notices','Chat Room','Private Chats','Status','Notifications','Community Moderation','Leadership Administration','Admin Logs','Notification Preferences'],vice:['Overview','Community Gallery','Member Directory','Member Applications','Member Register','Leadership Team','Quiz Management','Quiz Results','Quiz Leaderboards','Responsibilities','Task Approvals','Meeting Records','Notices','Chat Room','Private Chats','Status','Notifications','Notification Preferences'],secretary:['Overview','Community Gallery','Member Directory','Member Applications','Member Register','Meeting Records','Notices','Chat Room','Private Chats','Status','Notifications','Notification Preferences'],treasurer:['Overview','Community Gallery','Member Directory','Finance Overview','Income Records','Expense Records','Financial Reports','Chat Room','Private Chats','Status','Notifications','Notification Preferences'],teacher:['Overview','Community Gallery','Member Directory','Formation Lessons','Teaching Schedule','Attendance','Attendance Reports','Attendance Audit','Member Progress','Learning Materials','Formation Programmes','Formation Reports','AI Quiz Generator','Quiz Results','Quiz Leaderboards','Chat Room','Private Chats','Status','Notifications','Notification Preferences']};
function esc(v){return safeText(v);}
function dateText(v){if(!v)return '—';const d=new Date(v);return Number.isNaN(d.getTime())?'—':d.toLocaleString();}
function statusPill(v){return `<span class="status-pill">${esc(v||'—')}</span>`;}
function htmlTable(headers,rows){if(!rows.length)return '<div class="empty-applications"><b>No records found</b><p>There are currently no records available in this section.</p></div>';return `<div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
function liveError(message){return `<div class="notice">${esc(message||'The database could not return this information. Please refresh or contact the portal administrator.')}</div>`;}
async function getSignedInUser(){if(!supabaseClient)throw new Error('Supabase client is unavailable.');const {data,error}=await supabaseClient.auth.getUser();if(error)throw error;if(!data?.user)throw new Error('Your session has expired. Please sign in again.');return data.user;}
async function dbRows(table,select='*',configure=null){let q=supabaseClient.from(table).select(select);if(configure)q=configure(q);const {data,error}=await q;if(error)throw error;return data||[];}
// Ask PostgREST for counts without downloading every matching row.
async function dbCount(table,configure=null){let q=supabaseClient.from(table).select('id',{count:'exact',head:true});if(configure)q=configure(q);const {count,error}=await q;if(error)throw error;return Number(count||0);}
async function mapConcurrent(items,limit,mapper){const results=new Array(items.length);let next=0;const workers=Array.from({length:Math.min(Math.max(1,limit),items.length)},async()=>{while(next<items.length){const index=next++;results[index]=await mapper(items[index],index);}});await Promise.all(workers);return results;}
let currentPortalProfile=null;let currentPortalProfileFetchedAt=0;
async function getCachedPortalProfile(user){if(!user?.id)throw new Error('Your session has expired. Please sign in again.');if(currentPortalProfile?.id===user.id&&Date.now()-currentPortalProfileFetchedAt<60000)return currentPortalProfile;const rows=await dbRows('profiles','id,full_name,role,active,must_change_password,avatar_path',q=>q.eq('id',user.id).limit(1));const profile=rows[0];if(!profile||profile.active!==true)throw new Error('Your JUFRA portal profile is inactive or unavailable.');if(profile.must_change_password===true)throw new Error('Your account requires a password reset before portal access.');currentPortalProfile=profile;currentPortalProfileFetchedAt=Date.now();return profile;}

// Portal shell is created once and reused. Authentication is always resolved from Supabase,
// while the role is read from the protected profiles table (never from local storage).
let portalRestorePromise = null;
let portalAuthListenerReady = false;
function uiRoleFromDatabase(role){return ({vice_chairperson:'vice',vice_minister:'vice',teacher_formator:'teacher',teacher_formater:'teacher'})[role] || role;}
function ensurePortalShell(){
  let shell=document.getElementById('portalApp');
  if(shell)return shell;
  shell=document.createElement('section');
  shell.id='portalApp';
  shell.className='portal-shell';
  shell.hidden=true;
  const main=document.getElementById('main');
  const footer=main?.querySelector('.page-footer');
  if(main)main.insertBefore(shell,footer||null);
  return shell;
}
async function renderPortal(roleHint, emailHint=''){
  const user=await getSignedInUser();
  const profiles=await dbRows('profiles','id,full_name,role,active,must_change_password',q=>q.eq('id',user.id).limit(1));
  const profile=profiles[0];
  if(!profile || profile.active!==true){await supabaseClient.auth.signOut();throw new Error('Your JUFRA portal profile is inactive or unavailable.');}
  if(profile.must_change_password===true){
    await supabaseClient.auth.signOut();
    throw new Error('Your account requires a password reset before portal access. Please use the temporary-password sign-in process.');
  }
  const role=uiRoleFromDatabase(profile.role);
  let topbarAvatarUrl='';
  if(profile.avatar_path){try{topbarAvatarUrl=await signedCommunityUrl(profile.avatar_path);}catch(e){topbarAvatarUrl='';}}
  if(!menuByRole[role])throw new Error('Your account role is not configured for this portal.');
  authenticatedPortalRole=role;
  currentPortalUser=user;currentPortalProfile=profile;currentPortalProfileFetchedAt=Date.now();currentPortalDisplayName=profile.full_name||user.email||'JUFRA member';
  document.querySelectorAll('#main .page-view').forEach(el=>el.classList.remove('page-active'));
  const publicFooter=document.querySelector('#main .page-footer');
  if(publicFooter)publicFooter.classList.remove('page-footer-active');
  const shell=ensurePortalShell();
  shell.hidden=false;
  document.body.classList.add('jufra-portal-authenticated');
  const navIcons={'Overview':'⌂','My Profile':'♙','Member Directory':'♧','My Attendance':'▦','My Formation':'▤','Learning Materials':'▣','My Quizzes':'☑','My Results':'▥','Competition Leaderboard':'🏆','My Responsibilities':'⚑','Chat Room':'☏','Private Chats':'☏','Status':'◉','Notifications':'◈','Notification Preferences':'⚙'};
  const memberShell=role==='member';
  shell.classList.toggle('jufra-member-dashboard',memberShell);
  shell.innerHTML=`${memberShell?`<aside class="jufra-member-sidebar"><div class="jufra-member-brand"><img src="images/tau-logo.webp" alt="JUFRA Tau cross"><div class="jufra-member-brand-small">ST. MARK PARISH</div><strong>JUFRA</strong><b>MANYAMA</b><p>Faith · Fraternity · Service</p><i></i></div><nav class="sidebar" aria-label="Portal navigation">${menuByRole[role].map((item,i)=>`<button type="button" class="${i===0?'active':''}" data-portal-page="${esc(item)}"><span class="jufra-nav-icon">${navIcons[item]||'•'}</span><span data-nav-label>${esc(item==='Overview'?'Dashboard':item)}</span>${['Notifications','Chat Room','Private Chats','Status'].includes(item)?`<span class="nav-count" data-unread-nav-count="${item==='Notifications'?'notifications':item==='Chat Room'?'general-chat':item==='Private Chats'?'private-chat':'status'}" hidden>0</span>`:''}</button>`).join('')}</nav><div class="jufra-member-sidebar-foot">Together in Christ</div></aside><div class="jufra-member-main"><header class="jufra-member-topbar"><button class="jufra-mobile-nav-toggle" id="jufraMobileNavToggle" type="button" aria-label="Open dashboard menu" aria-expanded="false">☰</button><div class="jufra-member-parish-mark">✣</div><div class="jufra-member-parish-title"><strong>St. Mark Parish JUFRA Manyama</strong><em>Franciscan Youth in Action</em></div><div class="jufra-member-top-actions"><button class="jufra-mobile-theme-toggle" type="button" data-portal-theme-toggle aria-label="Toggle appearance">◐</button><button class="jufra-member-bell jufra-notification-bell" id="portalNotificationBell" type="button" aria-label="Open notifications" title="Notifications">♟<span id="portalNotificationCount" hidden>0</span></button><button class="jufra-member-avatar jufra-member-avatar-button" id="portalTopbarAvatar" type="button" aria-label="Open profile menu" aria-haspopup="true" aria-expanded="false" title="Profile menu">${topbarAvatarUrl?`<img src="${esc(topbarAvatarUrl)}${topbarAvatarUrl.includes('?')?'&':'?'}v=${Date.now()}" alt="${esc(profile.full_name||'Member')} profile photo">`:`<span>${esc(initials(profile.full_name))}</span>`}</button><div class="jufra-profile-menu" id="portalProfileMenu" hidden><button type="button" data-profile-open>My Profile</button><button type="button" data-profile-signout>↪ Sign out</button></div><div class="jufra-member-account"><strong>${esc(profile.full_name||'JUFRA Member')}</strong><small>Member</small></div><button class="jufra-member-account-menu" id="portalRefresh" type="button" title="Refresh dashboard">⌄</button><button class="jufra-member-signout" id="portalSignOut" type="button">Sign out</button></div></header><main class="jufra-member-content"><section class="panel" id="portalPanel" aria-live="polite"><div class="notice">Opening your dashboard…</div></section></main></div>`:`<div class="portal-head"><div><div class="section-kicker">ST. MARK PARISH · JUFRA MANYAMA</div><h2 style="margin:8px 0 4px">Welcome, ${esc(profile.full_name||user.email||'JUFRA member')}</h2><p class="muted" style="margin:0">${esc(roleNames[role]||role)} · ${esc(user.email||emailHint||'')}</p></div><div class="portal-head-actions" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="jufra-mobile-theme-toggle" type="button" data-portal-theme-toggle aria-label="Toggle appearance">◐</button><button class="btn btn-outline jufra-notification-bell" id="portalNotificationBell" type="button" aria-label="Open notifications" title="Notifications">🔔 <span id="portalNotificationCount" hidden>0</span></button><button class="btn btn-outline" id="portalRefresh" type="button">Refresh</button><button class="btn btn-dark" id="portalSignOut" type="button">Sign out</button></div></div><div class="portal-layout"><nav class="sidebar" aria-label="Portal navigation">${menuByRole[role].map((item,i)=>`<button type="button" class="${i===0?'active':''}" data-portal-page="${esc(item)}"><span data-nav-label>${esc(item)}</span>${['Notifications','Chat Room','Private Chats','Status'].includes(item)?`<span class="nav-count" data-unread-nav-count="${item==='Notifications'?'notifications':item==='Chat Room'?'general-chat':item==='Private Chats'?'private-chat':'status'}" hidden>0</span>`:''}</button>`).join('')}</nav><section class="panel" id="portalPanel" aria-live="polite"><div class="notice">Opening your dashboard…</div></section></div>`}`;
  // Shared native-style phone navigation for every authenticated role.
  // The desktop sidebar remains the source of truth for role permissions and page actions.
  const communityPage=['Community Gallery','Notices','Announcements','Member Directory'].find(page=>menuByRole[role].includes(page));
  // Put every page the current role can access directly in the mobile top navigation.
  // The horizontal strip scrolls when the role has more destinations than fit on screen.
  const mobilePrimary=menuByRole[role].map(page=>({label:page==='Overview'?'Home':page,icon:navIcons[page]||'•',page}));
  const mobileMoreItems=[];
  const mobileBadgeKey=page=>page==='Notifications'?'notifications':page==='Chat Room'?'general-chat':page==='Private Chats'?'private-chat':page==='Status'?'status':'';
  const mobileNavHtml=`<nav class="jufra-mobile-app-nav" aria-label="Main mobile navigation">${mobilePrimary.map(item=>`<button type="button" data-mobile-page="${esc(item.page)}" aria-label="${esc(item.label)}"><span class="jufra-mobile-nav-symbol" aria-hidden="true">${item.icon}</span><span class="jufra-mobile-nav-label">${esc(item.label)}</span>${mobileBadgeKey(item.page)?`<span class="nav-count" data-unread-nav-count="${mobileBadgeKey(item.page)}" hidden>0</span>`:''}</button>`).join('')}</nav>`;
  // Render the same mobile navigation at the top of the authenticated workspace.
  // Keep the existing button handlers, active states, badges and More sheet unchanged.
  const mobileNavAnchor=shell.querySelector('.jufra-member-topbar, .portal-head');
  if(mobileNavAnchor) mobileNavAnchor.insertAdjacentHTML('afterend',mobileNavHtml);
  else shell.insertAdjacentHTML('afterbegin',mobileNavHtml);
  const portalThemeButton=shell.querySelector('[data-portal-theme-toggle]');
  if(portalThemeButton){const syncPortalThemeButton=()=>{const dark=themeRoot.dataset.theme==='dark';portalThemeButton.textContent=dark?'☀':'◐';portalThemeButton.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');};syncPortalThemeButton();portalThemeButton.addEventListener('click',()=>{const dark=themeRoot.dataset.theme!=='dark';themeRoot.dataset.theme=dark?'dark':'light';localStorage.setItem('jufra-theme',dark?'dark':'light');updateThemeButton();syncPortalThemeButton();notify(dark?'Dark mode enabled':'Light mode enabled');});}
  const profileAvatarButton=shell.querySelector('#portalTopbarAvatar');
  const profileMenu=shell.querySelector('#portalProfileMenu');
  const closeProfileMenu=()=>{if(profileMenu)profileMenu.hidden=true;profileAvatarButton?.setAttribute('aria-expanded','false');};
  profileAvatarButton?.addEventListener('click',event=>{event.stopPropagation();const open=profileMenu?.hidden===true;if(profileMenu)profileMenu.hidden=!open;profileAvatarButton.setAttribute('aria-expanded',String(open));});
  profileMenu?.addEventListener('click',event=>{if(event.target.closest('[data-profile-open]')){closeProfileMenu();const target=shell.querySelector('.sidebar [data-portal-page="My Profile"]');if(target)target.click();else notify('Profile page is not available for this account.');}if(event.target.closest('[data-profile-signout]')){closeProfileMenu();shell.querySelector('#portalSignOut')?.click();}});
  document.addEventListener('click',event=>{if(profileMenu&&!profileMenu.hidden&&!event.target.closest('#portalProfileMenu')&&!event.target.closest('#portalTopbarAvatar'))closeProfileMenu();},{once:false});
  const mobileNav=shell.querySelector('.jufra-mobile-app-nav');
  shell.addEventListener('click',event=>{const emojiButton=event.target.closest('[data-chat-emoji]');if(!emojiButton)return;const form=emojiButton.closest('form');const field=form?.querySelector('textarea');if(!field)return;const emoji='😊';const start=field.selectionStart??field.value.length,end=field.selectionEnd??field.value.length;field.setRangeText(emoji,start,end,'end');field.focus();field.dispatchEvent(new Event('input',{bubbles:true}));});
  const moreSheet=shell.querySelector('[data-mobile-more-sheet]');
  const moreBackdrop=shell.querySelector('[data-mobile-more-backdrop]');
  const closeMobileMore=()=>{if(moreSheet)moreSheet.hidden=true;if(moreBackdrop)moreBackdrop.hidden=true;mobileNav?.querySelector('[data-mobile-more]')?.setAttribute('aria-expanded','false');};
  const syncMobilePortalNav=page=>{
    const primary=mobilePrimary.find(item=>item.page===page);
    mobileNav?.querySelectorAll('[data-mobile-page]').forEach(button=>button.classList.toggle('active',button.dataset.mobilePage===page));
    mobileNav?.querySelector('[data-mobile-more]')?.classList.toggle('active',!primary);
    moreSheet?.querySelectorAll('[data-mobile-page]').forEach(button=>button.classList.toggle('active',button.dataset.mobilePage===page));
  };
  mobileNav?.addEventListener('click',event=>{
    const more=event.target.closest('[data-mobile-more]');
    if(more){const open=moreSheet.hidden;moreSheet.hidden=!open;moreBackdrop.hidden=!open;more.setAttribute('aria-expanded',String(open));return;}
    const button=event.target.closest('[data-mobile-page]');
    if(button){const target=shell.querySelector(`.sidebar [data-portal-page="${CSS.escape(button.dataset.mobilePage)}"]`);if(target){closeMobileMore();target.click();}}
  });
  moreSheet?.addEventListener('click',event=>{
    if(event.target.closest('[data-mobile-more-close]')){closeMobileMore();return;}
    if(event.target.closest('[data-mobile-signout]')){closeMobileMore();shell.querySelector('#portalSignOut')?.click();return;}
    const button=event.target.closest('[data-mobile-page]');if(button){const target=shell.querySelector(`.sidebar [data-portal-page="${CSS.escape(button.dataset.mobilePage)}"]`);if(target){closeMobileMore();target.click();}}
  });
  moreBackdrop?.addEventListener('click',closeMobileMore);
  shell.scrollIntoView({behavior:'instant',block:'start'});
  if(!shell.dataset.memberActionDelegate){shell.dataset.memberActionDelegate='1';shell.addEventListener('click',event=>{const action=event.target.closest('[data-portal-page]');if(!action||action.closest('.sidebar'))return;const target=action.dataset.portalPage;const navButton=shell.querySelector(`.sidebar [data-portal-page=\"${target}\"]`);if(navButton)navButton.click();});}
  const mobileNavToggle=shell.querySelector('#jufraMobileNavToggle');
  const memberSidebar=shell.querySelector('.jufra-member-sidebar');
  mobileNavToggle?.addEventListener('click',()=>{const open=memberSidebar.classList.toggle('mobile-nav-open');mobileNavToggle.setAttribute('aria-expanded',String(open));mobileNavToggle.setAttribute('aria-label',open?'Close dashboard menu':'Open dashboard menu');mobileNavToggle.textContent=open?'✕':'☰';});
  shell.querySelectorAll('[data-portal-page]').forEach(button=>button.addEventListener('click',()=>{
    if(!button.closest('.sidebar')){const target=button.dataset.portalPage;const navButton=shell.querySelector(`.sidebar [data-portal-page=\"${target}\"]`);if(navButton)navButton.click();return;}
    const nextPage=button.dataset.portalPage;
    const currentPage=window.__jufraCurrentPortalPage||'Overview';
    if(nextPage!==currentPage){
      if(nextPage==='Chat Room'){
        window.__jufraChatView='channels';window.__jufraActiveChatRoomId=null;
        history.pushState({jufraPortalPage:'Chat Room',jufraChatView:'channels'},'',location.pathname+location.search);
      }else history.pushState({jufraPortalPage:nextPage},'',location.pathname+location.search);
    }
    shell.querySelectorAll('[data-portal-page]').forEach(b=>b.classList.toggle('active',b===button));
    syncMobilePortalNav(nextPage);
    if(window.matchMedia('(max-width:760px)').matches&&memberSidebar){memberSidebar.classList.remove('mobile-nav-open');mobileNavToggle?.setAttribute('aria-expanded','false');if(mobileNavToggle){mobileNavToggle.textContent='☰';mobileNavToggle.setAttribute('aria-label','Open dashboard menu');}}
    loadPortalPage(role,nextPage);
  }));
  if(!window.__jufraPortalHistoryHandler){
    window.__jufraPortalHistoryHandler=true;
    window.addEventListener('popstate',event=>{
      if(!currentPortalUser||!authenticatedPortalRole)return;
      const state=event.state||{};
      const hashMatch=location.hash.match(/^#chat\/(.+)$/);
      let page=state.jufraPortalPage||null;
      if(hashMatch){
        const slug=decodeURIComponent(hashMatch[1]);
        page='Chat Room';window.__jufraChatView=slug==='chat-with-leaders'?'leaders':'room';
        window.__jufraActiveChatRoomId=Object.keys(window.__jufraChatRoomSlugs||{}).find(id=>window.__jufraChatRoomSlugs[id]===slug)||null;
      }else if(state.jufraPortalPage==='Chat Room'||state.jufraChatView==='channels'){
        page='Chat Room';window.__jufraChatView='channels';window.__jufraActiveChatRoomId=null;
      }
      if(!page)return;
      const nav=document.querySelectorAll('#portalApp [data-portal-page]');
      nav.forEach(b=>b.classList.toggle('active',b.dataset.portalPage===page));
      syncMobilePortalNav(page);
      loadPortalPage(authenticatedPortalRole,page);
    });
  }
  document.getElementById('portalRefresh').onclick=()=>loadPortalPage(role,shell.querySelector('[data-portal-page].active')?.dataset.portalPage||'Overview');
  document.getElementById('portalNotificationBell').onclick=()=>{const b=shell.querySelector('[data-portal-page="Notifications"]');if(b){shell.querySelectorAll('[data-portal-page]').forEach(x=>x.classList.toggle('active',x===b));syncMobilePortalNav('Notifications');loadPortalPage(role,'Notifications');}};
  registerJufraPushServiceWorker();
  const portalSignOutButtons=[...shell.querySelectorAll('#portalSignOut,#portalMobileSignOut')];
  const handlePortalSignOut=async(event)=>{
    const btn=event.currentTarget;
    if(!btn || portalSignOutButtons.some(button=>button.dataset.signingOut==='true'))return;
    portalSignOutButtons.forEach(button=>{button.dataset.signingOut='true';button.disabled=true;button.textContent='Signing out…';});
    let signedOut=false;
    try{
      // Clear this browser's session locally; don't wait for a remote global sign-out.
      const result=await supabaseClient.auth.signOut({scope:'local'});
      if(result?.error)throw result.error;
      signedOut=true;
      currentPortalUser=null;
      currentPortalProfile=null;
      currentPortalProfileFetchedAt=0;
      authenticatedPortalRole=null;
      window.__jufraCurrentPortalPage=null;
      try{sessionStorage.removeItem('jufra-portal-location');}catch(_){}
      shell.hidden=true;
      document.body.classList.remove('jufra-portal-authenticated');
      shell.innerHTML='';
      showPublicPage('home');
      notify('You have signed out.');
    }catch(error){
      console.error('JUFRA sign-out failed:',error);
      notify(error?.message||'Could not sign out. Please try again.');
    }finally{
      try{if(typeof stopJufraRealtime==='function')stopJufraRealtime();}catch(cleanupError){console.warn('Realtime cleanup:',cleanupError);}
      try{
        if(window.__jufraPresenceChannel){
          supabaseClient.removeChannel(window.__jufraPresenceChannel);
          window.__jufraPresenceChannel=null;
        }
      }catch(cleanupError){console.warn('Presence cleanup:',cleanupError);}
      try{
        if(window.__jufraNotificationChannel){
          supabaseClient.removeChannel(window.__jufraNotificationChannel);
          window.__jufraNotificationChannel=null;
        }
      }catch(cleanupError){console.warn('Notification cleanup:',cleanupError);}
      if(!signedOut){
        portalSignOutButtons.forEach(button=>{button.disabled=false;button.textContent='Sign out';delete button.dataset.signingOut;});
      }
    }
  };
  portalSignOutButtons.forEach(button=>button.addEventListener('click',handlePortalSignOut));
  // Restore the last portal workspace after a browser refresh. The value is
  // scoped to this tab and checked against the signed-in role's allowed menu.
  let restorePage='Overview';
  if(location.hash.startsWith('#chat/'))restorePage='Chat Room';
  const restoreButton=shell.querySelector(`[data-portal-page="${CSS.escape(restorePage)}"]`);
  shell.querySelectorAll('[data-portal-page]').forEach(b=>b.classList.toggle('active',b===restoreButton));
  syncMobilePortalNav(restorePage);
  history.replaceState({jufraPortalPage:restorePage},'',location.pathname+location.search+location.hash);
  await loadPortalPage(role,restorePage);
  updateJufraNotificationBadge(user);updateJufraActivityNavBadges(user);
  if(window.__jufraUnreadNavTimer)clearInterval(window.__jufraUnreadNavTimer);window.__jufraUnreadNavTimer=setInterval(()=>{updateJufraNotificationBadge(user);updateJufraActivityNavBadges(user);},20000);
  startJufraGlobalPresence(user);
  if(window.__jufraNotificationChannel)supabaseClient.removeChannel(window.__jufraNotificationChannel);
  const liveChannel=supabaseClient.channel('jufra-live-'+user.id);
  liveChannel.on('postgres_changes',{event:'INSERT',schema:'public',table:'jufra_community_notifications',filter:`recipient_id=eq.${user.id}`},()=>{
    updateJufraNotificationBadge(user);updateJufraActivityNavBadges(user);playJufraNotificationSound();
    if(window.__jufraCurrentPortalPage==='Notifications')loadPortalPage(role,'Notifications');
  });
  ['jufra_chat_messages','jufra_private_messages','jufra_status_views','jufra_status_replies','jufra_status_reactions'].forEach(table=>liveChannel.on('postgres_changes',{event:'*',schema:'public',table},()=>{updateJufraActivityNavBadges(user);}));
  const liveTables=['jufra_gallery_photos','jufra_member_statuses','executive_announcements','executive_meetings','formation_resources'];
  liveTables.forEach(table=>liveChannel.on('postgres_changes',{event:'*',schema:'public',table},()=>{
    updateJufraNotificationBadge(user);
    const page=window.__jufraCurrentPortalPage;
    const relevant=(table==='jufra_gallery_photos'&&['Community Gallery','Overview'].includes(page))||
      (table==='jufra_member_statuses'&&['Status','Overview'].includes(page))||
      (table==='executive_announcements'&&['Notices','Overview'].includes(page))||
      (table==='executive_meetings'&&['Meeting Records','Overview'].includes(page))||
      (table==='formation_resources'&&['Learning Materials','Overview'].includes(page));
    if(relevant)loadPortalPage(role,page);
  }));
  window.__jufraNotificationChannel=liveChannel.subscribe();
}
async function restorePortalSession(){
  if(!supabaseClient)return;
  if(portalRestorePromise)return portalRestorePromise;
  portalRestorePromise=(async()=>{
    try{
      const {data,error}=await supabaseClient.auth.getSession();
      if(error)throw error;
      if(!data?.session?.user)return;
      if(currentPortalUser?.id===data.session.user.id && document.getElementById('portalApp') && !document.getElementById('portalApp').hidden)return;
      await renderPortal(null,data.session.user.email||'');
    }catch(err){
      const shell=document.getElementById('portalApp');if(shell)shell.hidden=true;
      console.warn('JUFRA session restoration:',err?.message||err);
      if(err?.message && !/session|auth/i.test(err.message))notify(err.message);
    }finally{portalRestorePromise=null;}
  })();
  return portalRestorePromise;
}
function initialisePortalSessionRestoration(){
  if(!supabaseClient || portalAuthListenerReady)return;
  portalAuthListenerReady=true;
  // Supabase persists and refreshes the session. Re-render only after a signed-in event;
  // SIGNED_OUT returns the user to the public site without touching their database records.
  supabaseClient.auth.onAuthStateChange((event,session)=>{
    if(event==='SIGNED_IN' && session?.user){
      setTimeout(()=>restorePortalSession(),0);
    }else if(event==='SIGNED_OUT'){
      stopJufraRealtime();if(window.__jufraPresenceChannel){supabaseClient.removeChannel(window.__jufraPresenceChannel);window.__jufraPresenceChannel=null;}if(window.__jufraNotificationChannel){supabaseClient.removeChannel(window.__jufraNotificationChannel);window.__jufraNotificationChannel=null;}
      currentPortalUser=null;currentPortalProfile=null;currentPortalProfileFetchedAt=0;authenticatedPortalRole=null;currentPortalDisplayName='JUFRA member';
      const shell=document.getElementById('portalApp');if(shell){shell.hidden=true;shell.innerHTML='';}
      showPublicPage('home');
    }
  });
  restorePortalSession();
}

function showRegistration() {
  if (!supabaseClient) {
    openModal(`
      <h2>Membership application</h2>
      <p>The application service is currently unavailable. Please refresh the website.</p>
      <button class="btn btn-dark" id="registrationClose">Close</button>
    `);
    $('#registrationClose').onclick = closeModal;
    return;
  }

  openModal(`
    <div class="section-kicker">JUFRA MANYAMA · MEMBER ENROLMENT</div>
    <h2>Membership application</h2>
    <p>Complete the three steps below to apply to join St. Mark Parish JUFRA Manyama.</p>

    <div class="jufra-application-progress" aria-label="Application progress">
      <div class="jufra-application-progress-track"><span id="applicationProgressFill"></span></div>
      <div class="jufra-application-steps">
        <span class="is-current" data-step-indicator="1"><b>1</b> Personal</span>
        <span data-step-indicator="2"><b>2</b> Church & family</span>
        <span data-step-indicator="3"><b>3</b> Review</span>
      </div>
    </div>

    <form id="membershipApplicationForm" novalidate>
      <section class="jufra-application-step is-active" data-application-step="1">
        <div class="jufra-application-step-heading">
          <span class="mini-label">STEP 1 OF 3</span>
          <h3>Personal information</h3>
          <p>Tell us a little about yourself.</p>
        </div>
        <div class="field">
          <label for="applicantName">Full name *</label>
          <input id="applicantName" type="text" maxlength="150" required placeholder="Enter your full name">
        </div>
        <div class="field">
          <label for="applicantEmail">Email address *</label>
          <input id="applicantEmail" type="email" maxlength="254" required placeholder="you@example.com">
        </div>
        <div class="field">
          <label for="applicantPhone">Applicant phone number *</label>
          <input id="applicantPhone" type="tel" maxlength="30" required placeholder="+260...">
        </div>
        <div class="field">
          <label for="applicantDob">Date of birth *</label>
          <input id="applicantDob" type="date" required>
        </div>
        <div class="field">
          <label for="applicantGender">Gender *</label>
          <select id="applicantGender" required>
            <option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option>
          </select>
        </div>
        <div class="field">
          <label for="residentialAddress">Residential address / area *</label>
          <input id="residentialAddress" type="text" maxlength="200" required placeholder="Your home area or address">
        </div>
      </section>

      <section class="jufra-application-step" data-application-step="2" hidden>
        <div class="jufra-application-step-heading">
          <span class="mini-label">STEP 2 OF 3</span>
          <h3>Church & family information</h3>
          <p>Share your church background and contact details.</p>
        </div>
        <div class="field">
          <label for="applicantParish">Parish</label>
          <input id="applicantParish" type="text" value="St. Mark Parish" readonly>
        </div>
        <div class="field">
          <label for="applicantOutstation">Outstation / community *</label>
          <input id="applicantOutstation" type="text" maxlength="150" required placeholder="Enter your outstation or community">
        </div>
        <div class="field">
          <label for="baptismStatus">Baptism *</label>
          <select id="baptismStatus" required><option value="">Select status</option><option>Received</option><option>Not yet received</option><option>Not sure</option></select>
        </div>
        <div class="field">
          <label for="firstCommunionStatus">First Holy Communion *</label>
          <select id="firstCommunionStatus" required><option value="">Select status</option><option>Received</option><option>Not yet received</option><option>Not sure</option></select>
        </div>
        <div class="field">
          <label for="confirmationStatus">Confirmation *</label>
          <select id="confirmationStatus" required><option value="">Select status</option><option>Received</option><option>Not yet received</option><option>Not sure</option></select>
        </div>
        <div class="field">
          <label for="formationStage">Formation stage applying for *</label>
          <select id="formationStage" required>
            <option value="">Choose your formation stage</option>
            <option>Aspirant</option><option>Postulant</option><option>Novice</option>
          </select>
          <small class="field-hint">Choose the stage that applies to your JUFRA formation journey.</small>
        </div>
        <div class="jufra-application-subsection">
          <h4>Family details <span>(optional)</span></h4>
          <div class="field"><label for="fatherName">Father's full name</label><input id="fatherName" type="text" maxlength="150" placeholder="Optional"></div>
          <div class="field"><label for="motherName">Mother's full name</label><input id="motherName" type="text" maxlength="150" placeholder="Optional"></div>
        </div>
        <div class="jufra-application-subsection">
          <h4 id="applicationContactHeading">Emergency contact</h4>
          <p id="applicationContactHint">Provide a person we can contact if necessary.</p>
          <div class="field"><label id="contactNameLabel" for="guardianName">Contact full name *</label><input id="guardianName" type="text" maxlength="150" required placeholder="Enter contact full name"></div>
          <div class="field">
            <label for="guardianRelationship">Relationship to applicant *</label>
            <select id="guardianRelationship" required>
              <option value="">Select relationship</option><option>Mother</option><option>Father</option><option>Guardian</option><option>Grandparent</option><option>Uncle</option><option>Aunt</option><option>Sibling</option><option>Other</option>
            </select>
          </div>
          <div class="field"><label id="contactPhoneLabel" for="guardianPhone">Contact phone number *</label><input id="guardianPhone" type="tel" maxlength="30" required placeholder="+260..."></div>
          <div class="field"><label for="guardianAltPhone">Alternative phone number</label><input id="guardianAltPhone" type="tel" maxlength="30" placeholder="Optional"></div>
          <div class="field"><label for="guardianEmail">Contact email address</label><input id="guardianEmail" type="email" maxlength="254" placeholder="Optional"></div>
          <div class="notice" id="guardianConsentNotice"><b>For applicants under 18:</b> A parent or guardian's details are required. Submitting this form does not itself record guardian consent. JUFRA leadership will arrange consent verification.</div>
        </div>
      </section>

      <section class="jufra-application-step" data-application-step="3" hidden>
        <div class="jufra-application-step-heading">
          <span class="mini-label">STEP 3 OF 3</span>
          <h3>Review your application</h3>
          <p>Please check your details before submitting.</p>
        </div>
        <div id="applicationReviewDetails" class="jufra-application-review"></div>
        <label class="jufra-application-declaration">
          <input id="applicationDeclaration" type="checkbox" required>
          <span>I confirm that the information provided is accurate and complete to the best of my knowledge. *</span>
        </label>
        <div class="notice"><b>What happens next?</b> Your application will be sent to JUFRA leadership for review. Submission does not automatically approve membership or record guardian consent.</div>
      </section>

      <div class="jufra-application-actions">
        <button class="btn btn-outline" id="applicationPrevious" type="button" hidden>← Back</button>
        <button class="btn btn-dark" id="applicationNext" type="button">Continue →</button>
        <button class="btn btn-dark" id="submitMembershipApplication" type="submit" hidden>Submit application →</button>
        <button class="btn btn-outline" id="registrationClose" type="button">Cancel</button>
      </div>
    </form>
  `);

  $('#registrationClose').onclick = closeModal;

  const form = $('#membershipApplicationForm');
  const dob = $('#applicantDob');
  const next = $('#applicationNext');
  const previous = $('#applicationPrevious');
  const submit = $('#submitMembershipApplication');
  const steps = [...form.querySelectorAll('[data-application-step]')];
  let currentStep = 1;

  dob.max = new Date().toISOString().split('T')[0];

  const applicantAge = () => {
    if (!dob.value) return null;
    const birth = new Date(`${dob.value}T12:00:00`);
    if (Number.isNaN(birth.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    if (today.getMonth() < birth.getMonth() ||
        (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age--;
    return age;
  };

  const updateContactLabels = () => {
    const age = applicantAge();
    const isMinor = age !== null && age < 18;
    $('#applicationContactHeading').textContent = isMinor ? 'Parent / guardian details' : 'Emergency contact';
    $('#applicationContactHint').textContent = isMinor
      ? 'Because you are under 18, provide your parent or legal guardian details.'
      : 'Provide a trusted person we can contact in case of an emergency.';
    $('#contactNameLabel').textContent = isMinor ? 'Parent / guardian full name *' : 'Emergency contact full name *';
    $('#contactPhoneLabel').textContent = isMinor ? 'Parent / guardian phone number *' : 'Emergency contact phone number *';
    $('#guardianConsentNotice').hidden = !isMinor;
  };

  const value = id => document.getElementById(id).value.trim();
  const reviewRow = (label, fieldValue) => `<div class="jufra-application-review-row"><span>${label}</span><b>${safeText(fieldValue || '—')}</b></div>`;

  const buildReview = () => {
    const contactLabel = applicantAge() !== null && applicantAge() < 18 ? 'Parent / guardian' : 'Emergency contact';
    $('#applicationReviewDetails').innerHTML = `
      <section><h4>Personal information</h4>
        ${reviewRow('Full name',value('applicantName'))}${reviewRow('Email',value('applicantEmail'))}
        ${reviewRow('Phone',value('applicantPhone'))}${reviewRow('Date of birth',value('applicantDob'))}
        ${reviewRow('Gender',value('applicantGender'))}${reviewRow('Residential area',value('residentialAddress'))}
      </section>
      <section><h4>Church & formation</h4>
        ${reviewRow('Parish','St. Mark Parish')}${reviewRow('Outstation / community',value('applicantOutstation'))}
        ${reviewRow('Baptism',value('baptismStatus'))}${reviewRow('First Holy Communion',value('firstCommunionStatus'))}
        ${reviewRow('Confirmation',value('confirmationStatus'))}${reviewRow('Formation stage',value('formationStage'))}
      </section>
      <section><h4>Family & contact</h4>
        ${reviewRow("Father's name",value('fatherName'))}${reviewRow("Mother's name",value('motherName'))}
        ${reviewRow(contactLabel,value('guardianName'))}${reviewRow('Relationship',value('guardianRelationship'))}
        ${reviewRow('Contact phone',value('guardianPhone'))}${reviewRow('Alternative phone',value('guardianAltPhone'))}
        ${reviewRow('Contact email',value('guardianEmail'))}
      </section>`;
  };

  const showStep = step => {
    currentStep = step;
    steps.forEach(section => {
      const active = Number(section.dataset.applicationStep) === step;
      section.hidden = !active;
      section.classList.toggle('is-active',active);
    });
    form.querySelectorAll('[data-step-indicator]').forEach(item => {
      const n = Number(item.dataset.stepIndicator);
      item.classList.toggle('is-current',n===step);
      item.classList.toggle('is-complete',n<step);
    });
    $('#applicationProgressFill').style.width = `${(step/3)*100}%`;
    previous.hidden = step === 1;
    next.hidden = step === 3;
    submit.hidden = step !== 3;
    if (step === 3) buildReview();
  };

  const validateStep = step => {
    const section = steps[step-1];
    for (const field of section.querySelectorAll('input,select,textarea')) {
      if (field.disabled || !field.required) continue;
      if (!field.checkValidity()) {
        field.reportValidity();
        field.focus();
        return false;
      }
    }
    return true;
  };

  dob.addEventListener('change', updateContactLabels);
  next.addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    showStep(Math.min(3,currentStep+1));
  });
  previous.addEventListener('click', () => showStep(Math.max(1,currentStep-1)));

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (currentStep !== 3 || !validateStep(1) || !validateStep(2) || !validateStep(3)) return;

    submit.disabled = true;
    submit.textContent = 'Submitting application…';

    try {
      const { data, error } = await supabaseClient.rpc('submit_membership_application', {
        p_applicant_full_name: value('applicantName'),
        p_applicant_email: value('applicantEmail').toLowerCase(),
        p_date_of_birth: value('applicantDob'),
        p_gender: value('applicantGender'),
        p_guardian_full_name: value('guardianName'),
        p_guardian_relationship: value('guardianRelationship'),
        p_guardian_phone: value('guardianPhone'),
        p_guardian_alt_phone: value('guardianAltPhone') || null,
        p_guardian_email: value('guardianEmail').toLowerCase() || null,
        p_applicant_phone: value('applicantPhone'),
        p_residential_address: value('residentialAddress'),
        p_parish: 'St. Mark Parish',
        p_outstation: value('applicantOutstation'),
        p_baptism_status: value('baptismStatus'),
        p_first_communion_status: value('firstCommunionStatus'),
        p_confirmation_status: value('confirmationStatus'),
        p_father_name: value('fatherName') || null,
        p_mother_name: value('motherName') || null,
        p_formation_stage: value('formationStage')
      });

      if (error) throw error;
      const application = Array.isArray(data) ? data[0] : data;
      if (!application?.application_id) {
        throw new Error('The application was submitted, but no application reference was returned. Please contact JUFRA leadership.');
      }

      openModal(`
        <div class="section-kicker">APPLICATION RECEIVED</div>
        <h2>Thank you for applying!</h2>
        <p>Your membership application has been submitted successfully.</p>
        <div class="application-card"><p><b>Application reference</b></p><h3>${safeText(application.application_id)}</h3><p><b>Status:</b> ${safeText(application.application_status)}</p></div>
        <p>${safeText(application.message)}</p>
        <p>Please keep your application reference for future enquiries.</p>
        <button class="btn btn-dark" id="finishRegistration">Done</button>
      `);
      $('#finishRegistration').onclick = closeModal;
    } catch (error) {
      notify(error.message || 'Unable to submit your application.');
      submit.disabled = false;
      submit.textContent = 'Submit application →';
    }
  });

  updateContactLabels();
  showStep(1);
}

async function updateJufraActivityNavBadges(user){
  if(!user?.id)return;
  const counts={'general-chat':0,'private-chat':0,'status':0};
  try{
    const messages=await dbRows('jufra_chat_messages','id,room_id,sender_id,created_at',q=>q.order('created_at',{ascending:false}).limit(1000));
    if(messages.length){
      const ids=messages.filter(m=>m.sender_id!==user.id).map(m=>m.id);
      if(ids.length){const reads=await dbRows('jufra_chat_message_reads','message_id',q=>q.eq('user_id',user.id).in('message_id',ids));const readSet=new Set(reads.map(r=>r.message_id));counts['general-chat']=messages.filter(m=>m.sender_id!==user.id&&!readSet.has(m.id)).length;}
    }
  }catch(error){console.warn('General chat unread count:',error?.message||error);}
  try{
    const conversations=await dbRows('jufra_private_conversations','id,user_one_id,user_two_id',q=>q.or(`user_one_id.eq.${user.id},user_two_id.eq.${user.id}`));
    if(conversations.length){
      const all=await dbRows('jufra_private_messages','id,conversation_id,sender_id,read_at,created_at',q=>q.in('conversation_id',conversations.map(c=>c.id)).order('created_at',{ascending:false}).limit(1000));
      counts['private-chat']=all.filter(m=>m.sender_id!==user.id&&!m.read_at).length;
    }
  }catch(error){console.warn('Private chat unread count:',error?.message||error);}
  try{
    const statuses=await dbRows('jufra_member_statuses','id,author_id',q=>q.is('deleted_at',null).gt('expires_at',new Date().toISOString()).neq('author_id',user.id).order('created_at',{ascending:false}).limit(500));
    if(statuses.length){const views=await dbRows('jufra_status_views','status_id',q=>q.eq('viewer_id',user.id).in('status_id',statuses.map(x=>x.id)));const seen=new Set(views.map(v=>v.status_id));counts.status=statuses.filter(x=>!seen.has(x.id)).length;}
  }catch(error){console.warn('Status unread count:',error?.message||error);}
  document.querySelectorAll('[data-unread-nav-count]').forEach(b=>{
    const key=b.dataset.unreadNavCount;
    if(!key||key==='notifications')return;
    const count=counts[key]||0;b.textContent=count>99?'99+':String(count);b.hidden=count===0;
    const button=b.closest('[data-portal-page], [data-mobile-page]');if(button){const label=button.dataset.portalPage||button.dataset.mobilePage||'';button.classList.toggle('has-unread',count>0);button.setAttribute('aria-label',count?`${label}, ${count} unread`:label);}
  });
}

async function updateJufraNotificationBadge(user){
  if(!user?.id)return;
  const [executiveResult,communityResult]=await Promise.allSettled([
    supabaseClient.from('exec_ops_notifications').select('id',{count:'exact',head:true}).eq('recipient_id',user.id).eq('is_read',false),
    supabaseClient.from('jufra_community_notifications').select('id',{count:'exact',head:true}).eq('recipient_id',user.id).is('read_at',null)
  ]);
  const count=(executiveResult.status==='fulfilled'?(executiveResult.value.count||0):0)+(communityResult.status==='fulfilled'?(communityResult.value.count||0):0);
  const buttons=document.querySelectorAll('.sidebar [data-portal-page="Notifications"], [data-mobile-page="Notifications"]');
  buttons.forEach(button=>{
    const label=button.querySelector('[data-nav-label]');
    if(label)label.textContent='Notifications';
    const navBadge=button.querySelector('[data-unread-nav-count="notifications"]');
    if(navBadge){navBadge.textContent=count>99?'99+':String(count);navBadge.hidden=count===0;}
    button.classList.toggle('has-unread',count>0);
    button.setAttribute('aria-label',count?`Notifications, ${count} unread`:'Notifications');
  });
  const badge=document.getElementById('portalNotificationCount');if(badge){badge.textContent=count>99?'99+':String(count);badge.hidden=count===0;}
  const bell=document.getElementById('portalNotificationBell');if(bell)bell.classList.toggle('has-unread',count>0);
}

const JUFRA_VAPID_PUBLIC_KEY='BFpY2dj7iW3EPMcomS-68XfpWCCIcYT2Cr_xDtQ9k8O7RWnyWvQIdMqwKoIADVUVrG1ujpjOhHCQkRZ3wyR-H9A';
function jufraUrlBase64ToUint8Array(value){const padding='='.repeat((4-value.length%4)%4);const base64=(value+padding).replace(/-/g,'+').replace(/_/g,'/');const raw=atob(base64);return Uint8Array.from([...raw].map(c=>c.charCodeAt(0)));}
async function registerJufraPushServiceWorker(){
  if(!('serviceWorker' in navigator)||!('PushManager' in window))return null;
  try{return await navigator.serviceWorker.register('/service-worker.js',{scope:'/'});}catch(error){console.warn('JUFRA push service worker:',error);return null;}
}
async function enableJufraPushNotifications(){
  if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window))throw new Error('This browser does not support web push notifications. Update your browser or use a supported phone browser.');
  const permission=await Notification.requestPermission();if(permission!=='granted')throw new Error('Phone notifications were not allowed. You can enable them in your browser settings.');
  const registration=await registerJufraPushServiceWorker();if(!registration)throw new Error('Could not register the notification service worker.');
  let subscription=await registration.pushManager.getSubscription();
  if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:jufraUrlBase64ToUint8Array(JUFRA_VAPID_PUBLIC_KEY)});
  const {error}=await supabaseClient.from('jufra_push_subscriptions').upsert({user_id:currentPortalUser.id,endpoint:subscription.endpoint,subscription:subscription.toJSON(),user_agent:navigator.userAgent,updated_at:new Date().toISOString()},{onConflict:'endpoint'});
  if(error)throw error;return subscription;
}
async function disableJufraPushNotifications(){
  const registration=await navigator.serviceWorker.getRegistration('/');const subscription=await registration?.pushManager?.getSubscription();
  if(subscription){const endpoint=subscription.endpoint;await subscription.unsubscribe();const {error}=await supabaseClient.from('jufra_push_subscriptions').delete().eq('endpoint',endpoint);if(error)throw error;}
}

async function loadPortalPage(role,page){
  const requestId=window.__jufraPortalLoadRequest=(window.__jufraPortalLoadRequest||0)+1;
  window.__jufraCurrentPortalPage=page;
  try{if(authenticatedPortalRole===role)sessionStorage.setItem('jufra-portal-location',JSON.stringify({role,page}));}catch(_){}
  const panel=$('#portalPanel');if(!panel)return;
  panel.setAttribute('aria-busy','true');
  const memberContent=panel.closest('.jufra-member-content');
  if(memberContent)memberContent.scrollTop=0;
  window.scrollTo({top:0,behavior:'instant'});
  panel.innerHTML=`<div class="jufra-page-loading"><span class="jufra-page-loading-mark" aria-hidden="true">✣</span><span class="jufra-page-loading-spinner" aria-hidden="true"></span><b>Loading ${esc(page)}…</b><small>Getting the latest information from the JUFRA database</small><div class="jufra-loading-lines" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
  try{if(!currentPortalUser?.id)currentPortalUser=await getSignedInUser();const profile=await getCachedPortalProfile(currentPortalUser);if(uiRoleFromDatabase(profile.role)!==role){await renderPortal(null,currentPortalUser.email||'');return;}
    let content='';
    if(page==='Overview')content=await renderLiveOverview(role,currentPortalUser,profile);
    else if(page==='Community Gallery')content=await renderJufraGallery(role,currentPortalUser);
    else if(page==='Member Applications')content=await renderLiveApplications(role);
    else if(page==='Member Register')content=await renderLiveMembers(role);
    else if(page==='Leadership Team')content=await renderLiveBoard(role);
    else if(page==='Responsibilities'||page==='Task Approvals'||page==='My Responsibilities')content=await renderLiveTasks(role,currentPortalUser,page);
    else if(page==='Meeting Records')content=await renderLiveMeetings(role);
    else if(page==='Notices')content=await renderLiveAnnouncements(role);
    else if(page==='Notifications')content=await renderLiveNotifications(role,currentPortalUser);
    else if(page==='Notification Preferences')content=await renderNotificationPreferences(currentPortalUser);
    else if(page==='Community Moderation')content=await renderCommunityModeration(role);
    else if(page==='Leadership Administration')content=await renderLeadershipAdministration(role);
    else if(page==='Admin Logs')content=await renderAdminLogs(role);
    else if(page==='Chat Room')content=await renderJufraChatRoom(role,currentPortalUser);
    else if(page==='Private Chats')content=await renderJufraPrivateChats(currentPortalUser);
    else if(page==='Status')content=await renderJufraStatuses(role,currentPortalUser);
    else if(page==='My Profile')content=await renderMyProfile(role,currentPortalUser,profile);
    else if(page==='Member Directory')content=await renderMemberDirectory(role);
    else if(page==='My Quizzes')content=await renderMemberQuizzes(role,currentPortalUser);
    else if(page==='My Attendance')content=await renderMemberAttendance(role,currentPortalUser);
    else if(page==='My Formation')content=await renderMemberFormation(role,currentPortalUser);
    else if(page==='Learning Materials')content=await renderLearningLibrary(role,currentPortalUser);
    else if(page==='My Results')content=await renderMemberResults(role,currentPortalUser);
    else if(page==='Competition Leaderboard')content=await renderQuizLeaderboards(role,false);
    else if(page==='Quiz Leaderboards')content=await renderQuizLeaderboards(role,true);
    else if(['Formation Lessons','Teaching Schedule','Attendance','Attendance Reports','Member Progress','Learning Materials','Formation Programmes','Formation Reports','AI Quiz Generator','Quiz Results','Quiz Management'].includes(page))content=await renderTeacherModule(role,page,currentPortalUser);
    else if(page==='Finance Overview'||page==='Income Records'||page==='Expense Records'||page==='Financial Reports')content=liveError('Finance records are not connected to a verified finance table yet. No sample figures are being displayed.');
    else content=liveError(`${page} is not connected to a verified live database table yet. No demonstration records are shown here.`);
    if(requestId!==window.__jufraPortalLoadRequest)return;
    panel.innerHTML=`<div class="dashboard-intro"><div><div class="section-kicker">${page==='Overview'?'OVERVIEW':'WORKSPACE'}</div><h2>${esc(page==='Overview'?'Your dashboard':page)}</h2><p class="muted">${esc(page==='Overview'?'A current view of records available to your account.':`Live ${page.toLowerCase()} from the JUFRA database.`)}</p></div><span class="date-chip">ST. MARK PARISH · JUFRA</span></div><div class="page-content-pro">${content}</div>`;
    panel.setAttribute('aria-busy','false');
    wireLivePanel(role,page);
    if(page==='Chat Room'&&window.__jufraPendingNotificationMessageId){const target=document.querySelector(`[data-chat-message=\"${window.__jufraPendingNotificationMessageId}\"]`);if(target)target.scrollIntoView({behavior:'smooth',block:'center'});window.__jufraPendingNotificationMessageId=null;}
    if(page==='Status'&&window.__jufraPendingNotificationStatusId){const target=window.__jufraPendingNotificationStatusId;window.__jufraPendingNotificationStatusId=null;if(window.__jufraStatuses?.[target])openJufraStatus(target);else notify('That status is no longer available.');}
    updateJufraNotificationBadge(currentPortalUser);
  }catch(err){if(requestId!==window.__jufraPortalLoadRequest)return;panel.setAttribute('aria-busy','false');panel.innerHTML=`<div class="dashboard-intro"><div><div class="section-kicker">DATABASE CONNECTION</div><h2>${esc(page)}</h2></div></div>${liveError(err.message||'Unable to load live records.')}`;}
}
async function renderLiveOverview(role,user,profile){
  const stat=(n,label,sub)=>`<article class="stat stat-pro"><span class="stat-icon">◈</span><b>${esc(n)}</b><span>${esc(label)}</span><small>${esc(sub)}</small></article>`;
  const adminRoles=['minister','vice','secretary'];
  const staffRoles=['minister','vice','secretary','treasurer','teacher'];
  const safeCount=async promise=>{try{return String(await promise);}catch(e){return 'Restricted';}};
  const safeRows=async promise=>{try{return await promise;}catch(e){return []}};
  const jobs={
    members:adminRoles.includes(role)?safeCount(dbCount('members',q=>q.is('archived_at',null))):Promise.resolve('—'),
    applications:adminRoles.includes(role)?safeCount(dbCount('membership_applications',q=>q.or('application_status.ilike.pending,application_status.ilike.submitted'))):Promise.resolve('—'),
    tasks:staffRoles.includes(role)?safeCount(dbCount('executive_tasks',q=>q.or(`assigned_to.eq.${user.id},created_by.eq.${user.id}`))):Promise.resolve('—'),
    meetings:staffRoles.includes(role)?safeCount(dbCount('executive_meetings')):Promise.resolve('—'),
    notices:staffRoles.includes(role)?safeCount(dbCount('executive_announcements')):Promise.resolve('—'),
    latestNotices:safeRows(dbRows('executive_announcements','id,title,message,status,published_at,created_at',q=>q.order('published_at',{ascending:false}).limit(3)))
  };
  if(adminRoles.includes(role)){
    jobs.activeMembers=safeCount(dbCount('members',q=>q.is('archived_at',null).eq('membership_status','Active')));
    jobs.otherMembers=safeCount(dbCount('members',q=>q.is('archived_at',null).in('membership_status',['Inactive','Suspended','Transferred','Graduated'])));
    jobs.attendance=safeCount(dbCount('formation_attendance'));
    jobs.completed=safeCount(dbCount('member_formation_progress',q=>q.eq('progress_status','completed')));
    jobs.upcoming=safeRows(dbRows('executive_meetings','id,title,starts_at,location',q=>q.gte('starts_at',new Date().toISOString()).order('starts_at',{ascending:true}).limit(3)));
    if(role==='minister')jobs.logs=safeRows(dbRows('member_admin_audit','id,action,created_at',q=>q.order('created_at',{ascending:false}).limit(5)));
  }
  if(role==='member')jobs.ownMember=safeRows(dbRows('members','id,membership_number,formation_stage,membership_status',q=>q.eq('profile_id',user.id).limit(1)));
  const keys=Object.keys(jobs),values=await Promise.all(Object.values(jobs));const data=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
  if(role==='member'){
    const own=(data.ownMember||[])[0]||{};
    const status=own.membership_status||'Profile pending';
    const stage=own.formation_stage||'Not assigned';
    const shortcuts=[['My Formation','Explore your formation journey','▤'],['My Results','Review your quiz results','▥'],['My Quizzes','Continue your assessments','☑'],['Chat Room','Connect with fellow members','☏']];
    const noticeCards=(data.latestNotices||[]).slice(0,3);
    return `<div class="jufra-member-overview"><div class="jufra-member-welcome"><div><h1>Welcome back!</h1><p>Grow in faith, fraternity and service.</p></div></div><section class="jufra-member-hero"><div class="jufra-member-hero-copy"><span>WALKING TOGETHER IN THE FOOTSTEPS OF ST. FRANCIS</span><h2>Your JUFRA journey continues</h2><p>Let us grow together in faith, build fraternity and serve our parish community.</p><button type="button" data-portal-page="My Formation">Explore Formation <b>›</b></button></div><img src="images/st-francis-assisi.webp" alt="Saint Francis of Assisi"></section><div class="jufra-member-stats"><article><span>✣</span><div><strong>${esc(status)}</strong><small>Membership status</small></div></article><article><span>▤</span><div><strong>${esc(stage)}</strong><small>Formation stage</small></div></article><article><span>☑</span><div><strong>My quizzes</strong><small>Assessments and progress</small></div></article><article><span>♧</span><div><strong>Community</strong><small>Stay connected</small></div></article></div><section class="jufra-member-quick"><header><h3>⚡ Quick Access</h3><button type="button" data-portal-page="Member Directory">View all <b>→</b></button></header><div class="jufra-member-shortcuts">${shortcuts.map(([page,desc,icon])=>`<button type="button" data-portal-page="${page}"><span>${icon}</span><span><strong>${page==='My Formation'?'Formation':page}</strong><small>${desc}</small></span><b>›</b></button>`).join('')}</div></section><section class="jufra-member-next"><header><h3>⚑ Your Community Updates</h3><button type="button" data-portal-page="Notifications">View notifications <b>→</b></button></header>${noticeCards.length?noticeCards.map(n=>`<article><span class="jufra-member-update-icon">✦</span><div><strong>${esc(n.title)}</strong><p>${esc(n.message||'')}</p><small>${esc(dateText(n.published_at||n.created_at))}</small></div></article>`).join(''):'<p class="jufra-member-empty">Your latest parish announcements and activities will appear here.</p>'}</section></div>`;
  }
  const stats=[];
  if(role==='member'){
    const own=data.ownMember||[];stats.push(stat(own.length?own[0].membership_status:'Not linked','Membership status',own.length?`No. ${own[0].membership_number||'Pending'}`:'Your member profile is not linked yet.'));
  }else{
    stats.push(stat(data.members,'Member records','Authorised member register'));
    stats.push(stat(data.applications,'Pending applications','Application review queue'));
  }
  stats.push(stat(data.tasks,'Tasks','Visible to your account'));
  stats.push(stat(data.meetings,'Meetings','Authorised meeting records'));
  stats.push(stat(data.notices,'Announcements','Visible notices'));
  let activitySummary='',upcomingSummary='';
  if(adminRoles.includes(role)){
    stats.push(stat(data.activeMembers,'Active members','Current active membership'));
    stats.push(stat(data.otherMembers,'Inactive / other','Inactive, suspended or completed'));
    stats.push(stat(data.attendance,'Attendance records','Recorded formation participation'));
    stats.push(stat(data.completed,'Completed formation topics','Across visible member progress'));
    const meetings=data.upcoming||[];
    upcomingSummary=meetings.length?`<section class="dash-card"><h3>Upcoming meetings</h3>${meetings.map(m=>`<p><b>${esc(m.title)}</b> · ${esc(dateText(m.starts_at))} · ${esc(m.location||'Venue to be confirmed')}</p>`).join('')}</section>`:'<section class="dash-card"><h3>Upcoming meetings</h3><p class="muted">No upcoming meetings are currently recorded.</p></section>';
    const logs=data.logs||[];activitySummary=role==='minister'&&logs.length?`<section class="dash-card"><h3>Recent administrative activity</h3>${logs.map(l=>`<p>${esc(l.action)} · ${esc(dateText(l.created_at))}</p>`).join('')}</section>`:'';
  }
  const notices=data.latestNotices||[];
  return `<div class="stat-grid stat-grid-pro">${stats.join('')}</div><section class="dash-card updates-card"><div class="dash-card-head"><div><span class="mini-label">COMMUNITY BOARD</span><h3>Latest announcements</h3></div></div>${notices.length?notices.map(n=>`<article class="update-item"><b>${esc(n.title)}</b><p>${esc(n.message||'')}</p><small>${esc(n.status||'')} · ${esc(dateText(n.published_at||n.created_at))}</small></article>`).join(''):'<p class="muted">No announcements are currently visible to this account.</p>'}</section>${upcomingSummary}${activitySummary}<p class="muted">Signed in as ${esc(profile.full_name||user.email||'JUFRA user')} · ${esc(roleNames[role]||role)}</p>`;
}
async function renderLiveApplications(role){if(!['minister','vice','secretary'].includes(role))return liveError('Your role is not authorised to view membership applications.');const rows=await dbRows('membership_applications','id,applicant_full_name,applicant_email,date_of_birth,gender,guardian_full_name,guardian_relationship,guardian_phone,guardian_alt_phone,guardian_email,application_status,review_notes,reviewed_at,created_at,guardian_consent,applicant_phone,residential_address,parish,outstation,baptism_status,first_communion_status,confirmation_status,father_name,mother_name,formation_stage',q=>q.order('created_at',{ascending:false}));if(!rows.length)return '<div class="empty-applications"><b>No membership applications</b><p>There are no applications visible to your account.</p></div>';return `<div class="application-summary"><b>${rows.filter(x=>String(x.application_status||'').toLowerCase()==='pending').length}</b><span>Pending applications · Live database</span></div><div class="application-list">${rows.map(x=>`<article class="application-card"><div class="application-card-head"><div><b>${esc(x.applicant_full_name)}</b><small>${esc(x.applicant_email||'No email')} · Submitted ${esc(dateText(x.created_at))}</small></div>${statusPill(x.application_status)}</div><p><b>Date of birth:</b> ${esc(x.date_of_birth||'—')} &nbsp; <b>Gender:</b> ${esc(x.gender||'—')}</p><p><b>Applicant phone:</b> ${esc(x.applicant_phone||'—')} · <b>Residence:</b> ${esc(x.residential_address||'—')}</p><p><b>Parish:</b> ${esc(x.parish||'—')} · <b>Outstation:</b> ${esc(x.outstation||'—')}</p><p><b>Formation stage:</b> ${esc(x.formation_stage||'—')}</p><p><b>Sacraments:</b> Baptism: ${esc(x.baptism_status||'—')} · First Communion: ${esc(x.first_communion_status||'—')} · Confirmation: ${esc(x.confirmation_status||'—')}</p><p><b>Father:</b> ${esc(x.father_name||'—')} · <b>Mother:</b> ${esc(x.mother_name||'—')}</p><p><b>Guardian / emergency contact:</b> ${esc(x.guardian_full_name||'—')} (${esc(x.guardian_relationship||'—')})</p><p><b>Contact:</b> ${esc(x.guardian_phone||'—')} · ${esc(x.guardian_email||'—')}</p><p><b>Guardian consent:</b> ${x.guardian_consent?'Recorded':'Not recorded'}</p>${x.review_notes?`<p><b>Review notes:</b> ${esc(x.review_notes)}</p>`:''}${String(x.application_status||'').toLowerCase()==='pending'&&['minister','vice'].includes(role)?`<div class="application-actions"><button class="btn btn-dark" data-app-decision="approve" data-app-id="${esc(x.id)}">Approve</button><button class="btn btn-outline" data-app-decision="reject" data-app-id="${esc(x.id)}">Reject</button></div>`:''}</article>`).join('')}</div>`;}
async function renderLiveMembers(role){
  if(!['minister','vice','secretary'].includes(role))return liveError('Your role is not authorised to access the member register.');
  const showArchived=window.__jufraShowArchived===true;
  let query=q=>q.order('full_name',{ascending:true}).limit(1000);
  query=showArchived?(q=>q.not('archived_at','is',null).order('archived_at',{ascending:false}).limit(1000)):(q=>q.is('archived_at',null).order('full_name',{ascending:true}).limit(1000));
  const memberRows=await dbRows('members','id,membership_number,full_name,date_of_birth,gender,formation_stage,membership_status,joined_on,profile_id,archived_at,archived_by,archive_reason',query);
  let linkedProfiles=[];const profileIds=memberRows.map(x=>x.profile_id).filter(Boolean);
  if(profileIds.length){try{linkedProfiles=await dbRows('profiles','id,full_name,email,phone,role',q=>q.in('id',profileIds));}catch(e){linkedProfiles=[];}try{const extras=await dbRows('profiles','id,avatar_path,community_address,contact_visible',q=>q.in('id',profileIds));const extraMap=Object.fromEntries(extras.map(p=>[p.id,p]));linkedProfiles=linkedProfiles.map(p=>({...p,...extraMap[p.id]}));}catch(e){}}
  const profileMap=Object.fromEntries(linkedProfiles.map(p=>[p.id,p]));
  const rows=memberRows.map(x=>({...x,profile_email:profileMap[x.profile_id]?.email||'',profile_phone:profileMap[x.profile_id]?.phone||'',profile_role:profileMap[x.profile_id]?.role||null,avatar_path:profileMap[x.profile_id]?.avatar_path||null,community_address:profileMap[x.profile_id]?.community_address||'',contact_visible:profileMap[x.profile_id]?.contact_visible===true}));
  window.__jufraMemberRows=rows;
  const stages=[...new Set(rows.map(x=>x.formation_stage).filter(Boolean))].sort();
  const statuses=[...new Set(rows.map(x=>x.membership_status).filter(Boolean))].sort();
  const minister=role==='minister';
  return `<div class="member-register-heading"><div><span class="mini-label">MEMBERSHIP MANAGEMENT</span><h3>${showArchived?'Archived Members':'Member Register'}</h3><p class="muted">${minister?'Minister-only editing, archiving and restoration.':'View authorised parish JUFRA membership records.'}</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${minister?`<button class="btn btn-outline" type="button" id="toggleArchivedMembers">${showArchived?'← Active register':'View archived members'}</button>`:''}<button class="btn btn-gold" type="button" data-action="register">＋ Register Member</button></div></div><div class="member-register-tools"><div class="field"><label for="memberSearch">Search members</label><input id="memberSearch" type="search" placeholder="Name, membership number, phone or email…"></div><div class="field"><label for="memberStage">Formation stage</label><select id="memberStage"><option value="">All stages</option>${stages.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div><div class="field"><label for="memberStatus">Membership status</label><select id="memberStatus"><option value="">All statuses</option>${statuses.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></div><div class="field"><label for="memberGender">Gender</label><select id="memberGender"><option value="">All genders</option><option>Male</option><option>Female</option></select></div></div>
  <div class="application-summary"><b id="memberVisibleCount">${rows.length}</b><span>${showArchived?'Archived':'Active'} member records · Live Supabase register</span></div><div id="memberRegisterResults">${memberRegisterTable(rows)}</div>`;
}
function memberRegisterTable(rows){if(!rows.length)return '<div class="empty-applications"><b>No matching members</b><p>Try changing the search or filters. No records have been removed.</p></div>';return `<div class="table-wrap"><table><thead><tr><th>Membership No.</th><th>Full name</th><th>Phone</th><th>Formation stage</th><th>Status</th><th>Joined</th><th>Record</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${esc(x.membership_number||'—')}</td><td><b>${esc(x.full_name||'—')}</b></td><td>${esc(x.profile_phone||'—')}</td><td>${esc(x.formation_stage||'—')}</td><td>${statusPill(x.membership_status)}</td><td>${esc(x.joined_on||'—')}</td><td><button class="btn btn-outline btn-small" data-member-view="${esc(x.id)}">View</button></td></tr>`).join('')}</tbody></table></div>`;}
async function ministerLinkOrCreateMemberAccount(x){
  if(authenticatedPortalRole!=='minister'||!x||x.archived_at||x.membership_status!=='Active'||x.profile_id)return notify('This action is available for active, unlinked memberships to the Minister only.');
  openModal(`<div class="section-kicker">MEMBER ACCOUNT MANAGEMENT</div><h2>Link or create login account</h2><p>Membership: <b>${esc(x.membership_number||'—')}</b> · ${esc(x.full_name||'Member')}</p><form id="ministerMemberAccountForm"><div class="field"><label for="ministerMemberAccountEmail">Member's login email</label><input id="ministerMemberAccountEmail" type="email" maxlength="254" required autocomplete="email" placeholder="member@example.com"></div><div class="field"><label for="ministerMemberAccountDelivery">Account setup code delivery</label><select id="ministerMemberAccountDelivery"><option value="email">Send setup code by email</option><option value="manual">Generate code for Minister to give privately</option></select></div><p class="muted">If an account already exists with this email, it will be linked. Otherwise, a new member login will be created. The current sign-in system also sends a verification code to the member's email, so the member must be able to access that inbox to sign in.</p><button class="btn btn-dark" id="ministerMemberAccountSubmit" type="submit">Link / Create Account</button></form><button class="text-button" id="cancelMinisterMemberAccount" type="button">Cancel</button>`);
  $('#cancelMinisterMemberAccount').onclick=closeModal;
  $('#ministerMemberAccountForm').onsubmit=async ev=>{
    ev.preventDefault();const btn=$('#ministerMemberAccountSubmit');const email=$('#ministerMemberAccountEmail').value.trim().toLowerCase();const method=$('#ministerMemberAccountDelivery').value;btn.disabled=true;btn.textContent='Linking account…';
    try{
      const {data,error}=await supabaseClient.functions.invoke('minister-manage-member-account',{body:{action:'link_or_create',member_id:x.id,email}});
      if(error)throw error;if(!data?.success||!data.profile_id)throw new Error(data?.error||'The account could not be linked.');
      const activation=await supabaseClient.functions.invoke('begin-member-activation',{body:{target_profile_id:data.profile_id,delivery_method:method}});
      if(activation.error||!activation.data?.success)throw new Error(activation.data?.error||activation.error?.message||'The account was linked, but the setup code could not be issued. Reopen this member record and retry activation.');
      closeModal();
      if(method==='email'){
        openModal(`<div class="section-kicker">ACCOUNT READY</div><h2>${data.created?'Account created':'Existing account linked'}</h2><p>The account for <b>${esc(x.full_name)}</b> is linked to <b>${esc(data.membership_number||x.membership_number)}</b>. The setup code has been sent to <b>${esc(email)}</b>.</p><p class="muted">The member must use the Activate your account option, then sign in using this email and their new password.</p><button class="btn btn-dark" id="closeLinkedAccountNotice" type="button">Done</button>`);$('#closeLinkedAccountNotice').onclick=async()=>{closeModal();await loadPortalPage('minister','Member Register');};
      }else{
        openModal(`<div class="section-kicker">ACCOUNT READY</div><h2>${data.created?'Account created':'Existing account linked'}</h2><p>Give this one-time code privately to <b>${esc(x.full_name)}</b>.</p><div class="field"><label for="linkedMemberActivationCode">8-digit setup code</label><input id="linkedMemberActivationCode" readonly value="${esc(activation.data.activation_code||'')}"></div><p class="muted">Membership: ${esc(data.membership_number||x.membership_number)} · Expires in 24 hours. The member still needs access to the email inbox for sign-in verification.</p><button class="btn btn-primary" id="copyLinkedMemberActivationCode" type="button">Copy code</button> <button class="btn btn-dark" id="closeLinkedMemberActivationCode" type="button">Done</button>`);
        $('#copyLinkedMemberActivationCode').onclick=async()=>{try{await navigator.clipboard.writeText(activation.data.activation_code);notify('Activation code copied.');}catch(e){$('#linkedMemberActivationCode').select();notify('Select and copy the code.');}};
        $('#closeLinkedMemberActivationCode').onclick=async()=>{closeModal();await loadPortalPage('minister','Member Register');};
      }
    }catch(err){notify(err?.message||'Unable to link or create this account.');btn.disabled=false;btn.textContent='Try again';}
  };
}
async function beginMemberActivation(x,method){
  if(authenticatedPortalRole!=='minister'||!x?.profile_id||x.archived_at||x.membership_status!=='Active')return notify('Only the Minister can activate an active, linked member account.');
  if(method==='email'&&!x.profile_email)return notify('This member has no registered email address. Use manual activation instead.');
  const label=method==='email'?'send an account setup email to '+x.profile_email:'generate a manual activation code for '+(x.full_name||'this member');
  if(!confirm(`Are you sure you want to ${label}? Any previous unused activation code will be invalidated.`))return;
  const button=document.getElementById(method==='email'?'sendMemberActivationEmail':'manualMemberActivation');
  if(button){button.disabled=true;button.textContent=method==='email'?'Sending…':'Generating…';}
  try{
    const {data,error}=await supabaseClient.functions.invoke('begin-member-activation',{body:{target_profile_id:x.profile_id,delivery_method:method}});
    if(error)throw error;if(!data?.success)throw new Error(data?.error||'The activation request was not completed.');
    if(method==='email'){
      openModal(`<div class="section-kicker">ACCOUNT INVITATION</div><h2>Email invitation sent</h2><p>The account setup code has been sent to <b>${esc(x.profile_email)}</b>.</p><p>Ask the member to open the JUFRA sign-in screen, choose <b>Activate your account</b>, and enter their membership number and the code in the email.</p><p class="muted">The code expires in 24 hours. Sending another invitation invalidates this code.</p><button class="btn btn-dark" id="closeActivationNotice" type="button">Done</button>`);
      $('#closeActivationNotice').onclick=closeModal;
    }else{
      openModal(`<div class="section-kicker">MANUAL ACCOUNT ACTIVATION</div><h2>One-time code generated</h2><p>Give this code directly to <b>${esc(x.full_name||'the member')}</b>. Do not post it in a group or public chat.</p><div class="field"><label for="manualActivationCodeValue">8-digit activation code</label><input id="manualActivationCodeValue" readonly value="${esc(data.activation_code||'')}"></div><p class="muted">Membership: ${esc(data.membership_number||x.membership_number||'—')} · Expires in 24 hours · Single use.</p><button class="btn btn-primary" id="copyManualActivationCode" type="button">Copy activation code</button> <button class="btn btn-dark" id="closeManualActivationCode" type="button">Done</button>`);
      $('#copyManualActivationCode').onclick=async()=>{try{await navigator.clipboard.writeText(data.activation_code);notify('Activation code copied.');}catch(e){$('#manualActivationCodeValue').select();notify('Select and copy the code.');}};
      $('#closeManualActivationCode').onclick=closeModal;
    }
  }catch(err){notify(err?.message||'Unable to start member activation.');if(button){button.disabled=false;button.textContent=method==='email'?'Try sending again':'Try again';}}
}
async function issueMemberTemporaryPassword(x){
  if(!['minister','vice'].includes(authenticatedPortalRole)||!x?.profile_id||x.archived_at||x.membership_status!=='Active')return notify('Only the Minister or Vice Minister can issue a temporary password to an active, linked member.');
  if(!confirm(`Issue a new temporary password for ${x.full_name||'this member'}? Any previous temporary password will stop working.`))return;
  const button=$('#issueMemberTemporaryPassword');if(button){button.disabled=true;button.textContent='Generating…';}
  try{
    const {data,error}=await supabaseClient.functions.invoke('issue-member-temp-password',{body:{target_profile_id:x.profile_id}});
    if(error)throw error;if(!data?.success||!data?.temporary_password)throw new Error(data?.error||'The temporary password was not issued.');
    openModal(`<div class="section-kicker">SECURE MEMBER ACCOUNT ACCESS</div><h2>Temporary password issued</h2><p>Give this password privately to <b>${esc(x.full_name||'the member')}</b>. It will be displayed only now.</p><div class="field"><label for="issuedMemberTemporaryPassword">Temporary password</label><input id="issuedMemberTemporaryPassword" type="text" readonly value="${esc(data.temporary_password)}" autocomplete="off"></div><p class="muted">The member must sign in with their registered email and this password, complete email verification, then create a new permanent password before entering the portal. This password expires after 24 hours and is single-use.</p><button class="btn btn-primary" id="copyIssuedMemberTemporaryPassword" type="button">Copy temporary password</button> <button class="btn btn-dark" id="closeIssuedMemberTemporaryPassword" type="button">Done</button>`);
    $('#copyIssuedMemberTemporaryPassword').onclick=async()=>{try{await navigator.clipboard.writeText(data.temporary_password);notify('Temporary password copied.');}catch(e){$('#issuedMemberTemporaryPassword').select();notify('Select and copy the password.');}};
    $('#closeIssuedMemberTemporaryPassword').onclick=closeModal;
  }catch(err){notify(err?.message||'Unable to issue the temporary password.');if(button){button.disabled=false;button.textContent='Issue / Resend Temporary Password';}}
}
async function showMemberRecord(id){
  const x=(window.__jufraMemberRows||[]).find(r=>r.id===id);if(!x)return;
  const minister=authenticatedPortalRole==='minister';
  const canManageAccount=['minister','vice'].includes(authenticatedPortalRole)&&!!x.profile_id&&!x.archived_at&&x.membership_status==='Active';
  const controls=minister?(x.archived_at?`<button class="btn btn-gold" id="restoreMemberRecord">Restore member</button>`:`<button class="btn btn-gold" id="editMemberRecord">Edit member</button> <button class="btn btn-outline" id="archiveMemberRecord">Archive member</button>`):'';
  let photo='';if(x.avatar_path){try{const url=await signedCommunityUrl(x.avatar_path);photo=`<img src="${esc(url)}" alt="${esc(x.full_name)} profile photo" class="member-profile-photo">`;}catch(e){}}
  let attendanceRows=[],progressRows=[],taskRows=[];try{attendanceRows=await dbRows('formation_attendance','id,session_id,attendance_status,recorded_at',q=>q.eq('member_id',x.id).order('recorded_at',{ascending:false}).limit(8));}catch(e){}try{progressRows=await dbRows('member_formation_progress','id,topic,progress_status,last_reviewed,assessment',q=>q.eq('member_id',x.id).order('updated_at',{ascending:false}).limit(8));}catch(e){}if(x.profile_id)try{taskRows=await dbRows('executive_tasks','id,title,status,due_at',q=>q.eq('assigned_to',x.profile_id).order('created_at',{ascending:false}).limit(8));}catch(e){}
  let sessionRows=[];if(attendanceRows.length)try{sessionRows=await dbRows('formation_sessions','id,title,session_date',q=>q.in('id',attendanceRows.map(a=>a.session_id).filter(Boolean)));}catch(e){}const sessionMap=Object.fromEntries(sessionRows.map(a=>[a.id,a]));
  const historyHtml=`<hr><h3>Attendance history</h3>${attendanceRows.length?attendanceRows.map(a=>`<p>${esc(sessionMap[a.session_id]?.title||'Formation session')} · ${esc(sessionMap[a.session_id]?.session_date||dateText(a.recorded_at))} · ${esc(a.attendance_status)}</p>`).join(''):'<p class="muted">No attendance history available.</p>'}<h3>Formation progress</h3>${progressRows.length?progressRows.map(a=>`<p>${esc(a.topic||'Formation topic')} · ${esc(a.progress_status||'—')} · ${esc(a.last_reviewed||'')}</p>`).join(''):'<p class="muted">No formation progress records available.</p>'}<h3>Responsibilities</h3>${taskRows.length?taskRows.map(a=>`<p>${esc(a.title)} · ${esc(a.status||'—')} · ${esc(a.due_at?dateText(a.due_at):'No due date')}</p>`).join(''):'<p class="muted">No assigned responsibilities available.</p>'}`;
  openModal(`<div class="section-kicker">MEMBER REGISTER · RECORD</div><div class="member-record-identity">${photo}<div><h2>${esc(x.full_name||'Member')}</h2><p class="muted">${esc(x.profile_email||'Email not available')}</p></div></div><div class="member-detail-grid"><p><b>Membership number</b><span>${esc(x.membership_number||'—')}</span></p><p><b>Membership status</b><span>${esc(x.membership_status||'—')}</span></p><p><b>Leadership position</b><span>${esc(roleNames[uiRoleFromDatabase(x.profile_role)]||x.profile_role||'Member')}</span></p><p><b>Phone number</b><span>${esc(x.profile_phone||'—')}</span></p><p><b>Community / Address</b><span>${esc(x.community_address||'—')}</span></p><p><b>Contact visibility</b><span>${x.contact_visible?'Visible to members':'Private'}</span></p><p><b>Date of birth</b><span>${esc(x.date_of_birth||'—')}</span></p><p><b>Gender</b><span>${esc(x.gender||'—')}</span></p><p><b>Formation stage</b><span>${esc(x.formation_stage||'—')}</span></p><p><b>Joined</b><span>${esc(x.joined_on||'—')}</span></p>${x.archived_at?`<p><b>Archived on</b><span>${esc(dateText(x.archived_at))}</span></p><p><b>Archive reason</b><span>${esc(x.archive_reason||'—')}</span></p>`:''}</div><p class="muted">${x.archived_at?'This record is archived. Its linked login account and historical records have not been deleted.':'Personal details are visible only to authorised leaders under the existing database access rules.'}</p>${historyHtml}${controls}${minister&&!x.archived_at&&x.membership_status==='Active'&&!x.profile_id?`<div class="member-activation-actions"><p class="muted">No login account is linked to this membership yet.</p><button class="btn btn-primary" type="button" id="linkCreateMemberAccount">Link / Create Member Account</button></div>`:''}${canManageAccount?`<div class="member-activation-actions"><h3>Account access</h3><button class="btn btn-primary" type="button" id="issueMemberTemporaryPassword">Issue / Resend Temporary Password</button><button class="btn btn-outline" type="button" id="sendMemberActivationEmail">Send / Resend Account Setup Email</button><button class="btn btn-outline" type="button" id="manualMemberActivation">Activate Manually</button><p class="muted">The temporary password is shown once. The member must verify their email and create a private permanent password before portal access.</p></div>`:''}<button class="btn btn-dark" id="memberDetailClose">Close</button>`);
  $('#memberDetailClose').onclick=closeModal;
  $('#editMemberRecord')?.addEventListener('click',()=>editMemberRecord(x));
  $('#archiveMemberRecord')?.addEventListener('click',()=>archiveMemberRecord(x));
  $('#restoreMemberRecord')?.addEventListener('click',()=>restoreMemberRecord(x));
  $('#linkCreateMemberAccount')?.addEventListener('click',()=>ministerLinkOrCreateMemberAccount(x));
  $('#issueMemberTemporaryPassword')?.addEventListener('click',()=>issueMemberTemporaryPassword(x));
  $('#sendMemberActivationEmail')?.addEventListener('click',()=>beginMemberActivation(x,'email'));
  $('#manualMemberActivation')?.addEventListener('click',()=>beginMemberActivation(x,'manual'));
}
function memberRpcError(error){const message=error?.message||'The member record could not be saved.';if(message.includes('23505')||message.toLowerCase().includes('already assigned'))return 'That membership number is already assigned to another member.';return message;}
function editMemberRecord(x){
  if(authenticatedPortalRole!=='minister'){notify('Only the Minister can edit member records.');return;}
  openModal(`<div class="section-kicker">MINISTER · MEMBER MANAGEMENT</div><h2>Edit member record</h2><form id="memberEditForm"><div class="field"><label for="editMembershipNumber">Membership number</label><input id="editMembershipNumber" maxlength="60" value="${esc(x.membership_number||'')}"></div><div class="field"><label for="editMemberName">Full name</label><input id="editMemberName" maxlength="120" minlength="2" required value="${esc(x.full_name||'')}"></div><div class="field"><label for="editMemberDob">Date of birth</label><input id="editMemberDob" type="date" value="${esc(x.date_of_birth||'')}"></div><div class="field"><label for="editMemberGender">Gender</label><select id="editMemberGender"><option value="">Not specified</option><option value="Male" ${x.gender==='Male'?'selected':''}>Male</option><option value="Female" ${x.gender==='Female'?'selected':''}>Female</option></select></div><div class="field"><label for="editMemberStage">Formation stage</label><input id="editMemberStage" maxlength="100" value="${esc(x.formation_stage||'')}"></div><div class="field"><label for="editMemberStatus">Membership status</label><select id="editMemberStatus">${['Pending','Active','Inactive','Suspended','Transferred','Graduated'].map(v=>`<option value="${v}" ${x.membership_status===v?'selected':''}>${v}</option>`).join('')}</select></div><div class="field"><label for="editMemberJoined">Joined on</label><input id="editMemberJoined" type="date" value="${esc(x.joined_on||'')}"></div>${x.profile_id?`<div class="field"><label for="editMemberPhone">Phone number</label><input id="editMemberPhone" type="tel" maxlength="30" value="${esc(x.profile_phone||'')}"></div><div class="field"><label for="editMemberAddress">Community / Address</label><input id="editMemberAddress" maxlength="200" value="${esc(x.community_address||'')}"></div>`:''}<p class="muted">Email changes are completed by the member through My Profile and require email confirmation.</p><button class="btn btn-dark" id="saveMemberRecord" type="submit">Save member changes</button></form>`);
  $('#memberEditForm').onsubmit=async e=>{e.preventDefault();const btn=$('#saveMemberRecord');const name=$('#editMemberName').value.trim();if(name.length<2){notify('Enter a full name with at least 2 characters.');return;}btn.disabled=true;btn.textContent='Saving…';try{
    const phone=$('#editMemberPhone')?.value.trim()||null;if(phone&&!/^[+0-9() .-]{7,30}$/.test(phone))throw new Error('Enter a valid phone number.');
    const args={p_member_id:x.id,p_membership_number:$('#editMembershipNumber').value.trim()||null,p_full_name:name,p_date_of_birth:$('#editMemberDob').value||null,p_gender:$('#editMemberGender').value||null,p_formation_stage:$('#editMemberStage').value.trim()||null,p_membership_status:$('#editMemberStatus').value,p_joined_on:$('#editMemberJoined').value||null,p_phone:phone,p_community_address:$('#editMemberAddress')?.value.trim()||null};
    if(!confirm(`Save the updated details for ${name}?`)){btn.disabled=false;btn.textContent='Save member changes';return;}
    const {data,error}=await supabaseClient.rpc('jufra_update_member_full',args);if(error)throw error;if(data?.success!==true)throw new Error(data?.error||'The database did not confirm the update.');
    closeModal();notify('Member record updated successfully.');await loadPortalPage('minister','Member Register');
  }catch(err){notify(memberRpcError(err));btn.disabled=false;btn.textContent='Try again';}};
}
function archiveMemberRecord(x){
  if(authenticatedPortalRole!=='minister'){notify('Only the Minister can archive member records.');return;}
  openModal(`<div class="section-kicker">SAFE MEMBER ARCHIVING</div><h2>Archive ${esc(x.full_name||'this member')}?</h2><p>This hides the member from the active register. It does <b>not</b> delete their login account, attendance, quiz attempts or formation history. You can restore the record later.</p><form id="archiveMemberForm"><div class="field"><label for="archiveMemberReason">Reason (optional)</label><textarea id="archiveMemberReason" rows="3" maxlength="500" placeholder="Reason for archiving this record"></textarea></div><button class="btn btn-dark" id="confirmArchiveMember" type="submit">Confirm archive</button></form>`);
  $('#archiveMemberForm').onsubmit=async e=>{e.preventDefault();const btn=$('#confirmArchiveMember');btn.disabled=true;btn.textContent='Archiving…';try{const {data,error}=await supabaseClient.rpc('jufra_archive_member',{p_member_id:x.id,p_reason:$('#archiveMemberReason').value.trim()||null});if(error)throw error;if(data?.success!==true)throw new Error(data?.error||'The database did not confirm archiving.');closeModal();notify('Member safely archived.');await loadPortalPage('minister','Member Register');}catch(err){notify(memberRpcError(err));btn.disabled=false;btn.textContent='Try again';}};
}
async function restoreMemberRecord(x){
  if(authenticatedPortalRole!=='minister'){notify('Only the Minister can restore member records.');return;}
  if(!confirm(`Restore ${x.full_name||'this member'} to the active Member Register?`))return;
  try{const {data,error}=await supabaseClient.rpc('jufra_restore_member',{p_member_id:x.id});if(error)throw error;if(data?.success!==true)throw new Error(data?.error||'The database did not confirm restoration.');closeModal();notify('Member restored to the active register.');window.__jufraShowArchived=true;await loadPortalPage('minister','Member Register');}catch(err){notify(memberRpcError(err));}
}

async function renderLiveBoard(role){
  const rows=await dbRows('executive_board','id,position_key,full_name,biography,photo_path,display_order',q=>q.order('display_order',{ascending:true}));
  const cards=await Promise.all(rows.map(async x=>{let photo='';if(x.photo_path){try{const {data,error}=await supabaseClient.storage.from('executive-board-photos').createSignedUrl(x.photo_path,3600);if(!error)photo=data?.signedUrl||'';}catch(e){}}
    const pos=String(x.position_key||'').replaceAll('_',' ');
    return `<article class="leader-card"><div class="leader-photo">${photo?`<img src="${esc(photo)}" alt="${esc(x.full_name)}" loading="lazy">`:'<span aria-label="No photograph available">✧</span>'}</div><div class="leader-copy"><span class="mini-label">${esc(pos)}</span><h3>${esc(x.full_name||'Position vacant')}</h3><p>${esc(x.biography||'Biography not yet provided.')}</p>${role==='minister'?`<button class="btn btn-outline btn-small" data-leader-edit="${esc(x.id)}">Edit details</button>`:''}</div></article>`;
  }));
  return `${role==='minister'?'<div class="leader-admin-note">As Minister, you can update the existing leadership profiles and upload official photographs.</div>':''}${rows.length?`<div class="leader-grid">${cards.join('')}</div>`:'<div class="empty-applications"><b>No leadership team entries</b><p>No executive positions have been added yet.</p></div>'}`;
}
async function editLeader(id){if(authenticatedPortalRole!=='minister'){notify('Only the Minister can edit the leadership team.');return;}const rows=await dbRows('executive_board','id,position_key,full_name,biography,photo_path',q=>q.eq('id',id).limit(1));const x=rows[0];if(!x)return;openModal(`<div class="section-kicker">LEADERSHIP TEAM</div><h2>Edit leadership profile</h2><form id="leaderEditForm"><div class="field"><label>Position</label><input value="${esc(String(x.position_key||'').replaceAll('_',' '))}" disabled></div><div class="field"><label for="leaderFullName">Full name</label><input id="leaderFullName" maxlength="120" required value="${esc(x.full_name||'')}"></div><div class="field"><label for="leaderBiography">Biography</label><textarea id="leaderBiography" rows="4" maxlength="1200">${esc(x.biography||'')}</textarea></div><div class="field"><label for="leaderPhoto">Official photograph (optional)</label><input id="leaderPhoto" type="file" accept="image/jpeg,image/png,image/webp"><small class="muted">JPG, PNG or WebP · up to 5 MB. The photo remains in the private executive bucket.</small></div><button class="btn btn-dark" id="saveLeaderProfile" type="submit">Save changes</button></form>`);
  $('#leaderEditForm').onsubmit=async e=>{e.preventDefault();const btn=$('#saveLeaderProfile');btn.disabled=true;btn.textContent='Saving…';try{let photoPath=x.photo_path||null;const file=$('#leaderPhoto').files[0];if(file){if(file.size>5*1024*1024)throw new Error('Choose an image smaller than 5 MB.');if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Use a JPG, PNG or WebP image.');const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';const path=`${x.position_key}/${crypto.randomUUID()}.${ext}`;const {error:uploadError}=await supabaseClient.storage.from('executive-board-photos').upload(path,file,{contentType:file.type,upsert:false});if(uploadError)throw uploadError;photoPath=path;}
    const {error}=await supabaseClient.from('executive_board').update({full_name:$('#leaderFullName').value.trim(),biography:$('#leaderBiography').value.trim(),photo_path:photoPath,updated_by:currentPortalUser.id}).eq('id',id);if(error)throw error;closeModal();notify('Leadership profile updated.');await loadPortalPage('minister','Leadership Team');
  }catch(err){notify(err.message||'Could not save the leadership profile.');btn.disabled=false;btn.textContent='Try again';}};
}
async function renderLiveTasks(role,user,page){let q=supabaseClient.from('executive_tasks').select('id,title,description,assigned_to,assigned_role,priority,status,due_at,created_by,created_at').order('created_at',{ascending:false});if(page==='My Responsibilities')q=q.eq('assigned_to',user.id);else if(role!=='minister')q=q.or(`assigned_to.eq.${user.id},created_by.eq.${user.id}`);const {data,error}=await q;if(error)throw error;const rows=data||[];if(!rows.length)return '<div class="empty-applications"><b>No tasks found</b><p>No task records are currently visible to your account.</p></div>';return htmlTable(['Task','Assigned role','Priority','Status','Due'],rows.map(x=>[esc(x.title),esc(x.assigned_role||'—'),esc(x.priority||'—'),statusPill(x.status),esc(dateText(x.due_at))]));}
async function renderLiveMeetings(role){
  if(!['minister','vice','secretary'].includes(role))return liveError('Your role is not authorised to view meeting records.');
  const rows=await dbRows('executive_meetings','id,title,description,meeting_type,location,starts_at,ends_at,status',q=>q.order('starts_at',{ascending:false}).limit(150));
  const ids=rows.map(x=>x.id);let details=[];
  if(ids.length){try{details=await dbRows('executive_meeting_records','meeting_id,agenda,minutes,attendance,resolutions,updated_at',q=>q.in('meeting_id',ids));}catch(err){console.warn('Meeting detail records are not installed yet:',err.message);}}
  const detailById=Object.fromEntries(details.map(x=>[x.meeting_id,x]));
  const now=Date.now(),upcoming=rows.filter(x=>new Date(x.starts_at).getTime()>=now&&!['cancelled','completed'].includes(String(x.status||'').toLowerCase())).length;
  const completed=rows.filter(x=>String(x.status||'').toLowerCase()==='completed').length;
  const pending=rows.filter(x=>!detailById[x.id]?.minutes).length;
  const cards=rows.map(x=>{const d=detailById[x.id]||{},status=String(x.status||'Scheduled');return `<article class="meeting-record-card">
    <div class="meeting-card-top"><div><span class="meeting-type-label">${esc(x.meeting_type||'JUFRA MEETING')}</span><h3>${esc(x.title||'Untitled meeting')}</h3></div><span class="meeting-status meeting-status-${esc(status.toLowerCase().replace(/[^a-z]+/g,'-'))}">${esc(status)}</span></div>
    <p class="meeting-description">${esc(x.description||'No meeting description added.')}</p>
    <div class="meeting-meta"><span>◷ ${esc(dateText(x.starts_at))}${x.ends_at?' – '+esc(new Date(x.ends_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})):''}</span><span>⌖ ${esc(x.location||'Venue to be confirmed')}</span></div>
    <div class="meeting-completeness"><span>${d.agenda?'Agenda saved':'Agenda pending'}</span><span>${d.minutes?'Minutes saved':'Minutes pending'}</span><span>${Array.isArray(d.attendance)?d.attendance.length:0} attendance entries</span></div>
    <div class="meeting-actions"><button class="btn btn-outline" type="button" data-meeting-edit="${esc(x.id)}">Edit meeting</button><button class="btn btn-gold" type="button" data-meeting-record="${esc(x.id)}">Agenda &amp; minutes</button></div>
  </article>`;}).join('');
  return `<section class="meeting-page">
    <div class="meeting-hero"><div><span class="mini-label">ST. MARK PARISH · JUFRA MANYAMA</span><h2>Meeting Records</h2><p>Plan gatherings, keep clear minutes, record attendance and follow up on resolutions.</p></div><button class="btn btn-gold meeting-create" type="button" id="meetingCreate">＋ Schedule a meeting</button></div>
    <div class="meeting-stat-grid"><article><span class="meeting-stat-icon">▤</span><b>${rows.length}</b><small>Total meetings</small></article><article><span class="meeting-stat-icon">◷</span><b>${upcoming}</b><small>Upcoming meetings</small></article><article><span class="meeting-stat-icon">✓</span><b>${completed}</b><small>Completed meetings</small></article><article><span class="meeting-stat-icon">✎</span><b>${pending}</b><small>Minutes pending</small></article></div>
    <div class="meeting-section-heading"><div><span class="mini-label">OFFICIAL RECORDS</span><h3>Meetings &amp; follow-up</h3></div><button type="button" class="btn btn-outline" id="meetingRefresh">↻ Refresh</button></div>
    ${cards?`<div class="meeting-record-grid">${cards}</div>`:'<div class="meeting-empty"><span>✣</span><h3>No meetings recorded yet</h3><p>Schedule the first JUFRA meeting to begin keeping an official record.</p><button class="btn btn-gold" type="button" id="meetingCreateEmpty">Schedule your first meeting</button></div>'}
    <p class="meeting-footnote">Meeting records are visible to authorised JUFRA leadership. Agenda, minutes, attendance and resolutions are saved separately from the meeting schedule.</p>
  </section>`;
}
function openMeetingEditor(meeting=null){
  const x=meeting||{},localDate=x.starts_at?new Date(x.starts_at):null,localEnd=x.ends_at?new Date(x.ends_at):null;
  const toLocal=v=>v&&!Number.isNaN(v.getTime())?new Date(v.getTime()-v.getTimezoneOffset()*60000).toISOString().slice(0,16):'';
  openModal(`<div class="meeting-editor"><span class="mini-label">JUFRA MANYAMA · MEETING PLANNER</span><h2>${x.id?'Edit meeting':'Schedule a meeting'}</h2><p class="muted">Add the essential details for this parish JUFRA gathering.</p><form id="meetingScheduleForm" data-meeting-id="${esc(x.id||'')}">
    <div class="field"><label for="meetingTitle">Meeting title</label><input id="meetingTitle" name="title" required maxlength="160" value="${esc(x.title||'')}" placeholder="e.g. Monthly Executive Meeting"></div>
    <div class="form-grid"><div class="field"><label for="meetingType">Meeting type</label><select id="meetingType" name="meeting_type"><option ${x.meeting_type==='Executive'?'selected':''}>Executive</option><option ${x.meeting_type==='General'?'selected':''}>General</option><option ${x.meeting_type==='Formation'?'selected':''}>Formation</option><option ${x.meeting_type==='Planning'?'selected':''}>Planning</option><option ${x.meeting_type==='Special'?'selected':''}>Special</option></select></div><div class="field"><label for="meetingStatus">Status</label><select id="meetingStatus" name="status">${['Scheduled','Completed','Cancelled'].map(v=>`<option ${String(x.status||'Scheduled').toLowerCase()===v.toLowerCase()?'selected':''}>${v}</option>`).join('')}</select></div></div>
    <div class="field"><label for="meetingDescription">Purpose / description</label><textarea id="meetingDescription" name="description" rows="3" maxlength="1200" placeholder="What is this meeting about?">${esc(x.description||'')}</textarea></div>
    <div class="field"><label for="meetingLocation">Venue</label><input id="meetingLocation" name="location" maxlength="180" value="${esc(x.location||'')}" placeholder="e.g. St. Mark Parish Hall"></div>
    <div class="form-grid"><div class="field"><label for="meetingStarts">Date &amp; start time</label><input id="meetingStarts" name="starts_at" type="datetime-local" required value="${esc(toLocal(localDate))}"></div><div class="field"><label for="meetingEnds">End time (optional)</label><input id="meetingEnds" name="ends_at" type="datetime-local" value="${esc(toLocal(localEnd))}"></div></div>
    <div class="meeting-editor-actions"><button type="button" class="btn btn-outline" data-action="close">Cancel</button><button class="btn btn-gold" type="submit">${x.id?'Save meeting changes':'Save meeting'}</button></div></form></div>`);
  $('#meetingScheduleForm')?.addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,fd=new FormData(form),button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='Saving…';const payload={title:String(fd.get('title')||'').trim(),description:String(fd.get('description')||'').trim()||null,meeting_type:String(fd.get('meeting_type')||'General'),location:String(fd.get('location')||'').trim()||null,starts_at:new Date(fd.get('starts_at')).toISOString(),ends_at:fd.get('ends_at')?new Date(fd.get('ends_at')).toISOString():null,status:String(fd.get('status')||'Scheduled')};try{if(payload.ends_at&&new Date(payload.ends_at)<new Date(payload.starts_at))throw new Error('End time must be after the start time.');const result=form.dataset.meetingId?await supabaseClient.from('executive_meetings').update(payload).eq('id',form.dataset.meetingId):await supabaseClient.from('executive_meetings').insert(payload);if(result.error)throw result.error;closeModal();notify(form.dataset.meetingId?'Meeting updated.':'Meeting scheduled.');await loadPortalPage(authenticatedPortalRole,'Meeting Records');}catch(err){notify(err.message||'Could not save this meeting.');button.disabled=false;button.textContent=form.dataset.meetingId?'Save meeting changes':'Save meeting';}});
}
async function openMeetingRecordEditor(id){
  const found=await dbRows('executive_meetings','id,title,description,meeting_type,location,starts_at,ends_at,status',q=>q.eq('id',id).limit(1));const meeting=found[0];if(!meeting){notify('This meeting could not be found.');return;}
  let d={};try{const rows=await dbRows('executive_meeting_records','meeting_id,agenda,minutes,attendance,resolutions',q=>q.eq('meeting_id',id).limit(1));d=rows[0]||{};}catch(err){notify('Apply the Meeting Records database update before saving minutes.');return;}
  const attendance=Array.isArray(d.attendance)?d.attendance.map(a=>typeof a==='string'?a:(a.name||'')).join('\n'):'';
  openModal(`<div class="meeting-editor"><span class="mini-label">OFFICIAL MEETING FILE</span><h2>${esc(meeting.title)}</h2><p class="muted">${esc(dateText(meeting.starts_at))} · ${esc(meeting.location||'Venue not specified')}</p><form id="meetingDetailsForm" data-meeting-id="${esc(id)}">
    <div class="field"><label for="meetingAgenda">Agenda</label><textarea id="meetingAgenda" name="agenda" rows="5" maxlength="12000" placeholder="List the agenda items, one per line…">${esc(d.agenda||'')}</textarea></div>
    <div class="field"><label for="meetingMinutes">Meeting minutes</label><textarea id="meetingMinutes" name="minutes" rows="7" maxlength="20000" placeholder="Record the discussion and key points…">${esc(d.minutes||'')}</textarea></div>
    <div class="field"><label for="meetingAttendance">Attendance register</label><textarea id="meetingAttendance" name="attendance" rows="5" maxlength="8000" placeholder="Enter one attendee name per line…">${esc(attendance)}</textarea><small class="muted">One name per line. Names are stored as an attendance register.</small></div>
    <div class="field"><label for="meetingResolutions">Resolutions &amp; action points</label><textarea id="meetingResolutions" name="resolutions" rows="5" maxlength="12000" placeholder="Record decisions, responsible persons and due dates…">${esc(d.resolutions||'')}</textarea></div>
    <div class="meeting-editor-actions"><button type="button" class="btn btn-outline" data-action="close">Close</button><button class="btn btn-gold" type="submit">Save meeting record</button></div></form></div>`);
  $('#meetingDetailsForm')?.addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,fd=new FormData(form),button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='Saving record…';const attendance=String(fd.get('attendance')||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(name=>({name}));const payload={meeting_id:id,agenda:String(fd.get('agenda')||'').trim()||null,minutes:String(fd.get('minutes')||'').trim()||null,attendance,resolutions:String(fd.get('resolutions')||'').trim()||null,updated_by:currentPortalUser.id,updated_at:new Date().toISOString()};try{const {error}=await supabaseClient.from('executive_meeting_records').upsert(payload,{onConflict:'meeting_id'});if(error)throw error;closeModal();notify('Agenda, minutes, attendance and resolutions saved.');await loadPortalPage(authenticatedPortalRole,'Meeting Records');}catch(err){notify(err.message||'Could not save the meeting record.');button.disabled=false;button.textContent='Save meeting record';}});
}
const ANNOUNCEMENT_PUBLISH_ROLES=['minister','vice','secretary','teacher','treasurer'];
function canPublishAnnouncements(role){return ANNOUNCEMENT_PUBLISH_ROLES.includes(uiRoleFromDatabase(role));}
async function renderLiveAnnouncements(role){
  const rows=await dbRows('executive_announcements','id,title,message,status,published_at,created_at,created_by,category,priority,is_pinned,expires_at,attachment_url,attachment_name',q=>q.order('is_pinned',{ascending:false}).order('published_at',{ascending:false}).limit(150));
  const now=Date.now();
  const visible=rows.filter(x=>(['published','active','approved'].includes(String(x.status||'').toLowerCase()))&&(!x.expires_at||new Date(x.expires_at).getTime()>now));
  const canManage=canPublishAnnouncements(role);
  const canEditRow=x=>['minister','vice'].includes(uiRoleFromDatabase(role))||x.created_by===currentPortalUser?.id;
  const pinned=visible.find(x=>x.is_pinned);
  const feed=visible.filter(x=>!pinned||x.id!==pinned.id);
  const categoryList=['All','General','Meetings','Formation','Events','Important','Emergency'];
  const categoryIcon={General:'📣',Meetings:'📅',Formation:'📖',Events:'🎉',Important:'⭐',Emergency:'🚨'};
  const card=x=>{
    const category=x.category||'General';
    const priority=String(x.priority||'normal').toLowerCase();
    const attachment=x.attachment_url?`<a class="announcement-attachment" href="${esc(x.attachment_url)}" target="_blank" rel="noopener">📎 ${esc(x.attachment_name||'Open attachment')}</a>`:'';
    const edit=canManage&&canEditRow(x)?`<button class="btn btn-outline btn-small" type="button" data-announcement-edit="${esc(x.id)}">Edit</button>`:'';
    return `<article class="hybrid-announcement-card ${priority==='urgent'?'is-urgent':''}" data-announcement-card data-category="${esc(category.toLowerCase())}" data-search="${esc((x.title+' '+(x.message||'')+' '+category).toLowerCase())}">
      <div class="hybrid-card-top"><span class="hybrid-category-tag">${esc(categoryIcon[category]||'📣')} ${esc(category)}</span><span class="hybrid-date">${esc(dateText(x.published_at||x.created_at))}</span></div>
      <h3>${esc(x.title)}</h3><p class="hybrid-card-excerpt">${esc(x.message||'')}</p>
      <div class="hybrid-card-bottom"><span class="hybrid-priority ${priority==='urgent'?'priority-urgent':priority==='important'?'priority-important':''}">${priority==='urgent'?'Urgent':priority==='important'?'Important':'Community notice'}</span><div class="hybrid-card-actions"><button class="btn btn-dark btn-small" type="button" data-announcement-open="${esc(x.id)}">Read announcement <span aria-hidden="true">→</span></button>${edit}</div></div>${attachment}
    </article>`;
  };
  let html=`<section class="announcements-page">
    <header class="announcements-hero"><div class="announcements-hero-mark" aria-hidden="true">✦</div><div class="announcements-hero-copy"><span class="mini-label">ST. MARK PARISH · JUFRA MANYAMA</span><h2>Announcements</h2><p>Stay informed. Stay connected. Grow together.</p></div><div class="announcements-hero-side"><span class="announcements-live-dot"></span><span>Community noticeboard</span></div></header>
    ${canManage?`<section class="announcement-leader-tools"><div><span class="mini-label">LEADERSHIP COMMUNICATION</span><h3>Announcement workspace</h3><p>Share official updates with the JUFRA community.</p></div><button class="btn btn-gold" type="button" data-announcement-new>＋ Create announcement</button></section>`:''}
    ${pinned?`<section class="announcement-official"><div class="official-label"><span>📌</span> PINNED OFFICIAL NOTICE <span class="official-line"></span></div><div class="official-content"><div><span class="hybrid-category-tag">${esc(categoryIcon[pinned.category]||'📣')} ${esc(pinned.category||'General')}</span><h3>${esc(pinned.title)}</h3><p>${esc(pinned.message||'')}</p><small>Published ${esc(dateText(pinned.published_at||pinned.created_at))}</small></div><button class="btn btn-gold" type="button" data-announcement-open="${esc(pinned.id)}">View full notice →</button></div></section>`:''}
    <section class="announcement-feed-section"><div class="announcement-feed-heading"><div><span class="mini-label">THE COMMUNITY BULLETIN</span><h3>Latest updates</h3><p>News, reminders and official notices from your JUFRA leadership.</p></div><span class="announcement-total">${visible.length} ${visible.length===1?'notice':'notices'}</span></div>
      <div class="announcement-tools"><label class="announcement-search"><span aria-hidden="true">⌕</span><input type="search" id="announcementSearch" placeholder="Search announcements…" aria-label="Search announcements"></label><div class="announcement-filters" role="group" aria-label="Filter announcements by category">${categoryList.map((c,i)=>`<button type="button" class="announcement-filter ${i===0?'active':''}" data-announcement-filter="${esc(c.toLowerCase())}" aria-pressed="${i===0?'true':'false'}">${esc(c)}</button>`).join('')}</div></div>
      <div class="hybrid-announcement-grid" id="announcementFeed">${feed.length?feed.map(card).join(''):'<div class="announcement-feed-empty">No other announcements yet. Check back for updates from the leadership team.</div>'}</div>
      <div class="announcement-filter-empty" id="announcementFilterEmpty" hidden>No announcements match your search. Try another word or category.</div>
    </section>`;
  if(canManage){
    const drafts=rows.filter(x=>String(x.status||'').toLowerCase()==='draft'&&canEditRow(x));
    html+=`<details class="announcement-drafts"><summary>Draft announcements <span>${drafts.length}</span></summary><div class="announcement-draft-list">${drafts.map(x=>`<article><div><b>${esc(x.title||'Untitled draft')}</b><small>${esc(x.category||'General')} · Saved ${esc(dateText(x.created_at))}</small></div><button class="btn btn-outline btn-small" type="button" data-announcement-edit="${esc(x.id)}">Continue editing</button></article>`).join('')||'<p class="muted">You have no saved drafts.</p>'}</div></details>`;
  }
  html+='</section>';
  return html;
}
function openAnnouncementEditor(role,row=null){
  if(!canPublishAnnouncements(role)){notify('Your role cannot publish announcements.');return;}
  const x=row||{};
  const categories=['General','Meetings','Formation','Events','Important','Emergency'];
  openModal(`<div class="announcement-editor"><div class="section-kicker">JUFRA COMMUNICATION STUDIO</div><h2>${x.id?'Edit announcement':'Create announcement'}</h2><p class="muted">Prepare a clear, official message for the JUFRA Manyama community.</p><form id="announcementEditorForm">
    <div class="field"><label>Announcement title</label><input name="title" maxlength="180" required placeholder="Write a clear headline" value="${esc(x.title||'')}"></div>
    <div class="announcement-editor-row"><div class="field"><label>Category</label><select name="category">${categories.map(c=>`<option ${x.category===c?'selected':''}>${c}</option>`).join('')}</select></div>
    <div class="field"><label>Importance</label><select name="priority"><option value="normal" ${!x.priority||x.priority==='normal'?'selected':''}>Normal</option><option value="important" ${x.priority==='important'?'selected':''}>Important</option><option value="urgent" ${x.priority==='urgent'?'selected':''}>Urgent / Emergency</option></select></div></div>
    <div class="field"><label>Full announcement</label><textarea name="message" rows="9" maxlength="12000" required placeholder="Write the full announcement here…">${esc(x.message||'')}</textarea><small class="muted">Use short paragraphs and include the important details members need to know.</small></div>
    <div class="announcement-editor-attachment"><div class="field"><label>Attachment link (optional)</label><input name="attachment_url" type="url" placeholder="https://…" value="${esc(x.attachment_url||'')}"></div><div class="field"><label>Attachment name</label><input name="attachment_name" maxlength="180" placeholder="e.g. Meeting programme PDF" value="${esc(x.attachment_name||'')}"></div></div>
    <div class="field"><label>Expiry date (optional)</label><input name="expires_at" type="datetime-local" value="${x.expires_at?new Date(x.expires_at).toISOString().slice(0,16):''}"></div>
    <label class="check-row announcement-pin-check"><input type="checkbox" name="is_pinned" ${x.is_pinned?'checked':''}> Pin this as an official notice at the top of the page</label>
    <div class="announcement-editor-actions"><button class="btn btn-outline" type="button" data-announcement-save="draft">Save draft</button><button class="btn btn-gold" type="button" data-announcement-save="published">Publish announcement</button></div>
  </form></div>`);
  const form=document.getElementById('announcementEditorForm');
  form.dataset.editId=x.id||'';
}
document.addEventListener('click',async e=>{
  const filter=e.target.closest('[data-announcement-filter]');
  if(filter){
    document.querySelectorAll('[data-announcement-filter]').forEach(b=>{const active=b===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active?'true':'false');});
    applyAnnouncementFilters();return;
  }
  const open=e.target.closest('[data-announcement-open]');
  if(open){
    try{
      const found=await dbRows('executive_announcements','id,title,message,status,published_at,created_at,category,priority,is_pinned,expires_at,attachment_url,attachment_name',q=>q.eq('id',open.dataset.announcementOpen).limit(1));
      const item=found[0];if(!item){notify('This announcement is no longer available.');return;}
      const attachment=item.attachment_url?`<div class=\"announcement-detail-attachment\"><a href=\"${esc(item.attachment_url)}\" target=\"_blank\" rel=\"noopener\">📎 ${esc(item.attachment_name||'Open attachment')}</a></div>`:'';
      openModal(`<article class=\"announcement-reader\"><div class=\"section-kicker\">JUFRA MANYAMA · OFFICIAL NOTICE</div><div class=\"announcement-reader-meta\"><span>${esc(item.category||'General')}</span><span>${esc(dateText(item.published_at||item.created_at))}</span></div><h2>${esc(item.title)}</h2><div class=\"announcement-reader-message\">${esc(item.message||'').replace(/\n/g,'<br>')}</div>${attachment}<div class=\"announcement-reader-footer\"><span>St. Mark Parish · JUFRA Manyama</span><button class=\"btn btn-dark\" type=\"button\" data-action=\"close\">Close</button></div></article>`);
    }catch(err){notify(err.message||'Could not open this announcement.');}return;
  }
  const create=e.target.closest('[data-announcement-new]');
  if(create){openAnnouncementEditor(authenticatedPortalRole);return;}
  const edit=e.target.closest('[data-announcement-edit]');
  if(edit){try{const rows=await dbRows('executive_announcements','id,title,message,status,created_by,category,priority,is_pinned,expires_at,attachment_url,attachment_name',q=>q.eq('id',edit.dataset.announcementEdit).limit(1));if(rows[0])openAnnouncementEditor(authenticatedPortalRole,rows[0]);}catch(err){notify(err.message||'Could not open announcement.');}return;}
  const save=e.target.closest('[data-announcement-save]');
  if(save){const form=document.getElementById('announcementEditorForm');if(!form)return;const data=new FormData(form);const title=String(data.get('title')||'').trim(),message=String(data.get('message')||'').trim();if(!title||!message){notify('Enter an announcement title and message.');return;}save.disabled=true;save.textContent='Saving…';try{const status=save.dataset.announcementSave;const payload={title,message,category:String(data.get('category')||'General'),priority:String(data.get('priority')||'normal'),is_pinned:form.elements.is_pinned.checked,expires_at:data.get('expires_at')?new Date(data.get('expires_at')).toISOString():null,attachment_url:String(data.get('attachment_url')||'').trim()||null,attachment_name:String(data.get('attachment_name')||'').trim()||null,status,updated_at:new Date().toISOString()};if(status==='published'&&!form.dataset.editId)payload.published_at=new Date().toISOString();if(form.dataset.editId){const {error}=await supabaseClient.from('executive_announcements').update(payload).eq('id',form.dataset.editId);if(error)throw error;}else{payload.created_by=currentPortalUser.id;if(status==='published')payload.published_at=new Date().toISOString();const {error}=await supabaseClient.from('executive_announcements').insert(payload);if(error)throw error;}closeModal();notify(status==='published'?'Announcement published.':'Draft saved.');loadPortalPage(authenticatedPortalRole,'Notices');}catch(err){notify(err.message||'Could not save announcement.');save.disabled=false;save.textContent=status==='published'?'Publish announcement':'Save draft';}}
});


function applyAnnouncementFilters(){
  const feed=document.getElementById('announcementFeed');if(!feed)return;
  const active=document.querySelector('[data-announcement-filter].active')?.dataset.announcementFilter||'all';
  const term=(document.getElementById('announcementSearch')?.value||'').trim().toLowerCase();let count=0;
  feed.querySelectorAll('[data-announcement-card]').forEach(card=>{const category=card.dataset.category||'general';const matchCategory=active==='all'||category===active;const matchTerm=!term||(card.dataset.search||'').includes(term);const show=matchCategory&&matchTerm;card.hidden=!show;if(show)count++;});
  const empty=document.getElementById('announcementFilterEmpty');if(empty)empty.hidden=count!==0;
}
document.addEventListener('input',e=>{if(e.target?.id==='announcementSearch')applyAnnouncementFilters();});

const TEACHER_ROLES=['minister','vice','teacher'];
const FORMATION_STAGES=['Orientation','Aspirant','Junior Franciscan','Professed','Ongoing Formation'];
function teacherGuard(role){return TEACHER_ROLES.includes(role);}
function teacherHeading(kicker,title,description,button=''){return `<div class="dash-card-head"><div><span class="mini-label">${esc(kicker)}</span><h3>${esc(title)}</h3><p class="muted">${esc(description)}</p></div>${button}</div>`;}
async function renderTeacherModuleBase(role,page,user){
 if(!teacherGuard(role))return liveError('This formation workspace is available to the Teacher / Formator and Minister only.');
 if(page==='Formation Lessons'){
  const rows=await dbRows('formation_lessons','id,title,description,topic,formation_stage,status,created_at',q=>q.order('created_at',{ascending:false}).limit(200));
  return `${teacherHeading('FORMATION MANAGEMENT','Formation lessons','Prepare, organise and publish Catholic and Franciscan formation lessons.','<button class="btn btn-gold" data-teacher-action="new-lesson">＋ New lesson</button>')}${rows.length?`<div class="application-list">${rows.map(x=>`<article class="application-card"><div class="application-card-head"><b>${esc(x.title)}</b>${statusPill(x.status)}</div><p>${esc(x.description||'')}</p><p><b>Topic:</b> ${esc(x.topic||'—')} · <b>Stage:</b> ${esc(x.formation_stage||'All stages')}</p><div class="application-actions"><button class="btn btn-outline btn-small" data-lesson-edit="${esc(x.id)}">Edit</button>${x.status!=='published'?`<button class="btn btn-dark btn-small" data-lesson-publish="${esc(x.id)}">Publish</button>`:`<button class="btn btn-outline btn-small" data-lesson-archive="${esc(x.id)}">Archive</button>`}</div></article>`).join('')}</div>`:'<p class="muted">No lessons created yet. Use “New lesson” to add the first formation lesson.</p>'}`;
 }
 if(page==='Teaching Schedule'){
  const rows=await dbRows('formation_sessions','id,title,session_date,start_time,end_time,venue,notes,status,lesson_id',q=>q.order('session_date',{ascending:false}).limit(200));
  const lessons=await dbRows('formation_lessons','id,title');const lm=Object.fromEntries(lessons.map(x=>[x.id,x.title]));
  return `${teacherHeading('FORMATION CALENDAR','Teaching schedule','Plan and manage formation sessions, dates, times and venues.','<button class="btn btn-gold" data-teacher-action="new-session">＋ Schedule session</button>')}${rows.length?`<div class="application-list">${rows.map(x=>`<article class="application-card"><div class="application-card-head"><b>${esc(x.title)}</b>${statusPill(x.status)}</div><p><b>Date:</b> ${esc(x.session_date)} · <b>Time:</b> ${esc(x.start_time||'—')}${x.end_time?' – '+esc(x.end_time):''}</p><p><b>Venue:</b> ${esc(x.venue||'—')} · <b>Lesson:</b> ${esc(lm[x.lesson_id]||'General session')}</p>${x.notes?`<p>${esc(x.notes)}</p>`:''}</article>`).join('')}</div>`:'<p class="muted">No sessions are scheduled yet.</p>'}`;
 }
 if(page==='Attendance'){
  const [sessions,members,rows]=await Promise.all([
   dbRows('formation_sessions','id,title,session_date,status',q=>q.order('session_date',{ascending:false}).limit(200)),
   dbRows('members','id,full_name,membership_number,formation_stage,membership_status',q=>q.order('full_name',{ascending:true}).limit(1000)),
   dbRows('formation_attendance','id,session_id,member_id,attendance_status,remarks,recorded_at',q=>q.order('recorded_at',{ascending:false}).limit(500))
  ]);
  const sessionMap=Object.fromEntries(sessions.map(x=>[x.id,x]));const memberMap=Object.fromEntries(members.map(x=>[x.id,x]));
  const activeMembers=members.filter(x=>!x.membership_status||String(x.membership_status).toLowerCase()==='active');
  const latestSession=sessions[0]||null;const latestRows=latestSession?rows.filter(x=>x.session_id===latestSession.id):[];
  const countStatus=(v)=>latestRows.filter(x=>String(x.attendance_status||'').toLowerCase()===v).length;
  const marked=new Set(latestRows.map(x=>x.member_id));const pending=Math.max(0,activeMembers.length-marked.size);
  const rate=marked.size?Math.round(((countStatus('present')+countStatus('late'))/marked.size)*100):0;
  const stat=(n,label,sub,ico)=>`<article class="stat stat-pro attendance-stat"><span class="stat-icon">${ico}</span><b>${esc(n)}</b><span>${esc(label)}</span><small>${esc(sub)}</small></article>`;
  const recent=rows.slice(0,12);
  const recentHtml=recent.length?htmlTable(['Member','Session','Date','Status','Remarks'],recent.map(x=>[esc(memberMap[x.member_id]?.full_name||'Member unavailable'),esc(sessionMap[x.session_id]?.title||'Session unavailable'),esc(sessionMap[x.session_id]?.session_date||'—'),statusPill(x.attendance_status),esc(x.remarks||'—')])):'<div class="empty-applications"><b>No attendance records yet</b><p>Record attendance for a formation session to see recent activity here.</p></div>';
  return `<div class="attendance-dashboard">${teacherHeading('JUFRA · ATTENDANCE OVERVIEW','Attendance dashboard','Monitor participation, review recent records and manage formation attendance.','<div class="attendance-dashboard-actions"><button class="btn btn-outline" data-teacher-action="new-session">＋ Create formation session</button><button class="btn btn-gold" data-teacher-action="record-attendance">＋ Record attendance</button></div>')}<div class="attendance-session-banner"><div><span class="mini-label">LATEST FORMATION SESSION</span><h3>${esc(latestSession?.title||'No session scheduled yet')}</h3><p>${esc(latestSession?.session_date||'Schedule a formation session to begin taking attendance.')}</p></div><span class="attendance-live-tag">LIVE RECORDS</span></div><div class="stat-grid stat-grid-pro attendance-stat-grid">${stat(activeMembers.length,'Active members','Current member register','♙')}${stat(countStatus('present'),'Present','Latest session','✓')}${stat(countStatus('absent'),'Absent','Latest session','—')}${stat(countStatus('excused'),'Excused','Latest session','↗')}${stat(countStatus('late'),'Late','Latest session','◷')}${stat(rate+'%','Attendance rate','Present + late / marked','◈')}</div><div class="attendance-pending-strip"><b>${pending}</b><span>Members still pending attendance for the latest session</span></div><section class="dash-card attendance-recent-card"><div class="dash-card-head"><div><span class="mini-label">RECENT ACTIVITY</span><h3>Recent attendance overview</h3><p class="muted">The latest 12 attendance records across formation sessions.</p></div><span class="soft-badge">${rows.length} records</span></div>${recentHtml}</section></div>`;
 }
 if(page==='Member Progress'){
  const [rows,members]=await Promise.all([dbRows('member_formation_progress','id,member_id,formation_stage,topic,progress_status,teacher_notes,assessment,last_reviewed',q=>q.order('updated_at',{ascending:false}).limit(500)),dbRows('members','id,full_name,membership_number,formation_stage',q=>q.order('full_name',{ascending:true}).limit(1000))]);const map=Object.fromEntries(members.map(x=>[x.id,x]));
  return `${teacherHeading('FORMATION TRACKING','Member formation progress','Review individual learning topics, assessments and formation stages.','<button class="btn btn-gold" data-teacher-action="update-progress">＋ Update progress</button>')}${rows.length?htmlTable(['Member','Topic','Stage','Progress','Assessment','Last reviewed'],rows.map(x=>[esc(map[x.member_id]?.full_name||'Member unavailable'),esc(x.topic),esc(x.formation_stage||map[x.member_id]?.formation_stage||'—'),statusPill(x.progress_status),esc(x.assessment||'—'),esc(x.last_reviewed||'—')])):'<p class="muted">No member formation progress has been recorded yet.</p>'}`;
 }
 if(page==='Learning Materials'){
  return await renderLearningLibrary(role,currentPortalUser);
 }
 if(page==='Attendance Audit'){
  if(!['minister','teacher'].includes(role))return liveError('Attendance audit history is available to the Minister and Teacher / Formator only.');
  const [audit,members,sessions,actors]=await Promise.all([
   dbRows('formation_attendance_audit','id,attendance_id,session_id,member_id,action,old_values,new_values,actor_id,changed_at',q=>q.order('changed_at',{ascending:false}).limit(500)),
   dbRows('members','id,full_name,membership_number',q=>q.limit(2000)),
   dbRows('formation_sessions','id,title,session_date',q=>q.limit(2000)),
   dbRows('profiles','id,full_name,role',q=>q.limit(2000)).catch(()=>[])
  ]);
  const mm=Object.fromEntries(members.map(x=>[x.id,x])),sm=Object.fromEntries(sessions.map(x=>[x.id,x])),am=Object.fromEntries(actors.map(x=>[x.id,x]));
  const val=(obj,key)=>obj&&obj[key]!==undefined&&obj[key]!==null?String(obj[key]):'—';
  const status=x=>val(x,'attendance_status');
  return `${teacherHeading('RECORD INTEGRITY','Attendance audit history','Review who created or changed attendance, when it happened and the previous and new values.')}<div class="attendance-report-actions"><button class="btn btn-outline btn-small" type="button" id="attendanceAuditRefresh">Refresh history</button><span class="soft-badge">Latest ${audit.length} changes</span></div>${audit.length?htmlTable(['Member','Session','Action','Previous status','New status','Changed by','Date / time'],audit.map(x=>{const m=mm[x.member_id]||{},a=sm[x.session_id]||{},u=am[x.actor_id]||{};return [esc(m.full_name||'Member unavailable'),esc(a.title||'Session unavailable'),statusPill(x.action),esc(status(x.old_values)),esc(status(x.new_values)),esc(u.full_name||u.role||'Account unavailable'),esc(dateText(x.changed_at))];})):'<div class="empty-applications"><b>No attendance changes recorded yet</b><p>New attendance entries and later corrections will appear here automatically.</p></div>'}`;
 }
 if(page==='Attendance Reports'){
  if(!['minister','teacher'].includes(role))return liveError('Attendance reports are available to the Minister and Teacher / Formator only.');
  try{
   const [sessions,members,records]=await Promise.all([
    dbRows('formation_sessions','id,title,session_date,venue,status',q=>q.order('session_date',{ascending:false}).limit(2000)),
    dbRows('members','id,full_name,membership_number,formation_stage,membership_status',q=>q.order('full_name',{ascending:true}).limit(2000)),
    dbRows('formation_attendance','id,session_id,member_id,attendance_status,remarks,recorded_at',q=>q.order('recorded_at',{ascending:false}).limit(10000))
   ]);
   const sm=Object.fromEntries(sessions.map(x=>[x.id,x]));const mm=Object.fromEntries(members.map(x=>[x.id,x]));
   const data=records.map(x=>{const m=mm[x.member_id]||{},a=sm[x.session_id]||{};return {member_id:x.member_id,member:m.full_name||'Member unavailable',membership_number:m.membership_number||'',stage:m.formation_stage||'Unassigned',session_id:x.session_id,session:a.title||'Formation session',venue:a.venue||'',date:a.session_date||String(x.recorded_at||'').slice(0,10),status:String(x.attendance_status||'').toLowerCase(),remarks:x.remarks||''};}).filter(x=>x.date);
   const stages=[...new Set(data.map(x=>x.stage))].sort();
   const sessionChoices=[...new Map(data.map(x=>[x.session_id,{id:x.session_id,title:x.session}])).values()].filter(x=>x.id);
   const packed=JSON.stringify(data).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
   return `${teacherHeading('JUFRA · ATTENDANCE ANALYTICS','Attendance reports','Analyse attendance trends, compare formation stages and identify members who may need support.')}<section class="attendance-report-filters"><label>Reporting period<select id="attendanceReportPeriod"><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly" selected>Monthly</option><option value="annual">Annual</option><option value="all">All time</option><option value="custom">Custom date range</option></select></label><label>Start date<input type="date" id="attendanceReportStart" disabled></label><label>End date<input type="date" id="attendanceReportEnd" disabled></label><label>Formation stage<select id="attendanceReportStage"><option value="">All stages</option>${stages.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label><label>Meeting / session<select id="attendanceReportSession"><option value="">All sessions</option>${sessionChoices.map(x=>`<option value="${esc(x.id)}">${esc(x.title)}</option>`).join('')}</select></label></section><div class="attendance-report-actions"><button class="btn btn-outline btn-small" type="button" id="attendanceReportRefresh">Refresh report</button><button class="btn btn-outline btn-small" type="button" id="attendanceReportCsv">↓ Export Excel / CSV</button><button class="btn btn-dark btn-small" type="button" id="attendanceReportPdf">Print / Save PDF</button></div><div class="attendance-report-summary" id="attendanceReportSummary"><span class="mini-label">REPORTING PERIOD</span><b id="attendanceReportRange">Loading report…</b><small id="attendanceReportCount">${data.length} attendance records available</small></div><div class="stat-grid stat-grid-pro attendance-report-stats"><article class="stat stat-pro"><b id="attendanceReportTotal">0</b><span>Records</span><small>Filtered attendance entries</small></article><article class="stat stat-pro"><b id="attendanceReportPresent">0</b><span>Present</span><small>Marked present</small></article><article class="stat stat-pro"><b id="attendanceReportAbsent">0</b><span>Absent</span><small>Marked absent</small></article><article class="stat stat-pro"><b id="attendanceReportExcused">0</b><span>Excused</span><small>Approved absence</small></article><article class="stat stat-pro"><b id="attendanceReportLate">0</b><span>Late</span><small>Arrived late</small></article><article class="stat stat-pro attendance-report-rate"><b id="attendanceReportRate">0%</b><span>Attendance rate</span><small>Present + late / marked</small></article></div><div class="attendance-report-analytics"><section class="application-card"><div class="dash-card-head"><div><span class="mini-label">PARTICIPATION TREND</span><h3>Attendance over time</h3><p class="muted">Monthly attendance rate within the selected filters.</p></div></div><div id="attendanceReportTrend" class="attendance-report-bars"></div></section><section class="application-card"><div class="dash-card-head"><div><span class="mini-label">STAGE COMPARISON</span><h3>Formation-stage attendance</h3><p class="muted">Compare attendance percentages across stages.</p></div></div><div id="attendanceReportStages" class="attendance-report-bars"></div></section></div><section class="application-card attendance-report-low"><div class="dash-card-head"><div><span class="mini-label">FOLLOW-UP PRIORITY</span><h3>Members needing support</h3><p class="muted">Members below 75% attendance, with at least three recorded sessions in this period.</p></div><span class="soft-badge" id="attendanceReportLowCount">0 members</span></div><div id="attendanceReportLow"></div></section><section class="application-card attendance-report-records"><div class="dash-card-head"><div><span class="mini-label">DETAILED REGISTER</span><h3>Attendance records</h3><p class="muted">Filtered records for the selected period, stage and session.</p></div></div><div class="table-wrap"><table><thead><tr><th>Member</th><th>Formation stage</th><th>Meeting</th><th>Date</th><th>Status</th><th>Remarks</th></tr></thead><tbody id="attendanceReportRows"></tbody></table></div><p class="muted attendance-report-foot" id="attendanceReportFoot"></p></section><div id="attendanceReportData" hidden data-records="${esc(packed)}"></div>`;
  }catch(e){return liveError(`Attendance reports could not be loaded: ${e.message||'database query failed'}`);}
 }
 if(page==='Formation Reports'){
  const [lessons,sessions,attendance,progress,members]=await Promise.all([dbRows('formation_lessons','id,status'),dbRows('formation_sessions','id,status'),dbRows('formation_attendance','id,attendance_status'),dbRows('member_formation_progress','id,progress_status'),dbRows('members','id,membership_status')]);
  const count=(a,k,v)=>a.filter(x=>x[k]===v).length;const stat=(n,l)=>`<article class="stat stat-pro"><span class="stat-icon">◈</span><b>${n}</b><span>${l}</span><small>Live database count</small></article>`;
  return `${teacherHeading('FORMATION SUMMARY','Formation reports','Current totals from lessons, sessions, attendance and member progress.')}<div class="stat-grid stat-grid-pro">${stat(lessons.length,'Total lessons')}${stat(count(lessons,'status','published'),'Published lessons')}${stat(sessions.length,'Sessions')}${stat(count(sessions,'status','completed'),'Completed sessions')}${stat(members.length,'Member records')}${stat(count(attendance,'attendance_status','present'),'Present records')}${stat(count(attendance,'attendance_status','absent'),'Absent records')}${stat(count(progress,'progress_status','completed'),'Completed topics')}</div><p class="muted">These are current database totals, not attendance percentages or assessments of members.</p>`;
 }
 if(page==='Formation Programmes')return `${teacherHeading('PROGRAMME COORDINATION','Formation programmes','Plan proposed programmes and coordinate approval with parish leadership.')}<div class="notice">Programme approval workflow is not yet connected. Please submit special programme proposals to the Minister or Vice Chairperson for approval before announcing them.</div><p class="muted">Routine lessons and sessions can be managed in Formation Lessons and Attendance.</p>`;
 if(page==='AI Quiz Generator'||page==='Quiz Results')return `${teacherHeading('FORMATION ASSESSMENT',page,'Quiz generation and result tracking are not yet connected to a verified quiz database.')}<div class="notice">No sample quizzes or results are displayed. We can connect this module after the lesson and progress workflows are tested.</div>`;
 return liveError('This formation module is not available.');
}
async function openTeacherActionBase(role,action){
 if(!teacherGuard(role)){notify('Your role cannot manage formation records.');return;}
 const stageOptions=FORMATION_STAGES.map(x=>`<option>${esc(x)}</option>`).join('');
 if(action==='new-lesson'){
  openModal(`<div class="section-kicker">FORMATION LESSON</div><h2>Create a lesson</h2><form id="teacherForm"><div class="field"><label>Lesson title</label><input name="title" required maxlength="160"></div><div class="field"><label>Topic</label><input name="topic" maxlength="160"></div><div class="field"><label>Formation stage</label><select name="formation_stage"><option value="">All stages</option>${stageOptions}</select></div><div class="field"><label>Description</label><textarea name="description" rows="2"></textarea></div><div class="field"><label>Lesson content</label><textarea name="lesson_content" rows="7" required></textarea></div><button class="btn btn-dark" type="submit">Save as draft</button></form>`);
  $('#teacherForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await teacherSave(role,'Formation Lessons',async()=>{const {error}=await supabaseClient.from('formation_lessons').insert({title:f.get('title').trim(),topic:f.get('topic').trim()||null,formation_stage:f.get('formation_stage')||null,description:f.get('description').trim()||null,lesson_content:f.get('lesson_content').trim(),status:'draft',created_by:currentPortalUser.id});if(error)throw error;});};
 }
 if(action==='new-session'){
  const [lessons,activeMembers]=await Promise.all([dbRows('formation_lessons','id,title',q=>q.order('created_at',{ascending:false}).limit(200)),dbRows('members','id,full_name,membership_number,formation_stage,membership_status',q=>q.eq('membership_status','Active').order('full_name',{ascending:true}).limit(1000))]);
  openModal(`<div class="section-kicker">FORMATION CALENDAR</div><h2>Schedule a session</h2><form id="teacherForm"><div class="field"><label>Session title</label><input name="title" required maxlength="160"></div><div class="field"><label>Related lesson</label><select name="lesson_id"><option value="">General formation session</option>${lessons.map(x=>`<option value="${esc(x.id)}">${esc(x.title)}</option>`).join('')}</select></div><div class="field"><label>Date</label><input name="session_date" type="date" required></div><div class="field"><label>Start time</label><input name="start_time" type="time"></div><div class="field"><label>End time</label><input name="end_time" type="time"></div><div class="field"><label>Venue</label><input name="venue" maxlength="160"></div><div class="field"><label>Notes</label><textarea name="notes" rows="2"></textarea></div><button class="btn btn-dark" type="submit">Save session</button></form>`);
  $('#teacherForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await teacherSave(role,'Teaching Schedule',async()=>{const {error}=await supabaseClient.from('formation_sessions').insert({title:f.get('title').trim(),lesson_id:f.get('lesson_id')||null,session_date:f.get('session_date'),start_time:f.get('start_time')||null,end_time:f.get('end_time')||null,venue:f.get('venue').trim()||null,notes:f.get('notes').trim()||null,status:'scheduled',created_by:currentPortalUser.id});if(error)throw error;});};
 }
 if(action==='record-attendance'||action==='update-progress'){
  const [members,sessions]=await Promise.all([dbRows('members','id,full_name,membership_number,formation_stage,membership_status',q=>q.order('full_name',{ascending:true}).limit(1000)),dbRows('formation_sessions','id,title,session_date',q=>q.order('session_date',{ascending:false}).limit(200))]);
  if(action==='record-attendance'){
   if(!sessions.length){notify('Create a formation session first.');return;}
   const activeMembers=members.filter(x=>!x.membership_status||String(x.membership_status).toLowerCase()==='active');
   if(!activeMembers.length){notify('There are no active members to mark.');return;}
   const sessionOptions=sessions.map(x=>`<option value="${esc(x.id)}">${esc(x.title)} · ${esc(x.session_date)}</option>`).join('');
   const statusOptions=(value='')=>`<option value="">Pending</option><option value="present" ${value==='present'?'selected':''}>Present</option><option value="absent" ${value==='absent'?'selected':''}>Absent</option><option value="excused" ${value==='excused'?'selected':''}>Excused</option><option value="late" ${value==='late'?'selected':''}>Late</option>`;
   const renderRows=(existing={})=>activeMembers.map(m=>{const old=existing[m.id]||{};return `<tr data-attendance-row data-member-name="${esc((m.full_name||'').toLowerCase())}" data-member-stage="${esc((m.formation_stage||'').toLowerCase())}"><td><b>${esc(m.full_name)}</b><small class="muted">${esc(m.membership_number||'No membership number')} · ${esc(m.formation_stage||'No stage')}</small></td><td><select class="attendance-status-select" data-member-id="${esc(m.id)}">${statusOptions(String(old.attendance_status||'').toLowerCase())}</select></td><td><input class="attendance-remarks-input" data-member-id="${esc(m.id)}" value="${esc(old.remarks||'')}" maxlength="500" placeholder="Optional remark"></td></tr>`;}).join('');
   openModal(`<div class="section-kicker">JUFRA · ATTENDANCE REGISTER</div><h2>Take attendance</h2><p class="muted">Choose a session, mark each member and save the register. Existing marks for this session will load automatically.</p><form id="teacherForm"><div class="field"><label>Formation session</label><select name="session_id" id="attendanceSessionSelect" required>${sessionOptions}</select></div><div class="attendance-register-tools"><input id="attendanceMemberSearch" type="search" placeholder="Search member or formation stage…"><button class="btn btn-outline btn-small" id="attendanceAllPresent" type="button">Mark all present</button><button class="btn btn-outline btn-small" id="attendanceClearMarks" type="button">Clear marks</button></div><div class="attendance-register-count" id="attendanceRegisterCount">${activeMembers.length} active members</div><div class="table-wrap attendance-register-table-wrap"><table class="attendance-register-table"><thead><tr><th>Member</th><th>Attendance</th><th>Remarks</th></tr></thead><tbody id="attendanceRegisterRows">${renderRows()}</tbody></table></div><button class="btn btn-dark" type="submit">Save attendance register</button></form>`);
   const rowsEl=$('#attendanceRegisterRows');
   const updateCount=()=>{const visible=[...rowsEl.querySelectorAll('[data-attendance-row]')].filter(r=>!r.hidden);const marked=visible.filter(r=>r.querySelector('.attendance-status-select')?.value).length;$('#attendanceRegisterCount').textContent=`${visible.length} members shown · ${marked} marked`};
   const loadExisting=async sessionId=>{try{const existingRows=await dbRows('formation_attendance','id,session_id,member_id,attendance_status,remarks',q=>q.eq('session_id',sessionId).limit(1500));const byMember=Object.fromEntries(existingRows.map(x=>[x.member_id,x]));rowsEl.innerHTML=renderRows(byMember);updateCount();}catch(err){notify(err.message||'Could not load existing attendance.');}};
   $('#attendanceSessionSelect').onchange=e=>loadExisting(e.target.value);
   $('#attendanceMemberSearch').oninput=e=>{const term=e.target.value.trim().toLowerCase();rowsEl.querySelectorAll('[data-attendance-row]').forEach(r=>{r.hidden=!!term&&!(`${r.dataset.memberName} ${r.dataset.memberStage}`).includes(term);});updateCount();};
   $('#attendanceAllPresent').onclick=()=>{rowsEl.querySelectorAll('[data-attendance-row]:not([hidden]) .attendance-status-select').forEach(x=>x.value='present');updateCount();};
   $('#attendanceClearMarks').onclick=()=>{rowsEl.querySelectorAll('[data-attendance-row]:not([hidden]) .attendance-status-select').forEach(x=>x.value='');updateCount();};
   rowsEl.addEventListener('change',e=>{if(e.target.matches('.attendance-status-select'))updateCount();});
   loadExisting($('#attendanceSessionSelect').value);
   $('#teacherForm').onsubmit=async e=>{e.preventDefault();const sessionId=$('#attendanceSessionSelect').value;const payload=[...rowsEl.querySelectorAll('[data-attendance-row]')].map(r=>{const memberId=r.querySelector('.attendance-status-select').dataset.memberId;const status=r.querySelector('.attendance-status-select').value;const remarks=r.querySelector('.attendance-remarks-input').value.trim();return status?{session_id:sessionId,member_id:memberId,attendance_status:status,remarks:remarks||null,recorded_by:currentPortalUser.id}:null;}).filter(Boolean);if(!payload.length){notify('Mark at least one member before saving.');return;}await teacherSave(role,'Attendance',async()=>{const {error}=await supabaseClient.from('formation_attendance').upsert(payload,{onConflict:'session_id,member_id'});if(error)throw error;});};
  }else{
   openModal(`<div class="section-kicker">MEMBER PROGRESS</div><h2>Update formation progress</h2><form id="teacherForm"><div class="field"><label>Member</label><select name="member_id" required>${members.map(x=>`<option value="${esc(x.id)}">${esc(x.full_name)} · ${esc(x.membership_number||'No number')}</option>`).join('')}</select></div><div class="field"><label>Formation stage</label><select name="formation_stage"><option value="">Use member's current stage</option>${stageOptions}</select></div><div class="field"><label>Topic</label><input name="topic" required maxlength="160"></div><div class="field"><label>Progress</label><select name="progress_status"><option value="not_started">Not started</option><option value="in_progress">In progress</option><option value="completed">Completed</option></select></div><div class="field"><label>Assessment</label><input name="assessment" maxlength="500"></div><div class="field"><label>Teacher notes</label><textarea name="teacher_notes" rows="3"></textarea></div><button class="btn btn-dark" type="submit">Save progress</button></form>`);
   $('#teacherForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await teacherSave(role,'Member Progress',async()=>{const {error}=await supabaseClient.from('member_formation_progress').upsert({member_id:f.get('member_id'),formation_stage:f.get('formation_stage')||null,topic:f.get('topic').trim(),progress_status:f.get('progress_status'),assessment:f.get('assessment').trim()||null,teacher_notes:f.get('teacher_notes').trim()||null,last_reviewed:new Date().toISOString().slice(0,10),reviewed_by:currentPortalUser.id},{onConflict:'member_id,topic'});if(error)throw error;});};
  }
 }
 if(action==='new-resource'){
  const selected=window.__jufraLearningCategory||'documents';
  openModal(`<div class="section-kicker">FRANCISCAN LEARNING CENTRE</div><h2>Add learning resource</h2><form id="teacherForm"><div class="field"><label>Category</label><select name="resource_type"><option value="document" ${selected==='documents'?'selected':''}>Documents</option><option value="audio" ${selected==='music'?'selected':''}>Music & Audio</option><option value="video" ${selected==='videos'?'selected':''}>Videos</option><option value="image" ${selected==='images'?'selected':''}>Images & Gallery</option><option value="link" ${selected==='links'?'selected':''}>External links</option></select></div><div class="field"><label>Title</label><input name="title" required maxlength="160"></div><div class="field"><label>Description</label><textarea name="description" rows="2"></textarea></div><div class="field"><label>Formation stage</label><select name="formation_stage"><option value="">All stages</option>${stageOptions}</select></div><div class="field"><label>Choose file (up to 200 MB)</label><input name="file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.epub,.txt,.rtf,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac,.mp4,.webm,.ogv,.mov,.avi,.mkv,.jpg,.jpeg,.png,.webp,.gif"></div><div class="field"><label>External URL (optional)</label><input name="external_url" type="url" placeholder="https://..."></div><label class="check-row"><input type="checkbox" name="published"> Publish resource</label><button class="btn btn-dark" type="submit">Save resource</button></form>`);
  $('#teacherForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await teacherSave(role,'Learning Materials',async()=>{const file=f.get('file');let storage_path=null,resource_type=f.get('resource_type');if(file&&file.size){if(file.size>200*1024*1024)throw new Error('File exceeds the 200 MB bucket limit.');const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,'_');storage_path=`resources/${crypto.randomUUID()}-${safe}`;const {error}=await supabaseClient.storage.from('franciscan-learning').upload(storage_path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(error)throw error;}const external=f.get('external_url').trim();if(!storage_path&&!external)throw new Error('Choose a file or provide an external URL.');if(resource_type==='document'&&file&&/\.pdf$/i.test(file.name))resource_type='pdf';const {error}=await supabaseClient.from('formation_resources').insert({title:f.get('title').trim(),description:f.get('description').trim()||null,resource_type,storage_bucket:'franciscan-learning',storage_path,external_url:external||null,formation_stage:f.get('formation_stage')||null,published:f.get('published')==='on',uploaded_by:currentPortalUser.id});if(error){if(storage_path)await supabaseClient.storage.from('franciscan-learning').remove([storage_path]);throw error;}});};
 }
}
async function openEditLearningResource(role,id){
 if(!['minister','teacher'].includes(role)){notify('Your role cannot manage learning materials.');return;}
 const rows=await dbRows('formation_resources','id,title,description,resource_type,storage_bucket,storage_path,external_url,formation_stage,published',q=>q.eq('id',id).limit(1));
 const x=rows[0];if(!x){notify('This learning resource could not be found.');return;}
 const stageOptionsHtml=FORMATION_STAGES.map(v=>`<option value="${esc(v)}" ${v===x.formation_stage?'selected':''}>${esc(v)}</option>`).join('');
 const type=String(x.resource_type||'document').toLowerCase();
 openModal(`<div class="section-kicker">FRANCISCAN LEARNING CENTRE</div><h2>Edit learning resource</h2><form id="teacherForm"><div class="field"><label>Category</label><select name="resource_type"><option value="document" ${['document','pdf','other'].includes(type)?'selected':''}>Documents</option><option value="audio" ${['audio','music'].includes(type)?'selected':''}>Music & Audio</option><option value="video" ${type==='video'?'selected':''}>Videos</option><option value="image" ${type==='image'?'selected':''}>Images & Gallery</option><option value="link" ${type==='link'?'selected':''}>External links</option></select></div><div class="field"><label>Title</label><input name="title" required maxlength="160" value="${esc(x.title)}"></div><div class="field"><label>Description</label><textarea name="description" rows="2">${esc(x.description||'')}</textarea></div><div class="field"><label>Formation stage</label><select name="formation_stage"><option value="">All stages</option>${stageOptionsHtml}</select></div><div class="field"><label>Replace file (optional, up to 200 MB)</label><input name="file" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.epub,.txt,.rtf,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac,.mp4,.webm,.ogv,.mov,.avi,.mkv,.jpg,.jpeg,.png,.webp,.gif"><small class="muted">Leave empty to keep the current file.</small></div><div class="field"><label>External URL (optional)</label><input name="external_url" type="url" value="${esc(x.external_url||'')}" placeholder="https://..."></div><label class="check-row"><input type="checkbox" name="published" ${x.published?'checked':''}> Published</label><button class="btn btn-dark" type="submit">Save changes</button></form>`);
 $('#teacherForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await teacherSave(role,'Learning Materials',async()=>{
  const file=f.get('file');let storagePath=x.storage_path||null;let uploadedPath=null;
  if(file&&file.size){if(file.size>200*1024*1024)throw new Error('File exceeds the 200 MB bucket limit.');const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,'_');uploadedPath=`resources/${crypto.randomUUID()}-${safe}`;const {error}=await supabaseClient.storage.from(x.storage_bucket||'franciscan-learning').upload(uploadedPath,file,{contentType:file.type||'application/octet-stream',upsert:false});if(error)throw error;storagePath=uploadedPath;}
  let resourceType=f.get('resource_type');if(resourceType==='document'&&file&&/\.pdf$/i.test(file.name))resourceType='pdf';
  const external=f.get('external_url').trim();if(!storagePath&&!external){if(uploadedPath)await supabaseClient.storage.from(x.storage_bucket||'franciscan-learning').remove([uploadedPath]);throw new Error('Choose a file or provide an external URL.');}
  const {error}=await supabaseClient.from('formation_resources').update({title:f.get('title').trim(),description:f.get('description').trim()||null,resource_type:resourceType,storage_bucket:x.storage_bucket||'franciscan-learning',storage_path:storagePath,external_url:external||null,formation_stage:f.get('formation_stage')||null,published:f.get('published')==='on'}).eq('id',id);
  if(error){if(uploadedPath)await supabaseClient.storage.from(x.storage_bucket||'franciscan-learning').remove([uploadedPath]);throw error;}
  if(uploadedPath&&x.storage_path)await supabaseClient.storage.from(x.storage_bucket||'franciscan-learning').remove([x.storage_path]);
 });};
}
async function deleteLearningResource(role,id){
 if(!['minister','teacher'].includes(role)){notify('Your role cannot manage learning materials.');return;}
 if(!confirm('Delete this learning material? This removes its library record and stored file. This action cannot be undone.'))return;
 const rows=await dbRows('formation_resources','id,title,storage_bucket,storage_path',q=>q.eq('id',id).limit(1));const x=rows[0];if(!x){notify('This learning resource could not be found.');return;}
 const {error}=await supabaseClient.from('formation_resources').delete().eq('id',id);if(error){notify(error.message||'The learning resource could not be deleted.');return;}
 if(x.storage_path){const {error:storageError}=await supabaseClient.storage.from(x.storage_bucket||'franciscan-learning').remove([x.storage_path]);if(storageError)notify('The library record was deleted, but its stored file could not be removed: '+storageError.message);else notify('Learning material deleted.');}else notify('Learning material deleted.');
 await loadPortalPage(role,'Learning Materials');
}
async function teacherSave(role,page,save){const form=$('#teacherForm'),btn=form?.querySelector('button[type="submit"]');if(btn){btn.disabled=true;btn.textContent='Saving…';}try{await save();closeModal();notify('Formation record saved.');await loadPortalPage(role,page);}catch(e){notify(e.message||'Could not save the formation record.');if(btn){btn.disabled=false;btn.textContent='Try again';}}}
async function editTeacherLesson(role,id){const rows=await dbRows('formation_lessons','id,title,description,topic,formation_stage,lesson_content,status',q=>q.eq('id',id).limit(1));const x=rows[0];if(!x)return;openModal(`<div class="section-kicker">FORMATION LESSON</div><h2>Edit lesson</h2><form id="teacherForm"><div class="field"><label>Title</label><input name="title" required value="${esc(x.title)}"></div><div class="field"><label>Topic</label><input name="topic" value="${esc(x.topic||'')}"></div><div class="field"><label>Stage</label><select name="formation_stage"><option value="">All stages</option>${FORMATION_STAGES.map(v=>`<option ${v===x.formation_stage?'selected':''}>${esc(v)}</option>`).join('')}</select></div><div class="field"><label>Description</label><textarea name="description">${esc(x.description||'')}</textarea></div><div class="field"><label>Content</label><textarea name="lesson_content" rows="7" required>${esc(x.lesson_content||'')}</textarea></div><button class="btn btn-dark" type="submit">Save changes</button></form>`);$('#teacherForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await teacherSave(role,'Formation Lessons',async()=>{const {error}=await supabaseClient.from('formation_lessons').update({title:f.get('title').trim(),topic:f.get('topic').trim()||null,formation_stage:f.get('formation_stage')||null,description:f.get('description').trim()||null,lesson_content:f.get('lesson_content').trim(),updated_at:new Date().toISOString()}).eq('id',id);if(error)throw error;});};}
async function updateLessonStatus(role,id,status){const {error}=await supabaseClient.from('formation_lessons').update({status,updated_at:new Date().toISOString()}).eq('id',id);if(error){notify(error.message);return;}notify(`Lesson ${status}.`);await loadPortalPage(role,'Formation Lessons');}

async function renderLiveNotifications(role,user){
  let legacy=[],community=[];
  try{legacy=await dbRows('exec_ops_notifications','id,title,message,module_key,record_id,is_read,created_at',q=>q.eq('recipient_id',user.id).order('created_at',{ascending:false}).limit(100));}catch(e){}
  try{community=await dbRows('jufra_community_notifications','id,title,message,notification_type,read_at,created_at,room_id,message_id,status_id,resource_id,private_conversation_id,actor_id',q=>q.eq('recipient_id',user.id).order('created_at',{ascending:false}).limit(100));}catch(e){}
  const items=[...legacy.map(x=>({...x,_source:'legacy',_read:!!x.is_read,_category:x.module_key||'Notification'})),...community.map(x=>({...x,_source:'community',_read:!!x.read_at,_category:x.notification_type||'Community'}))].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  const unread=items.filter(x=>!x._read).length;
  let broadcastForm='';if(role==='minister'){const people=await dbRows('profiles','id,full_name,role',q=>q.eq('active',true).order('full_name',{ascending:true}).limit(500));broadcastForm=`<div class="application-card jufra-broadcast-card"><h3>Send a push announcement</h3><p class="muted">Send a portal notification and phone push alert to all members, a role, or one person.</p><form id="jufraPushBroadcastForm"><div class="field"><label>Audience</label><select name="audience" id="jufraPushAudience"><option value="all">Everyone</option><option value="role">Selected role</option><option value="user">One person</option></select></div><div class="field" id="jufraPushRoleField" hidden><label>Role</label><select name="target_role"><option value="member">Members</option><option value="minister">Minister</option><option value="vice_chairperson">Vice Chairperson</option><option value="secretary">Secretary</option><option value="treasurer">Treasurer</option><option value="teacher_formator">Teachers / Formators</option></select></div><div class="field" id="jufraPushUserField" hidden><label>Person</label><select name="target_user_id">${people.map(p=>`<option value="${esc(p.id)}">${esc(p.full_name||'JUFRA user')} · ${esc(roleNames[uiRoleFromDatabase(p.role)]||p.role)}</option>`).join('')}</select></div><div class="field"><label>Notification title</label><input name="title" maxlength="80" required placeholder="e.g. JUFRA Meeting Reminder"></div><div class="field"><label>Message</label><textarea name="message" maxlength="240" rows="3" required placeholder="Write your announcement…"></textarea></div><button class="btn btn-dark" type="submit">Send notification</button></form></div>`;}
  return `${broadcastForm}<div class="application-summary jufra-notification-summary"><b>${unread}</b><span>Unread notifications · ${items.length} total</span></div><div class="jufra-notification-tools"><label class="jufra-notification-search"><span aria-hidden="true">⌕</span><input id="jufraNotificationSearch" type="search" placeholder="Search notifications…" aria-label="Search notifications"></label><div class="jufra-notification-filters" role="group" aria-label="Filter notifications"><button type="button" class="is-active" data-notification-filter="all" aria-pressed="true">All <span>${items.length}</span></button><button type="button" data-notification-filter="unread" aria-pressed="false">Unread <span>${unread}</span></button></div><button class="btn btn-outline btn-small" id="markAllJufraNotifications" ${unread===0?'disabled':''}>Mark all as read</button></div><div class="notification-list" id="jufraNotificationList">${items.map(x=>`<article class="application-card jufra-notification-card ${x._read?'is-read':'is-unread'}" data-open-notification="${esc(x.id)}" data-notification-source="${x._source}" data-notification-type="${esc(x.notification_type||x.module_key||'')}" data-notification-room="${esc(x.room_id||'')}" data-notification-message="${esc(x.message_id||'')}" data-notification-status="${esc(x.status_id||'')}" data-notification-resource="${esc(x.resource_id||'')}" data-private-conversation="${esc(x.private_conversation_id||'')}" data-notification-actor="${esc(x.actor_id||'')}" data-notification-module="${esc(x.module_key||'')}" data-notification-record="${esc(x.record_id||'')}" role="button" tabindex="0" aria-label="Open notification: ${esc(x.title)}"><div class="application-card-head"><b>${esc(x.title)}</b>${statusPill(x._read?'Read':'Unread')}</div><p>${esc(x.message||'')}</p><small>${esc(x._category)} · ${esc(dateText(x.created_at))}</small><div class="application-actions"><button type="button" class="btn btn-outline btn-small" data-open-notification-action>Open notification →</button></div></article>`).join('')||'<p class="muted">You have no notifications.</p>'}</div>`;
}
async function renderNotificationPreferences(user){
  let row={};try{const rows=await dbRows('jufra_notification_preferences','chat_messages,status_replies,status_reactions,announcements,meeting_reminders,responsibilities,formation_updates',q=>q.eq('user_id',user.id).limit(1));row=rows[0]||{};}catch(e){}
  const fields=[['chat_messages','Chat messages'],['status_replies','Status replies'],['status_reactions','Status reactions'],['announcements','Announcements'],['meeting_reminders','Meeting reminders'],['responsibilities','Responsibilities and task updates'],['formation_updates','Formation and quiz updates'],['membership_updates','Membership application updates']];
  let pushSupported=('Notification' in window)&&('serviceWorker' in navigator)&&('PushManager' in window);let pushOn=false;if(pushSupported&&Notification.permission==='granted'){try{const reg=await navigator.serviceWorker.getRegistration('/');pushOn=!!(await reg?.pushManager?.getSubscription());}catch(e){}}
  return `<div class="application-card jufra-push-settings"><h3>Phone push notifications</h3><p class="muted">${pushSupported?'Allow JUFRA to send alerts to this phone or computer, even when the portal is not open.':'This browser does not support phone push notifications.'}</p><p id="jufraPushState" class="muted">${pushOn?'Phone notifications are enabled.':(pushSupported?'Phone notifications are not enabled.':'Use a supported browser such as Chrome or Safari.')}</p><div class="application-actions"><button class="btn btn-dark" id="jufraEnablePush" type="button" ${!pushSupported||pushOn?'disabled':''}>Enable phone notifications</button><button class="btn btn-outline" id="jufraDisablePush" type="button" ${!pushOn?'disabled':''}>Turn off phone notifications</button><button class="btn btn-outline" id="jufraTestPush" type="button" ${!pushOn?'disabled':''}>Send test notification</button></div></div><div class="application-card"><h3>Notification preferences</h3><p class="muted">Choose which community alerts you want to receive. You can still view your notification history at any time.</p><form id="jufraNotificationPreferencesForm">${fields.map(([key,label])=>`<label class="check-row"><input type="checkbox" name="${key}" ${row[key]!==false?'checked':''}> ${label}</label>`).join('')}<button class="btn btn-dark" type="submit">Save preferences</button></form></div>`;
}
async function renderCommunityModeration(role){
  if(role!=='minister')return liveError('Only the Minister can review community reports.');
  const rows=await dbRows('jufra_community_reports','id,target_type,message_id,status_id,reason,review_status,created_at,reporter_id',q=>q.order('created_at',{ascending:false}).limit(200));
  const reporterNames=Object.fromEntries((await communityProfiles(rows.map(x=>x.reporter_id))).map(p=>[p.id,p.full_name]));
  const messageIds=rows.map(x=>x.message_id).filter(Boolean),statusIds=rows.map(x=>x.status_id).filter(Boolean);let messages=[],statuses=[];
  if(messageIds.length)try{messages=await dbRows('jufra_chat_messages','id,message,room_id,sender_id',q=>q.in('id',messageIds));}catch(e){}
  if(statusIds.length)try{statuses=await dbRows('jufra_member_statuses','id,status_text,caption,author_id',q=>q.in('id',statusIds));}catch(e){}
  const lookup=(x)=>x.target_type==='message'?messages.find(m=>m.id===x.message_id):statuses.find(v=>v.id===x.status_id);
  return `<div class="application-summary"><b>${rows.filter(x=>x.review_status==='pending').length}</b><span>Pending community reports</span></div>${rows.length?`<div class="application-list">${rows.map(x=>{const target=lookup(x);const targetUserId=x.target_type==='message'?target?.sender_id:target?.author_id;return `<article class="application-card"><div class="application-card-head"><b>${esc(x.target_type==='message'?'Reported message':'Reported status')}</b>${statusPill(x.review_status)}</div><p><b>Reported content:</b> ${esc(target?.message||target?.status_text||target?.caption||'Content no longer available')}</p><p><b>Reason:</b> ${esc(x.reason)}</p><small>Reported by ${esc(reporterNames[x.reporter_id]||'JUFRA member')} · ${esc(dateText(x.created_at))}</small>${x.review_status==='pending'?`<div class="application-actions"><button class="btn btn-outline btn-small" data-report-review="${esc(x.id)}" data-review-status="reviewed">Mark reviewed</button><button class="btn btn-dark btn-small" data-report-review="${esc(x.id)}" data-review-status="action_taken">Action taken</button><button class="btn btn-outline btn-small" data-report-review="${esc(x.id)}" data-review-status="dismissed">Dismiss</button><button class="btn btn-dark btn-small" data-moderate-hide="${esc(x.id)}" data-target-type="${esc(x.target_type)}" data-target-id="${esc(x.message_id||x.status_id)}">Remove content</button>${targetUserId?`<button class="btn btn-outline btn-small" data-restrict-user="${esc(targetUserId)}">Restrict member 24h</button>`:''}</div>`:''}</article>`}).join('')}</div>`:'<p class="muted">There are no community reports.</p>'}`;
}
async function renderLeadershipAdministration(role){
  if(role!=='minister')return liveError('Only the Minister can manage portal leadership roles.');
  const rows=await dbRows('profiles','id,full_name,email,role,active',q=>q.eq('active',true).order('full_name',{ascending:true}).limit(500));
  const options=[['member','Member'],['minister','Chairperson (Minister)'],['vice_chairperson','Vice Chairperson'],['secretary','Secretary'],['treasurer','Treasurer'],['teacher_formator','Teacher / Formator']];
  return `<div class="notice">Portal roles control which dashboards and administrative permissions an account receives. Only the Minister can change roles. The system protects the active Minister assignment.</div><div class="application-list">${rows.map(p=>`<article class="application-card"><div class="application-card-head"><div><b>${esc(p.full_name||'JUFRA user')}</b><small>${esc(p.email||'Email unavailable')}</small></div>${statusPill(roleNames[uiRoleFromDatabase(p.role)]||p.role)}</div><div class="form-grid"><div class="field"><label for="role-${esc(p.id)}">Portal role</label><select id="role-${esc(p.id)}">${options.map(([value,label])=>`<option value="${value}" ${((p.role==='vice_minister'&&value==='vice_chairperson')||(p.role==='teacher_formater'&&value==='teacher_formator')||p.role===value)?'selected':''}>${label}</option>`).join('')}</select></div><div class="field" style="align-self:end"><button class="btn btn-outline btn-small" type="button" data-save-portal-role="${esc(p.id)}">Save role</button></div></div></article>`).join('')||'<p class="muted">No active portal profiles are available.</p>'}</div>`;
}
async function renderAdminLogs(role){
  if(role!=='minister')return liveError('Only the Minister can view administrative logs.');
  let memberLogs=[],passwordLogs=[],moderationLogs=[],leadershipLogs=[];
  try{leadershipLogs=await dbRows('jufra_leadership_role_audit','id,actor_id,target_user_id,old_role,new_role,created_at',q=>q.order('created_at',{ascending:false}).limit(100));}catch(e){}
  try{moderationLogs=await dbRows('jufra_community_moderation_audit','id,actor_id,target_user_id,action,details,created_at',q=>q.order('created_at',{ascending:false}).limit(100));}catch(e){}
  try{memberLogs=await dbRows('member_admin_audit','id,member_id,actor_id,action,details,created_at',q=>q.order('created_at',{ascending:false}).limit(100));}catch(e){}
  try{passwordLogs=await dbRows('jufra_member_password_audit','id,actor_user_id,target_user_id,action,details,created_at',q=>q.order('created_at',{ascending:false}).limit(100));}catch(e){}
  const all=[...memberLogs.map(x=>({...x,_kind:'Member register',_actor:x.actor_id})),...passwordLogs.map(x=>({...x,_kind:'Password management',_actor:x.actor_user_id})),...moderationLogs.map(x=>({...x,_kind:'Community moderation',_actor:x.actor_id})),...leadershipLogs.map(x=>({...x,_kind:'Leadership roles',_actor:x.actor_id,action:`${x.old_role} → ${x.new_role}`}))].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  const ids=[...new Set(all.flatMap(x=>[x._actor,x.target_user_id]).filter(Boolean))];const names=Object.fromEntries((await communityProfiles(ids)).map(p=>[p.id,p.full_name]));
  return `<div class="application-summary"><b>${all.length}</b><span>Recent administrative actions</span></div>${all.length?`<div class="table-wrap"><table><thead><tr><th>Date</th><th>Area</th><th>Action</th><th>Administrator</th><th>Target</th></tr></thead><tbody>${all.map(x=>`<tr><td>${esc(dateText(x.created_at))}</td><td>${esc(x._kind)}</td><td>${esc(x.action)}</td><td>${esc(names[x._actor]||'Administrator')}</td><td>${esc(names[x.target_user_id]||x.member_id||'—')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No administrative actions have been recorded in the available audit tables.</p>'}`;
}
// Safely stop page-specific realtime subscriptions when changing pages or signing out.
function stopJufraRealtime(){
  ['__jufraPrivateRefreshTimer','__jufraGeneralRefreshTimer'].forEach(key=>{if(window[key])clearTimeout(window[key]);window[key]=null;});
  ['__jufraPrivateDeliveryPoll','__jufraGeneralDeliveryPoll'].forEach(key=>{if(window[key])clearInterval(window[key]);window[key]=null;});
  const channelNames=['__jufraChatRealtimeChannel','__jufraStatusRealtimeChannel','__jufraPrivateRealtimeChannel','__jufraPublicGalleryChannel'];
  channelNames.forEach(name=>{
    const channel=window[name];
    if(channel){
      try{const removal=supabaseClient?.removeChannel(channel);if(removal?.catch)removal.catch(error=>console.warn('Realtime channel cleanup:',error));}
      catch(error){console.warn('Realtime channel cleanup:',error);}
      window[name]=null;
    }
  });
  try{if(typeof window.__jufraPrivateVoiceCleanup==='function')window.__jufraPrivateVoiceCleanup();}catch(error){console.warn('Voice cleanup:',error);}
}
function updateDirectoryPresence(){document.querySelectorAll('[data-presence-user]').forEach(el=>{const online=!!window.__jufraOnlineUsers?.[el.dataset.presenceUser];el.textContent=online?'Online':'Offline';el.classList.toggle('is-online',online);});}
function startJufraGlobalPresence(user){
  if(window.__jufraPresenceChannel)supabaseClient.removeChannel(window.__jufraPresenceChannel);
  const channel=supabaseClient.channel('jufra-global-presence',{config:{presence:{key:user.id}}}).on('presence',{event:'sync'},()=>{const state=channel.presenceState();const online={};Object.values(state).flat().forEach(x=>{if(x.user_id)online[x.user_id]=true;});window.__jufraOnlineUsers=online;updateDirectoryPresence();}).subscribe(async status=>{if(status==='SUBSCRIBED')await channel.track({user_id:user.id,name:currentPortalDisplayName,online_at:new Date().toISOString()});});
  window.__jufraPresenceChannel=channel;
}
async function renderMemberDirectory(role){
  const {data,error}=await supabaseClient.rpc('jufra_list_community_profiles');if(error)throw error;const rows=Array.isArray(data)?data:[];window.__jufraDirectoryRows=rows;
  const cards=await Promise.all(rows.map(async p=>{let photo='';if(p.avatar_path){try{const url=await signedCommunityUrl(p.avatar_path);photo=`<img src="${esc(url)}" alt="${esc(p.full_name)}" loading="lazy">`;}catch(e){}}
    const memberRole=roleNames[uiRoleFromDatabase(p.role)]||p.role||'JUFRA member';return `<article class="jufra-directory-card" data-directory-card="${esc(p.id)}"><div class="jufra-directory-head">${photo||`<span class="jufra-avatar jufra-directory-avatar">${esc(initials(p.full_name))}</span>`}<div><b>${esc(p.full_name||'JUFRA member')}</b><small>${esc(memberRole)}</small><small class="jufra-presence-badge ${window.__jufraOnlineUsers?.[p.id]?'is-online':''}" data-presence-user="${esc(p.id)}">${window.__jufraOnlineUsers?.[p.id]?'Online':'Offline'}</small></div></div><p><b>Membership:</b> ${esc(p.membership_number||'Not linked')}</p><p><b>Formation:</b> ${esc(p.formation_stage||'—')}</p>${p.contact_visible||p.id===currentPortalUser.id?`<p><b>Phone:</b> ${esc(p.phone||'—')}</p><p><b>Email:</b> ${esc(p.email||'—')}</p><p><b>Community:</b> ${esc(p.community_address||'—')}</p>`:'<p class="muted">Contact details are private.</p>'}<div class="jufra-directory-actions"><button class="btn btn-outline btn-small" type="button" data-directory-chat="${esc(p.id)}">Private Message</button>${role==='minister'?`<button class="btn btn-outline btn-small" type="button" data-admin-avatar="${esc(p.id)}">Update photo</button>`:''}</div></article>`;}));
  return `<div class="field"><label for="jufraDirectorySearch">Search JUFRA members</label><input id="jufraDirectorySearch" type="search" placeholder="Search by name, membership number or formation stage…"></div><div class="jufra-directory-grid">${cards.join('')||'<p class="muted">No active member profiles are available.</p>'}</div>`;
}
async function renderMyProfile(role,user,profile){
  const rows=await dbRows('profiles','id,full_name,email,phone,avatar_path,community_address,contact_visible,active',q=>q.eq('id',user.id).limit(1));const own=rows[0]||profile;
  let member=[];try{member=await dbRows('members','membership_number,full_name,date_of_birth,gender,formation_stage,membership_status,joined_on',q=>q.eq('profile_id',user.id).limit(1));}catch(e){}const m=member[0];
  let photo='';if(own.avatar_path){try{const url=await signedCommunityUrl(own.avatar_path);photo=`<img class="member-profile-photo" src="${esc(url)}" alt="Your profile photograph">`;}catch(e){}}
  return `<div class="application-card jufra-profile-page"><div class="member-record-identity jufra-profile-hero"><button class="jufra-profile-photo-launch" id="openJufraPhotoEditor" type="button" aria-label="Change profile photo" title="Change profile photo">${photo||`<span class="jufra-avatar jufra-profile-photo-placeholder">${esc(initials(own.full_name))}</span>`}<span class="jufra-photo-edit-mark" aria-hidden="true">✎</span></button><div><span class="section-kicker">MY JUFRA ACCOUNT</span><h3>${esc(own.full_name||'JUFRA member')}</h3><p class="muted">${esc(roleNames[role]||role)} · ${own.active?'Active account':'Inactive account'}</p><small class="muted">Your profile photo is shared across the member directory, chats and Status.</small><div><button class="btn btn-outline jufra-open-photo-editor" id="openJufraPhotoEditorText" type="button">Edit profile photo</button></div></div></div><section class="jufra-photo-editor" id="jufraPhotoEditor" role="dialog" aria-modal="true" aria-labelledby="jufraPhotoEditorTitle" hidden><div class="jufra-photo-editor-panel"><button class="jufra-photo-editor-close" id="closeJufraPhotoEditor" type="button" aria-label="Close">×</button><span class="section-kicker">ACCOUNT SETTINGS</span><h3 id="jufraPhotoEditorTitle">Edit profile photo</h3><p class="muted">Choose a clear photo for your JUFRA account. You can preview it before saving.</p><div class="jufra-photo-editor-current">${photo||`<span class="jufra-avatar jufra-profile-photo-placeholder">${esc(initials(own.full_name))}</span>`}</div><label class="btn btn-outline jufra-photo-select" for="jufraPhotoEditorFile">Choose a new photo</label><input id="jufraPhotoEditorFile" type="file" accept="image/jpeg,image/png,image/webp" hidden><small class="muted">JPG, PNG or WebP · maximum 5 MB</small><div class="jufra-profile-photo-preview" id="jufraPhotoEditorPreview" aria-live="polite"></div><div class="jufra-photo-editor-actions"><button class="btn btn-outline" id="cancelJufraPhotoEditor" type="button">Cancel</button><button class="btn btn-dark" id="saveJufraPhotoEditor" type="button" disabled>Save photo</button></div><p class="muted jufra-photo-editor-status" id="jufraPhotoEditorStatus" aria-live="polite"></p></div></section><form id="jufraMyProfileForm"><div class="field"><label for="jufraMyEmail">Email address</label><input id="jufraMyEmail" type="email" maxlength="254" required value="${esc(user.email||own.email||'')}"><small class="muted">A confirmation link will be sent before the new email becomes active.</small></div><div class="field"><label for="jufraMyPhone">Phone number</label><input id="jufraMyPhone" type="tel" maxlength="30" value="${esc(own.phone||'')}" placeholder="+260…"></div><div class="field"><label for="jufraMyAddress">Community / Address</label><input id="jufraMyAddress" maxlength="200" value="${esc(own.community_address||'')}"></div><div class="field"><label for="jufraMyPhoto">Profile photograph</label><input id="jufraMyPhoto" type="file" accept="image/jpeg,image/png,image/webp"><small class="muted">JPG, PNG or WebP · up to 5 MB. Choose a photo to preview it before saving.</small><div class="jufra-profile-photo-preview" id="jufraProfilePhotoPreview" aria-live="polite"></div></div><label class="check-row"><input id="jufraContactVisible" type="checkbox" ${own.contact_visible?'checked':''}> Allow my phone, email and community to be visible to active JUFRA members.</label><button class="btn btn-dark" type="submit" id="saveJufraMyProfile">Save profile</button></form>${m?`<hr><h4>Membership information</h4><div class="member-detail-grid"><p><b>Membership number</b><span>${esc(m.membership_number||'—')}</span></p><p><b>Membership status</b><span>${esc(m.membership_status||'—')}</span></p><p><b>Formation stage</b><span>${esc(m.formation_stage||'—')}</span></p><p><b>Joined</b><span>${esc(m.joined_on||'—')}</span></p><p><b>Date of birth</b><span>${esc(m.date_of_birth||'—')}</span></p><p><b>Gender</b><span>${esc(m.gender||'—')}</span></p></div>`:'<p class="muted">A member record has not yet been linked to this account.</p>'}</div>`;
}
function wireLivePanelBase(role,page){
  // Compact WhatsApp-style attachment menu and naturally growing message fields.
  document.querySelectorAll('.jufra-chat-compose').forEach(form=>{
    const field=form.querySelector('textarea');
    const resize=()=>{if(!field)return;field.style.height='auto';field.style.height=Math.min(field.scrollHeight,112)+'px';};
    if(field){field.addEventListener('input',resize);resize();}
    const toggle=form.querySelector('[data-attach-toggle]'),menu=form.querySelector('[data-attach-menu]'),file=form.querySelector('input[type="file"]');
    toggle?.addEventListener('click',()=>{const open=menu?.hidden===true;if(menu)menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));});
    menu?.querySelectorAll('[data-attach-kind]').forEach(option=>option.addEventListener('click',()=>{
      if(!file)return;const kind=option.dataset.attachKind;
      file.accept=kind==='image'?'image/jpeg,image/png,image/webp':kind==='video'?'video/mp4,video/webm':'application/pdf,.doc,.docx,.txt,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      menu.hidden=true;toggle?.setAttribute('aria-expanded','false');file.click();
    }));
  });
  $('#jufraPushAudience')?.addEventListener('change',e=>{const value=e.target.value;$('#jufraPushRoleField').hidden=value!=='role';$('#jufraPushUserField').hidden=value!=='user';});
  $('#jufraPushBroadcastForm')?.addEventListener('submit',async e=>{e.preventDefault();if(role!=='minister')return;const form=e.currentTarget,fd=new FormData(form),button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='Sending…';try{const {data,error}=await supabaseClient.functions.invoke('admin-send-notification',{body:{audience:fd.get('audience'),target_role:fd.get('target_role'),target_user_id:fd.get('target_user_id'),title:String(fd.get('title')||'').trim(),message:String(fd.get('message')||'').trim()}});if(error)throw error;notify(data?.message||'Notification sent.');form.reset();$('#jufraPushRoleField').hidden=true;$('#jufraPushUserField').hidden=true;await loadPortalPage(role,'Notifications');}catch(err){notify(err.message||'Could not send notification.');button.disabled=false;button.textContent='Send notification';}});
  $('#jufraEnablePush')?.addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Enabling…';try{await enableJufraPushNotifications();notify('Phone notifications enabled.');await loadPortalPage(role,'Notification Preferences');}catch(err){notify(err.message||'Could not enable notifications.');b.disabled=false;b.textContent='Enable phone notifications';}});
  $('#jufraDisablePush')?.addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;try{await disableJufraPushNotifications();notify('Phone notifications turned off.');await loadPortalPage(role,'Notification Preferences');}catch(err){notify(err.message||'Could not turn off notifications.');b.disabled=false;}});
  $('#jufraTestPush')?.addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Sending…';try{const {data,error}=await supabaseClient.functions.invoke('send-test-push',{body:{}});if(error)throw error;notify(data?.message||'Test notification sent.');}catch(err){notify(err.message||'Could not send test notification.');}finally{b.disabled=false;b.textContent='Send test notification';}});
  $('#jufraDirectorySearch')?.addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('[data-directory-card]').forEach(card=>card.hidden=!card.textContent.toLowerCase().includes(q));});
  document.querySelectorAll('[data-directory-chat]').forEach(b=>b.onclick=()=>{window.__jufraPrivateChatOtherUserId=b.dataset.directoryChat;loadPortalPage(role,'Private Chats');});
  document.querySelectorAll('[data-admin-avatar]').forEach(b=>b.onclick=async()=>{if(role!=='minister')return;const targetId=b.dataset.adminAvatar;const picker=document.createElement('input');picker.type='file';picker.accept='image/jpeg,image/png,image/webp';picker.onchange=async()=>{const file=picker.files?.[0];if(!file)return;if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){notify('Choose a JPG, PNG or WebP image smaller than 5 MB.');return;}b.disabled=true;b.textContent='Uploading…';try{const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';const path=`${currentPortalUser.id}/profile-managed/${targetId}-${crypto.randomUUID()}.${ext}`;const up=await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).upload(path,file,{contentType:file.type,upsert:false});if(up.error)throw up.error;const result=await supabaseClient.rpc('jufra_admin_update_member_avatar',{p_target_user_id:targetId,p_avatar_path:path});if(result.error){await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).remove([path]);throw result.error;}window.__jufraAvatarCacheBust=Date.now();notify('Member profile photo updated.');await loadPortalPage(role,'Member Directory');}catch(err){notify(err.message||'Could not update member photo.');b.disabled=false;b.textContent='Update photo';}};picker.click();});
  if(page==='Private Chats'){
    document.querySelectorAll('[data-private-open]').forEach(b=>b.onclick=()=>{window.__jufraPrivateConversationId=b.dataset.privateOpen;try{sessionStorage.setItem('jufra-private-active-conversation',b.dataset.privateOpen);}catch(_){}window.__jufraPrivateChatOtherUserId=null;window.__jufraPrivateSearchQuery='';loadPortalPage(role,'Private Chats');});
    document.querySelectorAll('[data-private-start]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{window.__jufraPrivateChatOtherUserId=b.dataset.privateStart;window.__jufraPrivateConversationId=null;await loadPortalPage(role,'Private Chats');}catch(err){notify(err.message||'Could not start private chat.');b.disabled=false;}});
    $('#jufraPrivateSearch')?.addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();document.querySelectorAll('[data-private-start],[data-private-conversation-search]').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q));});
    $('#jufraPrivateBack')?.addEventListener('click',()=>{window.__jufraPrivateConversationId=null;try{sessionStorage.removeItem('jufra-private-active-conversation');}catch(_){}window.__jufraPrivateSearchQuery='';loadPortalPage(role,'Private Chats');});
    $('#jufraPrivateSearchButton')?.addEventListener('click',()=>{window.__jufraPrivateSearchQuery=$('#jufraPrivateMessageSearch')?.value.trim()||'';loadPortalPage(role,'Private Chats');});
    $('#jufraPrivateMessageSearch')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#jufraPrivateSearchButton')?.click();}});
    $('#jufraPrivateSearchClear')?.addEventListener('click',()=>{window.__jufraPrivateSearchQuery='';loadPortalPage(role,'Private Chats');});
    $('#jufraPrivateSharedMedia')?.addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'Show all messages':'Shared media';$('#jufraPrivateMessages')?.classList.toggle('only-shared-media',on);});
    $('#jufraPrivateClear')?.addEventListener('click',()=>{if(!confirm('Clear this conversation from your view on this device? The other person will keep their messages.'))return;const cid=$('#jufraPrivateSend')?.dataset.conversation;if(!cid)return;localStorage.setItem('jufra-private-cleared-'+cid,String(Date.now()));window.__jufraPrivateMessages=[];$('#jufraPrivateMessages').innerHTML='<p class="muted">Conversation cleared from your view. New messages will appear here.</p>';notify('Conversation cleared for you on this device.');});
    $('#jufraPrivateReport')?.addEventListener('click',async()=>{const reason=prompt('Why are you reporting this member?');if(!reason||!reason.trim())return;const cid=$('#jufraPrivateSend')?.dataset.conversation;const other=(window.__jufraPrivateConversationOtherId||'');const {error}=await supabaseClient.from('jufra_private_chat_reports').insert({reporter_id:currentPortalUser.id,conversation_id:cid,reported_user_id:other,reason:reason.trim().slice(0,500)});if(error)notify(error.message);else notify('Report submitted to JUFRA moderators.');});
    $('#jufraPrivateBlock')?.addEventListener('click',async e=>{const b=e.currentTarget,cid=$('#jufraPrivateSend')?.dataset.conversation;const other=window.__jufraPrivateConversationOtherId;if(!other)return;const blocked=b.dataset.blocked==='true';if(!blocked&&!confirm('Block this member? They will no longer be able to send you private messages.'))return;const result=blocked?await supabaseClient.from('jufra_private_chat_blocks').delete().eq('blocker_id',currentPortalUser.id).eq('blocked_id',other):await supabaseClient.from('jufra_private_chat_blocks').insert({blocker_id:currentPortalUser.id,blocked_id:other});if(result.error)notify(result.error.message);else{notify(blocked?'Member unblocked.':'Member blocked.');await loadPortalPage(role,'Private Chats');}});
    const privateMuteKey='jufra-private-muted-'+($('#jufraPrivateSend')?.dataset.conversation||'');const muteButton=$('#jufraPrivateMute');if(muteButton){const muted=localStorage.getItem(privateMuteKey)==='1';muteButton.setAttribute('aria-pressed',String(muted));muteButton.textContent=muted?'Unmute this chat':'Mute this chat';muteButton.addEventListener('click',()=>{const next=muteButton.getAttribute('aria-pressed')!=='true';localStorage.setItem(privateMuteKey,next?'1':'0');muteButton.setAttribute('aria-pressed',String(next));muteButton.textContent=next?'Unmute this chat':'Mute this chat';notify(next?'This chat is muted on this device.':'Chat notifications are unmuted on this device.');});}
    $('#jufraPrivateSound')?.addEventListener('change',e=>{window.__jufraPrivateSoundEnabled=e.target.checked;try{localStorage.setItem('jufraPrivateSoundEnabled',e.target.checked?'1':'0');}catch(_){};});
    $('#jufraPrivateSentColor')?.addEventListener('input',e=>{document.documentElement.style.setProperty('--jufra-chat-sent-color',e.target.value);try{localStorage.setItem('jufraSentChatColor',e.target.value);}catch(_){}});
    $('#jufraPrivateReceivedColor')?.addEventListener('input',e=>{document.documentElement.style.setProperty('--jufra-chat-received-color',e.target.value);try{localStorage.setItem('jufraReceivedChatColor',e.target.value);}catch(_){}});
    const box=$('#jufraPrivateMessages');let replyTo=null;
    // One-tap attachment viewer: open the whole media tile, not just tiny controls.
    box?.addEventListener('click',async e=>{
      const tile=e.target.closest('[data-private-open-media]');if(!tile)return;
      if(e.target.closest('a,audio,video,input') && !e.target.closest('[data-private-open-media]'))return;
      const kind=tile.dataset.kind||'file',url=tile.dataset.url,name=tile.dataset.name||'Shared attachment';if(!url)return;
      if(kind==='file'){window.open(url,'_blank','noopener');return;}
      let viewer=document.getElementById('jufraPrivateMediaViewer');
      if(!viewer){viewer=document.createElement('div');viewer.id='jufraPrivateMediaViewer';viewer.className='jufra-private-media-viewer';viewer.innerHTML='<div class="jufra-private-media-viewer-panel" role="dialog" aria-modal="true" aria-label="Shared attachment"><button type="button" class="jufra-private-media-close" aria-label="Close">×</button><div class="jufra-private-media-stage"></div><div class="jufra-private-media-caption"></div></div>';document.body.append(viewer);viewer.addEventListener('click',ev=>{if(ev.target===viewer||ev.target.closest('.jufra-private-media-close')){viewer.querySelector('.jufra-private-media-stage').innerHTML='';viewer.classList.remove('is-open');document.body.classList.remove('jufra-media-viewer-open');}});document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&viewer.classList.contains('is-open')){viewer.querySelector('.jufra-private-media-stage').innerHTML='';viewer.classList.remove('is-open');document.body.classList.remove('jufra-media-viewer-open');}});}
      const stage=viewer.querySelector('.jufra-private-media-stage');viewer.querySelector('.jufra-private-media-caption').textContent=name;
      stage.innerHTML=kind==='image'?`<img src="${safeText(url)}" alt="${safeText(name)}">`:kind==='video'?`<video src="${safeText(url)}" controls autoplay playsinline></video>`:`<audio src="${safeText(url)}" controls autoplay></audio>`;
      viewer.classList.add('is-open');document.body.classList.add('jufra-media-viewer-open');
      if(kind==='video'||kind==='audio'){const media=stage.querySelector('video,audio');try{await media.play();}catch(_){}}
    });
    box?.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.privateReply||b.dataset.privateCopy||b.dataset.privateEdit||b.dataset.privateDelete||b.dataset.privateReact;if(!id)return;const m=(window.__jufraPrivateMessages||[]).find(x=>x.id===id);if(b.dataset.privateReply){replyTo=id;const p=$('#jufraPrivateReplyPreview');p.hidden=false;p.textContent='Replying to: '+(m?.message||'message')+' ';const c=document.createElement('button');c.type='button';c.textContent='Cancel';c.onclick=()=>{replyTo=null;p.hidden=true;};p.append(c);$('#jufraPrivateText')?.focus();return;}if(b.dataset.privateCopy){try{await navigator.clipboard.writeText(m?.message||'');notify('Message copied.');}catch(_){notify('Could not copy message.');}return;}if(b.dataset.privateEdit){const v=prompt('Edit your message:',m?.message||'');if(v===null||!v.trim())return;const {error}=await supabaseClient.from('jufra_private_messages').update({message:v.trim(),edited_at:new Date().toISOString()}).eq('id',id).eq('sender_id',currentPortalUser.id);if(error)notify(error.message);else loadPortalPage(role,'Private Chats');return;}if(b.dataset.privateDelete){if(!confirm('Delete this message?'))return;const {error}=await supabaseClient.from('jufra_private_messages').update({deleted_at:new Date().toISOString(),message:'',attachments:[]}).eq('id',id).eq('sender_id',currentPortalUser.id);if(error)notify(error.message);else loadPortalPage(role,'Private Chats');return;}if(b.dataset.privateReact){const {data:existing}=await supabaseClient.from('jufra_private_message_reactions').select('id').eq('message_id',id).eq('user_id',currentPortalUser.id).eq('emoji',b.dataset.emoji).maybeSingle();const result=existing?await supabaseClient.from('jufra_private_message_reactions').delete().eq('id',existing.id):await supabaseClient.from('jufra_private_message_reactions').insert({message_id:id,user_id:currentPortalUser.id,emoji:b.dataset.emoji});if(result.error)notify(result.error.message);else loadPortalPage(role,'Private Chats');}});
    const privateFileInput=$('#jufraPrivateFile'),privateFilePreview=$('#jufraPrivateFilePreview');
    let privatePreviewUrl=null;
    privateFileInput?.addEventListener('change',()=>{
      if(privatePreviewUrl){URL.revokeObjectURL(privatePreviewUrl);privatePreviewUrl=null;}
      const f=privateFileInput.files?.[0];
      if(!privateFilePreview)return;
      if(!f){privateFilePreview.hidden=true;privateFilePreview.innerHTML='';return;}
      if(f.size>10*1024*1024){notify('Attachments must be 10 MB or smaller.');privateFileInput.value='';privateFilePreview.hidden=true;privateFilePreview.innerHTML='';return;}
      const isImage=f.type.startsWith('image/'),isVideo=f.type.startsWith('video/');
      let preview='';
      if(isImage||isVideo){privatePreviewUrl=URL.createObjectURL(f);preview=isImage?`<img src="${privatePreviewUrl}" alt="Selected image preview">`:`<video src="${privatePreviewUrl}" controls playsinline></video>`;}
      else preview=`<span class="jufra-private-file-preview-icon">${f.type.startsWith('audio/')?'♫':'📎'}</span>`;
      privateFilePreview.innerHTML=`<div class="jufra-private-file-preview-content">${preview}<div class="jufra-private-file-preview-meta"><strong>${safeText(f.name)}</strong><small>${safeText(f.type||'File')} · ${(f.size/1024/1024).toFixed(2)} MB</small><span>Ready to send</span></div><button type="button" class="jufra-private-file-preview-remove" aria-label="Remove selected attachment">×</button></div>`;
      privateFilePreview.hidden=false;
      privateFilePreview.querySelector('.jufra-private-file-preview-remove')?.addEventListener('click',()=>{privateFileInput.value='';privateFilePreview.hidden=true;privateFilePreview.innerHTML='';if(privatePreviewUrl){URL.revokeObjectURL(privatePreviewUrl);privatePreviewUrl=null;}});
    });
    $('#jufraPrivateSend')?.addEventListener('submit',async e=>{
      e.preventDefault();
      const form=e.currentTarget,field=$('#jufraPrivateText'),message=field.value.trim(),file=$('#jufraPrivateFile')?.files?.[0],btn=form.querySelector('button[type=submit]');
      window.__jufraPrivateConversationId=form.dataset.conversation;try{sessionStorage.setItem('jufra-private-active-conversation',form.dataset.conversation);}catch(_){}
      if(!message&&!file)return;
      btn.disabled=true;btn.textContent='Sending…';
      let path=null;
      try{
        const attachments=[];
        if(file){
          if(file.size>10*1024*1024)throw new Error('Attachments must be 10 MB or smaller.');
          const allowed=['image/jpeg','image/png','image/webp','application/pdf','text/plain','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','video/mp4','video/webm','audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/webm','audio/x-m4a'];
          if(!allowed.includes(file.type))throw new Error('This file type is not supported.');
          path=`${currentPortalUser.id}/${form.dataset.conversation}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
          const {error:up}=await supabaseClient.storage.from('jufra-private-chat-files').upload(path,file,{contentType:file.type,upsert:false});
          if(up)throw up;
          attachments.push({path,name:file.name,mime_type:file.type,size:file.size});
        }
        const {data:sent,error}=await supabaseClient.from('jufra_private_messages')
          .insert({conversation_id:form.dataset.conversation,sender_id:currentPortalUser.id,message:message||(attachments.length?'📎 Attachment':''),attachments,reply_to_id:replyTo})
          .select('id,conversation_id,sender_id,message,created_at,read_at,attachments,reply_to_id,edited_at,deleted_at').single();
        if(error)throw error;

        // Update only the open thread. Re-rendering the entire portal here
        // caused a visible page refresh after every successful send.
        const sentAt=sent.created_at||new Date().toISOString();
        const oldMessages=window.__jufraPrivateMessages||[];
        const replied=replyTo?oldMessages.find(m=>m.id===replyTo):null;
        let attachmentHtml='';
        for(const a of attachments){
          try{
            let resolvedUrl='',urlErrors=[];
            for(const bucket of ['jufra-private-chat-files','jufra-community-media']){const result=await supabaseClient.storage.from(bucket).createSignedUrl(a.path,3600);if(!result.error&&result.data?.signedUrl){resolvedUrl=result.data.signedUrl;break;}urlErrors.push(`${bucket}: ${result.error?.message||'No signed URL returned'}`);}
            if(!resolvedUrl)throw new Error(urlErrors.join(' | ')||'No storage URL returned');
            const url=safeText(resolvedUrl);
            if(a.mime_type?.startsWith('image/'))attachmentHtml+=`<a class="jufra-chat-attachment-image" href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${safeText(a.name||'Shared image')}"><small>${safeText(a.name||'Image')}</small></a>`;
            else if(a.mime_type?.startsWith('video/'))attachmentHtml+=`<video controls playsinline preload="metadata" src="${url}" style="max-width:100%;border-radius:12px;"></video>`;
            else if(a.mime_type?.startsWith('audio/'))attachmentHtml+=`<div class="jufra-chat-audio"><div class="jufra-chat-audio-title">♫ ${safeText(a.name||'Audio message')}</div><audio controls preload="metadata" src="${url}"></audio></div>`;
            else attachmentHtml+=`<a class="jufra-chat-attachment" href="${url}" download="${safeText(a.name||'attachment')}" target="_blank" rel="noopener">${safeText(a.name||'Attachment')} · Download</a>`;
          }catch(_){attachmentHtml+=`<span class="muted">${safeText(a.name||'Attachment')} (unavailable)</span>`;}
        }
        const replyHtml=replied?`<div class="jufra-chat-reply-quote">Replying to ${replied.sender_id===currentPortalUser.id?'you':'the other person'}: ${safeText(replied.message||'Message')}</div>`:'';
        const bubble=`<article class="jufra-private-bubble mine" data-private-message="${safeText(sent.id)}"><div class="jufra-private-message-head"><b>You</b><time>${safeText(dateText(sentAt))}</time></div>${replyHtml}<p>${safeText(sent.message||'')}</p>${attachmentHtml}<div class="jufra-chat-actions"><button type="button" data-private-reply="${safeText(sent.id)}">Reply</button><button type="button" data-private-copy="${safeText(sent.id)}">Copy</button><button type="button" data-private-edit="${safeText(sent.id)}">Edit</button><button type="button" data-private-delete="${safeText(sent.id)}">Delete</button></div><small class="jufra-read-state is-sent">✓ Sent</small></article>`;
        window.__jufraPrivateMessages=[...oldMessages,sent];
        const messageList=$('#jufraPrivateMessages');
        if(messageList){const empty=messageList.querySelector('p.muted');if(empty)empty.remove();messageList.insertAdjacentHTML('beforeend',bubble);messageList.scrollTop=messageList.scrollHeight;}
        const conversationCard=Array.from(document.querySelectorAll('[data-private-open]')).find(el=>el.dataset.privateOpen===form.dataset.conversation);
        if(conversationCard){const preview=conversationCard.querySelector('small');if(preview)preview.textContent=sent.message|| (attachments.length?'Attachment':'');const time=conversationCard.querySelector('time');if(time)time.textContent=new Date(sentAt).toLocaleDateString();}
        field.value='';if($('#jufraPrivateFile'))$('#jufraPrivateFile').value='';if(privateFilePreview){privateFilePreview.hidden=true;privateFilePreview.innerHTML='';}if(privatePreviewUrl){URL.revokeObjectURL(privatePreviewUrl);privatePreviewUrl=null;}replyTo=null;$('#jufraPrivateReplyPreview').hidden=true;field.focus();
      }catch(err){
        if(path)await supabaseClient.storage.from('jufra-private-chat-files').remove([path]);
        notify(err.message||'Could not send private message.');
      }finally{btn.disabled=false;btn.textContent='Send';}
    });
    const conversationId=$('#jufraPrivateSend')?.dataset.conversation;
    if(conversationId){
      if(window.__jufraPrivateRealtimeChannel)supabaseClient.removeChannel(window.__jufraPrivateRealtimeChannel);
      const channel=supabaseClient.channel('jufra-private-thread-'+conversationId,{config:{presence:{key:currentPortalUser.id},broadcast:{self:false}}}).on('postgres_changes',{event:'*',schema:'public',table:'jufra_private_messages',filter:`conversation_id=eq.${conversationId}`},payload=>{if(payload.eventType==='INSERT'&&payload.new?.id)window.__jufraPrivateLastSeenMessageId=payload.new.id;if(payload.eventType==='INSERT'&&payload.new?.sender_id===currentPortalUser.id)return;if(payload.eventType==='INSERT'&&payload.new?.sender_id!==currentPortalUser.id&&window.__jufraPrivateSoundEnabled&&localStorage.getItem('jufra-private-muted-'+conversationId)!=='1'){try{const C=window.AudioContext||window.webkitAudioContext;if(C){const c=new C(),o=c.createOscillator(),g=c.createGain();o.frequency.value=660;g.gain.value=.04;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.12);o.onended=()=>c.close();}}catch(_){}}if(window.__jufraCurrentPortalPage==='Private Chats')scheduleJufraChatRefresh('Private',()=>refreshJufraPrivateThreadInPlace(role,conversationId));}).on('postgres_changes',{event:'*',schema:'public',table:'jufra_private_message_reactions'},payload=>{const id=payload.new?.message_id||payload.old?.message_id;if(id&&(window.__jufraPrivateMessages||[]).some(m=>m.id===id)&&window.__jufraCurrentPortalPage==='Private Chats')scheduleJufraChatRefresh('Private',()=>refreshJufraPrivateThreadInPlace(role,conversationId));}).on('broadcast',{event:'typing'},payload=>{if(payload.payload?.user_id!==currentPortalUser.id){const el=$('#jufraPrivateTyping');if(el)el.textContent=(payload.payload?.name||'The other person')+' is typing…';}}).on('presence',{event:'sync'},()=>{const state=channel.presenceState();const count=Object.keys(state).length;const el=$('#jufraPrivatePresence');if(el)el.textContent=(count>1?'Online':'Offline')+' · Private one-to-one conversation';}).subscribe(async status=>{if(status==='SUBSCRIBED'){try{await channel.track({user_id:currentPortalUser.id,name:currentPortalDisplayName,online_at:new Date().toISOString()});}catch(trackError){console.warn('Private chat presence track:',trackError);}scheduleJufraChatRefresh('Private',()=>refreshJufraPrivateThreadInPlace(role,conversationId),0);}else if(['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status)){console.warn('Private chat Realtime status:',status);scheduleJufraChatRefresh('Private',()=>refreshJufraPrivateThreadInPlace(role,conversationId),0);}});window.__jufraPrivateRealtimeChannel=channel;
      startJufraChatDeliveryPolling('Private','jufra_private_messages','conversation_id',conversationId,
        ()=>window.__jufraCurrentPortalPage==='Private Chats'&&$('#jufraPrivateSend')?.dataset.conversation===conversationId,
        ()=>refreshJufraPrivateThreadInPlace(role,conversationId));
      $('#jufraPrivateText')?.addEventListener('input',()=>channel.send({type:'broadcast',event:'typing',payload:{user_id:currentPortalUser.id,name:currentPortalDisplayName}}));
      const msgBox=$('#jufraPrivateMessages');if(msgBox)msgBox.scrollTop=msgBox.scrollHeight;
      wireJufraPrivateVoiceNotes(conversationId);
    }
  }else if(window.__jufraPrivateRealtimeChannel){supabaseClient.removeChannel(window.__jufraPrivateRealtimeChannel);window.__jufraPrivateRealtimeChannel=null;if(window.__jufraPrivateVoiceCleanup)window.__jufraPrivateVoiceCleanup();}

  $('#jufraNotificationPreferencesForm')?.addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;const values={user_id:currentPortalUser.id,chat_messages:form.elements.chat_messages.checked,status_replies:form.elements.status_replies.checked,status_reactions:form.elements.status_reactions.checked,announcements:form.elements.announcements.checked,meeting_reminders:form.elements.meeting_reminders.checked,responsibilities:form.elements.responsibilities.checked,formation_updates:form.elements.formation_updates.checked,membership_updates:form.elements.membership_updates.checked,updated_at:new Date().toISOString()};const {error}=await supabaseClient.from('jufra_notification_preferences').upsert(values,{onConflict:'user_id'});if(error)notify(error.message);else notify('Notification preferences saved.');});
  $('#jufraMyPhoto')?.addEventListener('change',e=>{const file=e.target.files?.[0],box=$('#jufraProfilePhotoPreview');if(!box)return;box.innerHTML='';if(!file)return;if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){notify('Choose a JPG, PNG or WebP image smaller than 5 MB.');e.target.value='';return;}const img=document.createElement('img');img.alt='Selected profile photo preview';img.src=URL.createObjectURL(file);img.onload=()=>URL.revokeObjectURL(img.src);box.append(img);});
  const photoEditor=$('#jufraPhotoEditor'),photoEditorFile=$('#jufraPhotoEditorFile'),photoEditorSave=$('#saveJufraPhotoEditor');
  const openPhotoEditor=()=>{if(!photoEditor)return;photoEditor.hidden=false;document.body.classList.add('jufra-photo-editor-open');photoEditorFile?.focus();};
  const closePhotoEditor=()=>{if(!photoEditor)return;photoEditor.hidden=true;document.body.classList.remove('jufra-photo-editor-open');if(photoEditorFile)photoEditorFile.value='';const preview=$('#jufraPhotoEditorPreview');if(preview)preview.innerHTML='';if(photoEditorSave)photoEditorSave.disabled=true;const status=$('#jufraPhotoEditorStatus');if(status)status.textContent='';};
  $('#openJufraPhotoEditor')?.addEventListener('click',openPhotoEditor);$('#openJufraPhotoEditorText')?.addEventListener('click',openPhotoEditor);
  $('#closeJufraPhotoEditor')?.addEventListener('click',closePhotoEditor);$('#cancelJufraPhotoEditor')?.addEventListener('click',closePhotoEditor);
  photoEditor?.addEventListener('click',e=>{if(e.target===photoEditor)closePhotoEditor();});
  photoEditorFile?.addEventListener('change',e=>{const file=e.target.files?.[0],preview=$('#jufraPhotoEditorPreview'),status=$('#jufraPhotoEditorStatus');if(preview)preview.innerHTML='';if(!file){if(photoEditorSave)photoEditorSave.disabled=true;return;}if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024){notify('Choose a JPG, PNG or WebP image smaller than 5 MB.');e.target.value='';if(photoEditorSave)photoEditorSave.disabled=true;return;}const img=document.createElement('img');img.alt='New profile photo preview';img.src=URL.createObjectURL(file);img.onload=()=>URL.revokeObjectURL(img.src);preview?.append(img);if(photoEditorSave)photoEditorSave.disabled=false;if(status)status.textContent='Preview ready. Save to publish this photo across JUFRA.';});
  photoEditorSave?.addEventListener('click',()=>{const file=photoEditorFile?.files?.[0],target=$('#jufraMyPhoto');if(!file||!target)return;const transfer=new DataTransfer();transfer.items.add(file);target.files=transfer.files;target.dispatchEvent(new Event('change',{bubbles:true}));closePhotoEditor();$('#jufraMyProfileForm')?.requestSubmit();});

  $('#jufraMyProfileForm')?.addEventListener('submit',async e=>{e.preventDefault();const btn=$('#saveJufraMyProfile');btn.disabled=true;btn.textContent='Saving…';try{const phone=$('#jufraMyPhone').value.trim()||null;if(phone&&!/^[+0-9() .-]{7,30}$/.test(phone))throw new Error('Enter a valid phone number.');const newEmail=$('#jufraMyEmail').value.trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(newEmail))throw new Error('Enter a valid email address.');let emailChangeRequested=false;if(newEmail!==String(currentPortalUser.email||'').toLowerCase()){const {error:emailError}=await supabaseClient.auth.updateUser({email:newEmail},{emailRedirectTo:location.origin});if(emailError)throw emailError;emailChangeRequested=true;}let avatarPath=null;const existing=await dbRows('profiles','avatar_path',q=>q.eq('id',currentPortalUser.id).limit(1));avatarPath=existing[0]?.avatar_path||null;const file=$('#jufraMyPhoto')?.files?.[0];if(file){if(file.size>5*1024*1024)throw new Error('Choose a profile photo smaller than 5 MB.');if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Use a JPG, PNG or WebP profile photo.');const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';avatarPath=`${currentPortalUser.id}/profile/${crypto.randomUUID()}.${ext}`;const {error}=await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).upload(avatarPath,file,{contentType:file.type,upsert:false});if(error)throw error;}const {error}=await supabaseClient.rpc('jufra_update_my_profile',{p_phone:phone,p_community_address:$('#jufraMyAddress').value.trim()||null,p_contact_visible:$('#jufraContactVisible').checked,p_avatar_path:avatarPath});if(error)throw error;if(file&&existing[0]?.avatar_path&&existing[0].avatar_path!==avatarPath){await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).remove([existing[0].avatar_path]);}window.__jufraAvatarCacheBust=Date.now();try{const headerAvatar=$('#portalTopbarAvatar');if(headerAvatar){if(avatarPath){const freshAvatarUrl=await signedCommunityUrl(avatarPath);headerAvatar.innerHTML=`<img src="${esc(freshAvatarUrl)}${freshAvatarUrl.includes('?')?'&':'?'}v=${Date.now()}" alt="${esc(currentPortalDisplayName||'Member')} profile photo">`;}else headerAvatar.innerHTML=`<span>${esc(initials(currentPortalDisplayName))}</span>`;}}catch(_){}notify(emailChangeRequested?'Profile saved. Confirm the email-change link sent to your new address.':'Your profile has been updated.');await loadPortalPage(role,'My Profile');}catch(err){notify(err.message||'Could not update your profile.');btn.disabled=false;btn.textContent='Try again';}});
  document.querySelectorAll('[data-app-decision]').forEach(b=>b.onclick=()=>confirmApplicationDecision(role,b.dataset.appId,b.dataset.appDecision));
  const openNotification=async card=>{if(!card||card.dataset.opening==='true')return;card.dataset.opening='true';const source=card.dataset.notificationSource,id=card.dataset.openNotification,type=(card.dataset.notificationType||'').toLowerCase(),resourceId=card.dataset.notificationResource||null;const resourceWindow=(source==='community'&&type==='formation_update'&&role==='member'&&resourceId)?window.open('about:blank','_blank'):null;if(card.classList.contains('is-unread')){const result=source==='community'?await supabaseClient.from('jufra_community_notifications').update({read_at:new Date().toISOString()}).eq('id',id):await supabaseClient.from('exec_ops_notifications').update({is_read:true}).eq('id',id);if(result.error){if(resourceWindow&&!resourceWindow.closed)resourceWindow.close();notify(result.error.message);card.dataset.opening='false';return;}await updateJufraNotificationBadge(currentPortalUser);}let destination='Notifications';if(source==='community'){if(type==='private_chat_message'){window.__jufraPrivateConversationId=card.dataset.privateConversation||null;destination='Private Chats';}else if(type==='chat_message'||type==='chat_reply'){window.__jufraActiveChatRoomId=card.dataset.notificationRoom||null;window.__jufraChatView='room';window.__jufraPendingNotificationMessageId=card.dataset.notificationMessage||null;destination='Chat Room';}else if(type==='status_reply'){const replierId=card.dataset.notificationActor||null;if(!replierId){notify('The reply notification is missing the replier details. Please open Status to view the reply.');card.dataset.opening='false';return;}window.__jufraPrivateChatOtherUserId=replierId;window.__jufraPrivateConversationId=null;window.__jufraPrivateSearchQuery='';destination='Private Chats';}else if(type==='status_reaction'){window.__jufraPendingNotificationStatusId=card.dataset.notificationStatus||null;destination='Status';}else if(type==='formation_update'){destination='Learning Materials';}}else{const key=(card.dataset.notificationModule||'').toLowerCase();const routes={announcements:'Notices',announcement:'Notices',notice:'Notices',meeting:'Meeting Records',meetings:'Meeting Records',meeting_reminder:'Meeting Records',responsibility:'Responsibilities',responsibilities:'Responsibilities',task:'Responsibilities',tasks:'Responsibilities',learning:'Learning Materials',formation:'Learning Materials',formation_updates:'Learning Materials',membership:'Member Applications',membership_updates:'Member Applications',application:'Member Applications',applications:'Member Applications',chat:'Chat Room',chat_messages:'Chat Room',status:'Status'};destination=routes[key]||'Notifications';}try{await loadPortalPage(role,destination);if(source==='community'&&type==='formation_update'&&role==='member'&&resourceId){await openMemberResource(resourceId,resourceWindow);}}catch(err){if(resourceWindow&&!resourceWindow.closed)resourceWindow.close();notify(err.message||'Could not open this notification.');}finally{card.dataset.opening='false';}};
  document.querySelectorAll('[data-open-notification]').forEach(card=>{card.onclick=e=>{if(e.target.closest('button')&&!e.target.closest('[data-open-notification-action]'))return;openNotification(card);};card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openNotification(card);}};});
  const notificationCards=[...document.querySelectorAll('[data-open-notification]')];let notificationFilter='all';const applyNotificationFilters=()=>{const query=($('#jufraNotificationSearch')?.value||'').trim().toLowerCase();let visible=0;notificationCards.forEach(card=>{const matchesFilter=notificationFilter==='all'||card.classList.contains('is-unread');const matchesQuery=!query||card.textContent.toLowerCase().includes(query);card.hidden=!(matchesFilter&&matchesQuery);if(!card.hidden)visible++;});let empty=$('#jufraNotificationNoMatches');if(!visible){if(!empty){empty=document.createElement('p');empty.id='jufraNotificationNoMatches';empty.className='jufra-notification-empty';$('#jufraNotificationList')?.append(empty);}empty.textContent=query?'No notifications match your search.':notificationFilter==='unread'?'You are all caught up. There are no unread notifications.':'No notifications to show yet.';}else if(empty)empty.remove();};$('#jufraNotificationSearch')?.addEventListener('input',applyNotificationFilters);document.querySelectorAll('[data-notification-filter]').forEach(button=>button.addEventListener('click',()=>{notificationFilter=button.dataset.notificationFilter;document.querySelectorAll('[data-notification-filter]').forEach(item=>{const active=item===button;item.classList.toggle('is-active',active);item.setAttribute('aria-pressed',String(active));});applyNotificationFilters();}));
  $('#markAllJufraNotifications')?.addEventListener('click',async()=>{const user=currentPortalUser;if(!user)return;const now=new Date().toISOString();const a=await supabaseClient.from('exec_ops_notifications').update({is_read:true}).eq('recipient_id',user.id).eq('is_read',false);const b=await supabaseClient.from('jufra_community_notifications').update({read_at:now}).eq('recipient_id',user.id).is('read_at',null);if(a.error||b.error)notify(a.error?.message||b.error?.message||'Some notifications could not be updated.');else{notify('All notifications marked as read.');await updateJufraNotificationBadge(user);loadPortalPage(role,'Notifications');}});
  document.querySelectorAll('[data-report-review]').forEach(b=>b.onclick=async()=>{b.disabled=true;const {error}=await supabaseClient.rpc('jufra_review_community_report',{p_report_id:b.dataset.reportReview,p_status:b.dataset.reviewStatus});if(error){notify(error.message);b.disabled=false;}else{notify('Report review saved.');loadPortalPage(role,'Community Moderation');}});
  document.querySelectorAll('[data-moderate-hide]').forEach(b=>b.onclick=async()=>{if(role!=='minister'||!confirm('Remove the reported content from the community?'))return;b.disabled=true;const table=b.dataset.targetType==='message'?'jufra_chat_messages':'jufra_member_statuses';const patch=b.dataset.targetType==='message'?{deleted_at:new Date().toISOString(),message:'',attachments:[]}:{deleted_at:new Date().toISOString()};const result=b.dataset.targetType==='message'?await supabaseClient.rpc('jufra_moderate_chat_message',{p_message_id:b.dataset.targetId,p_action:'remove'}):await supabaseClient.rpc('jufra_moderate_status',{p_status_id:b.dataset.targetId,p_action:'remove'});if(result.error){notify(result.error.message);b.disabled=false;return;}await supabaseClient.rpc('jufra_review_community_report',{p_report_id:b.dataset.moderateHide,p_status:'action_taken'});notify('Reported content removed.');loadPortalPage(role,'Community Moderation');});
  document.querySelectorAll('[data-restrict-user]').forEach(b=>b.onclick=async()=>{if(role!=='minister'||!confirm('Temporarily restrict this member from posting in Chat and Status for 24 hours?'))return;b.disabled=true;const {error}=await supabaseClient.rpc('jufra_restrict_community_member',{p_user_id:b.dataset.restrictUser,p_hours:24});if(error){notify(error.message);b.disabled=false;}else{notify('Member community access restricted for 24 hours.');loadPortalPage(role,'Community Moderation');}});
  document.querySelectorAll('[data-save-portal-role]').forEach(b=>b.onclick=async()=>{const profileId=b.dataset.savePortalRole,newRole=$('#role-'+profileId)?.value;if(!newRole)return;if(!confirm('Change the JUFRA portal role for this account? This changes its dashboard and permissions.'))return;b.disabled=true;const {error}=await supabaseClient.rpc('jufra_assign_portal_role',{p_profile_id:profileId,p_role:newRole});if(error){notify(error.message);b.disabled=false;}else{notify('Portal role updated.');loadPortalPage(role,'Leadership Administration');}});
  if(page==='Member Register'){
    $('#toggleArchivedMembers')?.addEventListener('click',()=>{window.__jufraShowArchived=window.__jufraShowArchived!==true;loadPortalPage(role,'Member Register');});
    const apply=()=>{const q=($('#memberSearch')?.value||'').trim().toLowerCase(),stage=$('#memberStage')?.value||'',status=$('#memberStatus')?.value||'',gender=$('#memberGender')?.value||'';const filtered=(window.__jufraMemberRows||[]).filter(x=>(!q||`${x.full_name||''} ${x.membership_number||''} ${x.profile_phone||''} ${x.profile_email||''}`.toLowerCase().includes(q))&&(!stage||x.formation_stage===stage)&&(!status||x.membership_status===status)&&(!gender||x.gender===gender));$('#memberVisibleCount').textContent=filtered.length;$('#memberRegisterResults').innerHTML=memberRegisterTable(filtered);$('#memberRegisterResults').querySelectorAll('[data-member-view]').forEach(b=>b.onclick=()=>showMemberRecord(b.dataset.memberView));};
    ['memberSearch','memberStage','memberStatus','memberGender'].forEach(id=>$('#'+id)?.addEventListener(id==='memberSearch'?'input':'change',apply));document.querySelectorAll('[data-member-view]').forEach(b=>b.onclick=()=>showMemberRecord(b.dataset.memberView));
  }
  if(page==='Leadership Team')document.querySelectorAll('[data-leader-edit]').forEach(b=>b.onclick=()=>editLeader(b.dataset.leaderEdit));
  if(['Formation Lessons','Teaching Schedule','Attendance','Member Progress','Learning Materials','Formation Programmes','Formation Reports','AI Quiz Generator','Quiz Results'].includes(page)){
    document.querySelectorAll('[data-teacher-action]').forEach(b=>b.onclick=()=>openTeacherAction(role,b.dataset.teacherAction));
    document.querySelectorAll('[data-lesson-edit]').forEach(b=>b.onclick=()=>editTeacherLesson(role,b.dataset.lessonEdit));
    document.querySelectorAll('[data-lesson-publish]').forEach(b=>b.onclick=()=>updateLessonStatus(role,b.dataset.lessonPublish,'published'));
    document.querySelectorAll('[data-lesson-archive]').forEach(b=>b.onclick=()=>updateLessonStatus(role,b.dataset.lessonArchive,'archived'));
  }
  document.querySelectorAll('[data-learning-category]').forEach(b=>b.onclick=()=>{window.__jufraLearningCategory=b.dataset.learningCategory;loadPortalPage(role,'Learning Materials');});
  document.querySelectorAll('[data-learning-back]').forEach(b=>b.onclick=()=>{window.__jufraLearningCategory='';loadPortalPage(role,'Learning Materials');});
  $('#learningResourceSearch')?.addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();document.querySelectorAll('.learning-resource-card').forEach(card=>card.hidden=!card.textContent.toLowerCase().includes(q));});
  wireLearningAudioPlayer();
  document.querySelectorAll('[data-learning-audio-play]').forEach(b=>b.onclick=()=>playLearningAudio(Number(b.dataset.learningAudioPlay)));
  document.querySelectorAll('[data-learning-edit]').forEach(b=>b.onclick=()=>openEditLearningResource(role,b.dataset.learningEdit).catch(e=>notify(e.message||'Could not open this material.')));
  document.querySelectorAll('[data-learning-delete]').forEach(b=>b.onclick=()=>deleteLearningResource(role,b.dataset.learningDelete).catch(e=>notify(e.message||'Could not delete this material.')));
  wireJufraChatStatus(role,page);
}
async function confirmApplicationDecision(role,id,decision){if(!['minister','vice'].includes(role)){notify('Your role cannot decide membership applications.');return;}const isApprove=decision==='approve';openModal(`<div class="section-kicker">MEMBERSHIP REVIEW</div><h2>${isApprove?'Approve':'Reject'} application?</h2><p>This action will be processed by the authorised Supabase approval function.</p><div class="field"><label for="applicationReviewNote">${isApprove?'Approval note':'Reason for rejection'}</label><textarea id="applicationReviewNote" rows="3" maxlength="500" ${isApprove?'':'required'} placeholder="Enter a brief note"></textarea></div><button class="btn btn-dark" id="confirmApplicationDecision">Confirm ${isApprove?'approval':'rejection'}</button>`);$('#confirmApplicationDecision').onclick=async()=>{const btn=$('#confirmApplicationDecision');btn.disabled=true;btn.textContent='Processing…';try{const note=$('#applicationReviewNote').value.trim();const {data,error}=isApprove?await supabaseClient.rpc('minister_approve_membership_application',{p_application_id:id}):await supabaseClient.rpc('minister_reject_membership_application',{p_application_id:id,p_reason:note});if(error)throw error;let accountLinked=false,linkNeedsManual=false;if(isApprove&&role==='minister'){const approvedRow=Array.isArray(data)?data[0]:data;const memberId=approvedRow?.member_id;if(memberId){const linked=await supabaseClient.functions.invoke('minister-manage-member-account',{body:{action:'auto_link',application_id:id,member_id:memberId}});if(linked.error)linkNeedsManual=true;else accountLinked=linked.data?.linked===true;}else linkNeedsManual=true;}closeModal();notify(isApprove?(accountLinked?'Application approved and existing member account linked.':linkNeedsManual?'Application approved. Open Member Register to link or create the login account.':'Application approved. No matching login account exists yet; use Member Register to create one.'):'Application rejected.');await loadPortalPage(role,'Member Applications');}catch(e){notify(e.message||'The decision could not be saved.');btn.disabled=false;btn.textContent='Try again';}};}
function wirePanel(role){wireLivePanel(role,'');}

/* JUFRA formation programmes and assessment workflows. All privileged grading,
   answer-key access and quiz mutations are performed by Supabase RPC functions. */
async function jufraRpc(name,args){const {data,error}=await supabaseClient.rpc(name,args);if(error)throw error;return data;}
function asRows(value){if(Array.isArray(value))return value;if(value&&Array.isArray(value.rows))return value.rows;if(value&&Array.isArray(value.data))return value.data;return value?[value]:[];}
function quizQuestionJsonHelp(){return `[
  {"question_text":"Who is the patron saint of the environment?","question_type":"multiple_choice","points":2,"options":[{"option_text":"St. Francis of Assisi","correct":true},{"option_text":"St. Peter","correct":false}]},
  {"question_text":"St. Francis loved creation.","question_type":"true_false","points":1,"options":[{"option_text":"True","correct":true},{"option_text":"False","correct":false}]},
  {"question_text":"Name the Franciscan greeting.","question_type":"short_answer","points":2,"manual_marking":true,"marking_guide":"Accept a suitable Franciscan greeting."}
]`;}
async function renderTeacherModule(role,page,user){
 if(page==='Formation Programmes'){
  if(!teacherGuard(role))return liveError('This workspace is available to the Teacher / Formator and Minister only.');
  const rows=await dbRows('exec_ops_records','id,module_key,title,description,record_data,status,due_date,created_at',q=>q.eq('module_key','formation_programme').order('created_at',{ascending:false}).limit(200));
  return `${teacherHeading('PROGRAMME COORDINATION','Formation programmes','Propose retreats, formation days, service projects and parish JUFRA programmes.','<button class="btn btn-gold" data-teacher-action="new-programme">＋ New programme</button>')}${rows.length?`<div class="application-list">${rows.map(x=>{const d=x.record_data||{};return `<article class="application-card"><div class="application-card-head"><b>${esc(x.title)}</b>${statusPill(x.status)}</div><p>${esc(x.description||'')}</p><p><b>Date:</b> ${esc(d.programme_date||x.due_date||'Not set')} · <b>Venue:</b> ${esc(d.venue||'To be confirmed')}</p><p><b>Approval:</b> ${esc(d.approval_status||'Pending leadership review')}</p>${d.objectives?`<p>${esc(d.objectives)}</p>`:''}</article>`}).join('')}</div>`:'<p class="muted">No formation programmes have been submitted yet.</p>'}<div class="notice">Programme proposals are recorded for leadership review. Creating a proposal does not publish or approve it.</div>`;
 }
 if(page==='Quiz Management'){
  if(!['minister','vice','teacher'].includes(role))return liveError('You are not authorised to manage JUFRA quizzes.');
  if(!teacherGuard(role))return liveError('You are not authorised to manage formation quizzes.');
  const quizzes=await dbRows('formation_quizzes','id,title,description,formation_stage,status,time_limit_minutes,max_attempts,pass_mark,created_at,updated_at',q=>q.order('created_at',{ascending:false}).limit(200));
  const stat=(n,label)=>`<article class=\"stat stat-pro\"><span class=\"stat-icon\">◈</span><b>${esc(n)}</b><span>${esc(label)}</span></article>`;
  const published=quizzes.filter(x=>x.status==='published').length;
  const drafts=quizzes.filter(x=>x.status==='draft').length;
  return `${teacherHeading('LEADERS BOARD · FORMATION ASSESSMENT','Quiz Management','Create, review and control formation quizzes from the Leaders Board.','<button class=\"btn btn-gold\" data-teacher-action=\"new-quiz\">＋ Create quiz</button>')}<div class=\"stat-grid stat-grid-pro\">${stat(quizzes.length,'Total quizzes')}${stat(published,'Published')}${stat(drafts,'Drafts')}</div>${quizzes.length?`<div class=\"application-list\">${quizzes.map(x=>`<article class=\"application-card\"><div class=\"application-card-head\"><b>${esc(x.title)}</b>${statusPill(x.status)}</div><p>${esc(x.description||'No description added.')}</p><p><b>Formation stage:</b> ${esc(x.formation_stage||'All stages')} · <b>Time limit:</b> ${x.time_limit_minutes?esc(x.time_limit_minutes+' minutes'):'Untimed'} · <b>Attempts:</b> ${esc(x.max_attempts||1)} · <b>Pass mark:</b> ${esc(x.pass_mark??'—')}%</p><small>Created ${esc(dateText(x.created_at))}</small><div class=\"application-actions\"><button class=\"btn btn-outline btn-small\" type=\"button\" data-quiz-edit=\"${esc(x.id)}\">Edit quiz</button><button class=\"btn btn-outline btn-small\" type=\"button\" data-quiz-results=\"${esc(x.id)}\">View results</button>${x.status==='published'?`<button class=\"btn btn-outline btn-small\" type=\"button\" data-quiz-toggle=\"${esc(x.id)}\" data-next-status=\"draft\">Unpublish</button>`:`<button class=\"btn btn-dark btn-small\" type=\"button\" data-quiz-toggle=\"${esc(x.id)}\" data-next-status=\"published\">Publish</button>`}</div></article>`).join('')}</div>`:'<div class=\"empty-applications\"><b>No quizzes have been created yet</b><p>Create the first formation quiz using the visual question builder.</p></div>'}<div class=\"notice\">Publishing makes a quiz available to eligible members according to its availability settings. Answer keys remain protected by the secure quiz functions.</div>`;
 }
 if(page==='AI Quiz Generator'){
  if(!teacherGuard(role))return liveError('Only the Teacher / Formator and Minister can create quizzes.');
  const [quizzes,lessons]=await Promise.all([dbRows('formation_quizzes','id,title,description,formation_stage,status,time_limit_minutes,max_attempts,created_at',q=>q.order('created_at',{ascending:false}).limit(100)),dbRows('formation_lessons','id,title',q=>q.order('created_at',{ascending:false}).limit(200))]);
  return `${teacherHeading('FORMATION ASSESSMENT','Quiz creation and publishing','Create assessments, set attempts and time limits, and publish them to eligible members.','<button class="btn btn-gold" data-teacher-action="new-quiz">＋ Create quiz</button>')}${quizzes.length?`<div class="application-list">${quizzes.map(x=>`<article class="application-card"><div class="application-card-head"><b>${esc(x.title)}</b>${statusPill(x.status)}</div><p>${esc(x.description||'')}</p><p><b>Stage:</b> ${esc(x.formation_stage||'All stages')} · <b>Time:</b> ${x.time_limit_minutes?esc(x.time_limit_minutes+' minutes'):'Untimed'} · <b>Attempts:</b> ${esc(x.max_attempts||1)}</p><small>Created ${esc(dateText(x.created_at))}</small></article>`).join('')}</div>`:'<p class="muted">No quizzes have been created yet.</p>'}<div class="notice">Quiz answer keys are kept server-side. Members receive question content only through the secure quiz RPC.</div>`;
 }
 if(page==='Quiz Results'){
  if(!teacherGuard(role))return liveError('Only the Teacher / Formator and Minister can review quiz results.');
  const quizzes=await dbRows('formation_quizzes','id,title,status',q=>q.order('created_at',{ascending:false}).limit(200));
  return `${teacherHeading('LEADERS BOARD · ASSESSMENT REVIEW','Quiz marking & results','Track submissions, marking progress and awarded results. Review each member submission from this dashboard.')}<div class="field"><label for="teacherQuizSelect">Choose a quiz</label><select id="teacherQuizSelect"><option value="">Select a quiz…</option>${quizzes.map(x=>`<option value="${esc(x.id)}">${esc(x.title)} · ${esc(x.status)}</option>`).join('')}</select></div><div id="teacherQuizResultList"><p class="muted">Select a quiz to load its submissions and marking progress.</p></div>`;
 }
 return renderTeacherModuleBase(role,page,user);
}
async function renderQuizLeaderboards(role,isLeader){
 if(isLeader&&!teacherGuard(role))return liveError('Only the Minister, Vice Chairperson and Teacher / Formator can view all quiz leaderboards.');
 if(!isLeader&&role!=='member')return liveError('This leaderboard is available to active members only.');
 try{
  let quizzes=await dbRows('formation_quizzes','id,title,quiz_mode,status',q=>q.order('created_at',{ascending:false}).limit(300));
  quizzes=quizzes.filter(q=>isLeader||((q.quiz_mode||'').toLowerCase()==='competition'&&q.status==='published'));
  if(!quizzes.length)return `${teacherHeading('FORMATION ASSESSMENT','Competition leaderboard','Rankings appear after leaders award quiz results.') }<div class="notice">${isLeader?'No quizzes are available yet.':'There are no published Competition quizzes available.'}</div>`;
  return `${teacherHeading('FORMATION ASSESSMENT',isLeader?'Quiz leaderboards':'Competition leaderboard',isLeader?'View rankings across Practice, Examination and Competition quizzes.':'Members can view rankings for Competition quizzes only.') }<div class="field"><label for="jufraLeaderboardQuiz">Choose a quiz</label><select id="jufraLeaderboardQuiz"><option value="">Select a quiz…</option>${quizzes.map(q=>`<option value="${esc(q.id)}">${esc(q.title)} · ${esc((q.quiz_mode||'').replaceAll('_',' '))}</option>`).join('')}</select></div><div id="jufraLeaderboardResults"><p class="muted">Select a quiz to view its leaderboard.</p></div>`;
 }catch(e){return liveError(e.message||'Could not load quiz leaderboards.');}
}
async function loadJufraQuizLeaderboard(quizId){
 const target=$('#jufraLeaderboardResults');if(!target)return;target.innerHTML='<p class="muted">Loading awarded results…</p>';
 try{
  const rows=asRows(await jufraRpc('jufra_get_quiz_leaderboard',{p_quiz_id:quizId}));
  if(!rows.length){target.innerHTML='<div class="empty-applications"><b>No awarded results yet</b><p>Rankings will appear after quiz submissions have been marked and awarded.</p></div>';return;}
  const quiz=rows[0];
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  target.innerHTML=`<div class="application-card"><div class="application-card-head"><div><b>${esc(quiz.quiz_title||'Quiz leaderboard')}</b><small>${esc((quiz.quiz_mode||'').replaceAll('_',' '))} · ${rows.length} ranked member(s)</small></div>${statusPill('Official results')}</div><div class="application-actions"><button type="button" class="btn btn-outline btn-small" id="exportJufraLeaderboard">↓ Export CSV</button><button type="button" class="btn btn-dark btn-small" id="printJufraLeaderboard">Print / Save PDF</button></div></div>${htmlTable(['Rank','Member','Membership number','Formation stage','Attempt','Score','Percentage','Result','Awarded'],rows.map(r=>[r.rank_position===1?'🥇 1':r.rank_position===2?'🥈 2':r.rank_position===3?'🥉 3':esc(r.rank_position),`<b>${esc(r.member_name)}</b>`,esc(r.membership_number||'—'),esc(r.formation_stage||'—'),esc(r.attempt_number),`${esc(r.score)} / ${esc(r.total_points)}`,`<b>${esc(Number(r.percentage).toFixed(2))}%</b>`,statusPill(r.passed?'Passed':'Not passed'),esc(dateText(r.awarded_at))]))}`;
  $('#exportJufraLeaderboard')?.addEventListener('click',()=>{const lines=[['Rank','Member','Membership number','Formation stage','Attempt','Score','Total points','Percentage','Passed','Award version','Awarded at'].map(quote).join(',')];rows.forEach(r=>lines.push([r.rank_position,r.member_name,r.membership_number,r.formation_stage,r.attempt_number,r.score,r.total_points,r.percentage,r.passed,r.award_version,r.awarded_at].map(quote).join(',')));const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='JUFRA-Quiz-Leaderboard.csv';a.click();URL.revokeObjectURL(url);});
  $('#printJufraLeaderboard')?.addEventListener('click',()=>{const w=window.open('','_blank');if(!w){notify('Allow pop-ups to print or save this report as PDF.');return;}const table=target.querySelector('.table-wrap')?.outerHTML||'';w.document.write(`<!doctype html><html><head><title>JUFRA Quiz Leaderboard</title><style>body{font:14px Arial,sans-serif;padding:24px;color:#172033}h1{font-size:22px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:8px;text-align:left}th{background:#eee}small{color:#555}@media print{body{padding:0}}</style></head><body><h1>${esc(quiz.quiz_title||'Quiz leaderboard')}</h1><p>${esc((quiz.quiz_mode||'').replaceAll('_',' '))} · Official awarded results</p>${table}</body></html>`);w.document.close();w.focus();w.print();});
 }catch(e){target.innerHTML=liveError(e.message||'Could not load this leaderboard.');}
}

async function getLinkedActiveMember(role,user){
 if(role!=='member')throw new Error('This section is available to member accounts only.');
 const rows=await dbRows('members','id,profile_id,membership_number,full_name,formation_stage,membership_status,joined_on',q=>q.eq('profile_id',user.id).limit(1));
 if(!rows.length||rows[0].membership_status!=='Active')throw new Error('Your active member record is not linked to this account yet. Please contact the JUFRA Secretary.');
 return rows[0];
}
async function renderMemberAttendance(role,user){
 const m=await getLinkedActiveMember(role,user);
 const rows=await dbRows('formation_attendance','id,session_id,attendance_status,remarks,recorded_at',q=>q.eq('member_id',m.id).order('recorded_at',{ascending:false}).limit(500));
 const ids=[...new Set(rows.map(x=>x.session_id).filter(Boolean))];
 let sessions=[];
 if(ids.length)sessions=await dbRows('formation_sessions','id,title,session_date,venue,status',q=>q.in('id',ids));
 const byId=Object.fromEntries(sessions.map(x=>[x.id,x]));
 const getMonth=x=>{const raw=byId[x.session_id]?.session_date||x.recorded_at;const d=raw?new Date(raw):null;return d&&!Number.isNaN(d.getTime())?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`:'unknown';};
 const counts={present:0,absent:0,excused:0,late:0};
 rows.forEach(x=>{const k=String(x.attendance_status||'').toLowerCase();if(Object.prototype.hasOwnProperty.call(counts,k))counts[k]++;});
 const total=rows.length,attended=counts.present+counts.late,rate=total?Math.round(attended/total*100):0;
 const monthLabels=[...new Set(rows.map(getMonth).filter(x=>x!=='unknown'))].sort().reverse();
 const monthName=key=>{const [y,mn]=key.split('-').map(Number);return new Date(y,mn-1,1).toLocaleDateString(undefined,{month:'long',year:'numeric'});};
 const sessionOptions=sessions.slice().sort((a,b)=>String(b.session_date||'').localeCompare(String(a.session_date||''))).map(x=>`<option value="${esc(x.id)}">${esc(x.title||'Formation session')} · ${esc(x.session_date||'Date not set')}</option>`).join('');
 const monthOptions=monthLabels.map(x=>`<option value="${esc(x)}">${esc(monthName(x))}</option>`).join('');
 const monthGroups={};rows.forEach(x=>{const k=getMonth(x);if(k==='unknown')return;monthGroups[k]??={total:0,attended:0};monthGroups[k].total++;if(['present','late'].includes(String(x.attendance_status||'').toLowerCase()))monthGroups[k].attended++;});
 const monthly=Object.entries(monthGroups).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,6);
 const bar=(n,t)=>{const pct=t?Math.round(n/t*100):0;return `<div class="member-attendance-bar"><span style="width:${pct}%"></span></div>`;};
 const monthlyHtml=monthly.length?`<section class="application-card member-attendance-monthly"><div class="dash-card-head"><div><span class="mini-label">CONSISTENCY OVER TIME</span><h3>Monthly attendance</h3><p class="muted">Present and late attendance as a share of recorded sessions.</p></div></div>${monthly.map(([key,v])=>{const pct=v.total?Math.round(v.attended/v.total*100):0;return `<div class="member-attendance-month-row"><div><b>${esc(monthName(key))}</b><strong>${pct}%</strong></div>${bar(v.attended,v.total)}<small>${v.attended} attended · ${v.total} recorded</small></div>`;}).join('')}</section>`:'<section class="application-card"><h3>Monthly attendance</h3><p class="muted">Monthly performance will appear here when attendance is recorded.</p></section>';
 const historyRows=rows.map(x=>{const a=byId[x.session_id]||{},month=getMonth(x);return `<tr data-member-attendance-row data-attendance-month="${esc(month)}" data-attendance-session="${esc(x.session_id||'')}"><td><b>${esc(a.title||'Formation session')}</b><small class="muted">${esc(a.venue||'Venue not recorded')}</small></td><td>${esc(a.session_date||dateText(x.recorded_at))}</td><td>${statusPill(x.attendance_status)}</td><td>${esc(x.remarks||'—')}</td></tr>`;}).join('');
 return `${teacherHeading('YOUR JUFRA RECORD','My attendance','A private record of your participation in JUFRA formation sessions.')}
 <div class="stat-grid stat-grid-pro member-attendance-stats">
  <article class="stat stat-pro"><b>${total}</b><span>Recorded sessions</span><small>All recorded meetings</small></article>
  <article class="stat stat-pro"><b>${counts.present}</b><span>Present</span><small>Attended as scheduled</small></article>
  <article class="stat stat-pro"><b>${counts.absent}</b><span>Absent</span><small>Marked absent</small></article>
  <article class="stat stat-pro"><b>${counts.excused}</b><span>Excused</span><small>Approved absence</small></article>
  <article class="stat stat-pro"><b>${counts.late}</b><span>Late</span><small>Arrived late</small></article>
  <article class="stat stat-pro member-attendance-rate"><b>${rate}%</b><span>Attendance rate</span><small>Present + late / recorded sessions</small></article>
 </div>
 <div class="member-attendance-layout">${monthlyHtml}<section class="application-card member-attendance-history"><div class="dash-card-head"><div><span class="mini-label">YOUR RECORD</span><h3>Attendance history</h3><p class="muted">Filter your personal attendance by month or formation session.</p></div><span class="soft-badge">${total} records</span></div>
 <div class="member-attendance-filters"><label>Month<select id="memberAttendanceMonth"><option value="">All months</option>${monthOptions}</select></label><label>Meeting / session<select id="memberAttendanceSession"><option value="">All sessions</option>${sessionOptions}</select></label></div>
 ${total?`<div class="table-wrap member-attendance-table-wrap"><table><thead><tr><th>Formation session</th><th>Date</th><th>Attendance</th><th>Remarks</th></tr></thead><tbody id="memberAttendanceHistoryRows">${historyRows}</tbody></table></div><p class="muted member-attendance-filter-count" id="memberAttendanceFilterCount">Showing ${total} of ${total} records</p>`:'<div class="empty-applications"><b>No attendance recorded yet</b><p>Your attendance history will appear here after a leader records your participation.</p></div>'}
 </section></div>`;
}
async function renderMemberFormation(role,user){
 const m=await getLinkedActiveMember(role,user);
 const [progress,lessons,sessions]=await Promise.all([
  dbRows('member_formation_progress','id,formation_stage,topic,progress_status,teacher_notes,assessment,last_reviewed',q=>q.eq('member_id',m.id).order('updated_at',{ascending:false}).limit(200)),
  dbRows('formation_lessons','id,title,description,topic,formation_stage,status,created_at',q=>q.eq('status','published').order('created_at',{ascending:false}).limit(200)),
  dbRows('formation_sessions','id,title,session_date,start_time,end_time,venue,notes,status',q=>q.order('session_date',{ascending:true}).limit(100))
 ]);
 const eligible=lessons.filter(x=>!x.formation_stage||x.formation_stage===m.formation_stage);
 const visibleSessions=sessions.filter(x=>!x.status||['scheduled','published','open','completed'].includes(String(x.status).toLowerCase()));
 const completed=progress.filter(x=>x.progress_status==='completed').length;
 const sessionHtml=visibleSessions.length?`<div class="application-list">${visibleSessions.map(x=>`<article class="application-card"><div class="application-card-head"><b>${esc(x.title||'Formation session')}</b>${statusPill(x.status||'Scheduled')}</div><p><b>Date:</b> ${esc(x.session_date||'Date to be confirmed')} · <b>Time:</b> ${esc(x.start_time||'—')}${x.end_time?' – '+esc(x.end_time):''}</p><p><b>Venue:</b> ${esc(x.venue||'To be announced')}</p>${x.notes?`<p>${esc(x.notes)}</p>`:''}</article>`).join('')}</div>`:'<p class="muted">There are no formation sessions available at the moment. Check back for the next scheduled session.</p>';
 return `<div class="application-card"><span class="mini-label">YOUR FORMATION STAGE</span><h3>${esc(m.formation_stage||'Not assigned')}</h3><p class="muted">Membership number: ${esc(m.membership_number||'—')}</p></div><section class="dash-card"><div class="dash-card-head"><div><span class="mini-label">JUFRA FORMATION</span><h3>Formation Calendar</h3><p class="muted">Scheduled formation sessions, dates and venues.</p></div><span class="soft-badge">${visibleSessions.length} sessions</span></div>${sessionHtml}</section><div class="stat-grid stat-grid-pro"><article class="stat stat-pro"><b>${progress.length}</b><span>Topics tracked</span></article><article class="stat stat-pro"><b>${completed}</b><span>Completed topics</span></article><article class="stat stat-pro"><b>${eligible.length}</b><span>Published lessons</span></article></div><h3>My progress</h3>${progress.length?`<div class="application-list">${progress.map(x=>`<article class="application-card"><div class="application-card-head"><b>${esc(x.topic)}</b>${statusPill(x.progress_status)}</div><p><b>Stage:</b> ${esc(x.formation_stage||'—')} · <b>Last reviewed:</b> ${esc(dateText(x.last_reviewed))}</p>${x.teacher_notes?`<p>${esc(x.teacher_notes)}</p>`:''}${x.assessment?`<p><b>Assessment:</b> ${esc(x.assessment)}</p>`:''}</article>`).join('')}</div>`:'<p class="muted">Your teacher has not recorded formation progress yet.</p>'}<h3>Published formation lessons</h3>${eligible.length?`<div class="application-list">${eligible.map(x=>`<article class="application-card"><b>${esc(x.title)}</b><p>${esc(x.description||x.topic||'Formation lesson')}</p><button class="btn btn-outline btn-small" data-member-lesson="${esc(x.id)}">Open lesson</button></article>`).join('')}</div>`:'<p class="muted">There are no published lessons for your stage yet.</p>'}`;
}
async function openMemberLesson(id){
 const m=await getLinkedActiveMember('member',currentPortalUser);
 const rows=await dbRows('formation_lessons','id,title,description,topic,formation_stage,lesson_content,status',q=>q.eq('id',id).eq('status','published').limit(1));
 const x=rows[0];if(!x|| (x.formation_stage&&x.formation_stage!==m.formation_stage)){notify('This lesson is not available for your formation stage.');return;}
 openModal(`<div class="section-kicker">FORMATION LESSON</div><h2>${esc(x.title)}</h2><p class="muted">${esc(x.topic||x.formation_stage||'JUFRA Formation')}</p><div class="lesson-reading">${esc(x.lesson_content||x.description||'No lesson content has been added yet.').replace(/\n/g,'<br>')}</div><button class="btn btn-dark" id="memberLessonClose">Close lesson</button>`);$('#memberLessonClose').onclick=closeModal;
}
const LEARNING_CATEGORIES=[
 {id:'documents',title:'Documents',desc:'PDF books, formation notes, presentations and reading materials.',icon:'▤',types:['document','pdf','other']},
 {id:'music',title:'Music & Audio',desc:'Franciscan songs, hymns, prayers, reflections and audio lessons.',icon:'♫',types:['audio','music']},
 {id:'videos',title:'Videos',desc:'Formation teachings, documentaries and video reflections.',icon:'▶',types:['video']},
 {id:'images',title:'Images & Gallery',desc:'Franciscan photographs, posters and learning illustrations.',icon:'▧',types:['image']},
 {id:'links',title:'External Links',desc:'Trusted online learning and formation resources.',icon:'↗',types:['link']}
];
async function renderLearningLibrary(role,user){
 const isMember=role==='member';let member=null;
 if(isMember)member=await getLinkedActiveMember(role,user);
 const rows=await dbRows('formation_resources','id,title,description,resource_type,storage_bucket,storage_path,external_url,formation_stage,published,created_at',q=>{let query=q.order('created_at',{ascending:false}).limit(300);if(isMember)query=query.eq('published',true);return query;});
 const eligible=rows.filter(x=>!isMember||!x.formation_stage||x.formation_stage===member.formation_stage);
 const catId=window.__jufraLearningCategory||'';
 const heading=isMember?`<div class="learning-centre-welcome"><div class="section-kicker">JUFRA FORMATION & SPIRITUAL GROWTH</div><h3>Franciscan Learning Centre</h3><p>Explore formation resources, listen to Franciscan music and watch learning videos.</p></div>`:teacherHeading('FRANCISCAN LEARNING CENTRE','Learning library','Organise resources into dedicated member pages. Upload documents, audio, videos and images.','<button class="btn btn-gold" data-teacher-action="new-resource">＋ Add material</button>');
 if(!catId||!LEARNING_CATEGORIES.some(c=>c.id===catId)){
  const cards=LEARNING_CATEGORIES.map(c=>{const count=eligible.filter(x=>c.types.includes(String(x.resource_type||'').toLowerCase())||(c.id==='links'&&!!x.external_url)).length;return `<button class="learning-category-card" type="button" data-learning-category="${c.id}"><span class="learning-category-icon">${c.icon}</span><span class="learning-category-copy"><b>${c.title}</b><small>${c.desc}</small><em>${count} ${count===1?'resource':'resources'}</em></span><span class="learning-category-arrow">→</span></button>`;}).join('');
  return `${heading}<div class="learning-category-grid">${cards}</div><p class="learning-library-note">Published resources are shown according to your formation stage.</p>`;
 }
 const cat=LEARNING_CATEGORIES.find(c=>c.id===catId);
 const list=eligible.filter(x=>cat.types.includes(String(x.resource_type||'').toLowerCase())||(cat.id==='links'&&!!x.external_url));
 window.__jufraLearningAudioQueue=[];
 const prepared=await mapConcurrent(list,10,async x=>{let url=x.external_url||'';if(x.storage_path){try{const {data,error}=await supabaseClient.storage.from(x.storage_bucket||'franciscan-learning').createSignedUrl(x.storage_path,3600,{download:false});if(!error)url=data?.signedUrl||'';}catch(e){}}return {resource:x,url};});
 const cards=prepared.map(({resource:x,url})=>{
  const type=String(x.resource_type||'').toLowerCase();let media='';
  if(url&&['audio','music'].includes(type)){const trackIndex=window.__jufraLearningAudioQueue.length;window.__jufraLearningAudioQueue.push({id:x.id,title:x.title,url,description:x.description||''});media=`<button class="btn btn-dark btn-small learning-track-play" type="button" data-learning-audio-play="${trackIndex}">▶ Play track</button>`;}
  else if(url&&type==='video')media=`<video class="learning-inline-video" controls playsinline preload="metadata" src="${esc(url)}">Your browser does not support video playback.</video>`;
  else if(url&&type==='image')media=`<a href="${esc(url)}" target="_blank" rel="noopener"><img class="learning-inline-image" src="${esc(url)}" alt="${esc(x.title)}" loading="lazy" decoding="async"></a>`;
  else if(url)media=`<a class="btn btn-outline btn-small" href="${esc(url)}" target="_blank" rel="noopener">${type==='pdf'?'Read document':'Open resource'} ↗</a>`;
  const canManage=['minister','teacher'].includes(role);
  const management=canManage?`<div class="learning-resource-management"><button class="btn btn-outline btn-small" type="button" data-learning-edit="${esc(x.id)}">Edit</button><button class="btn btn-outline btn-small learning-delete-btn" type="button" data-learning-delete="${esc(x.id)}">Delete</button></div>`:'';
  return `<article class="learning-resource-card"><div class="learning-resource-top"><div><b>${esc(x.title)}</b><small>${esc(x.formation_stage||'All stages')} · ${esc(dateText(x.created_at))}</small></div><div class="learning-resource-admin">${!isMember?statusPill(x.published?'Published':'Draft'):''}${management}</div></div>${x.description?`<p>${esc(x.description)}</p>`:''}${media||'<small class="muted">Resource link unavailable.</small>'}</article>`;
 });
 const audioPlayer=catId==='music'?`<section class="jufra-audio-player" aria-label="Music player"><div class="jufra-audio-player-info"><span class="section-kicker">NOW PLAYING</span><b id="jufraAudioTrackTitle">Choose a song to begin</b><small id="jufraAudioTrackPosition">${window.__jufraLearningAudioQueue.length} tracks in this playlist</small></div><audio id="jufraLearningAudio" preload="metadata"></audio><div class="jufra-audio-player-controls"><button type="button" class="audio-control" id="jufraAudioPrevious" aria-label="Previous track" title="Previous track">⏮</button><button type="button" class="audio-control audio-control-main" id="jufraAudioPlayPause" aria-label="Play" title="Play">▶</button><button type="button" class="audio-control" id="jufraAudioNext" aria-label="Next track" title="Next track">⏭</button></div><div class="jufra-audio-progress"><span id="jufraAudioCurrentTime">0:00</span><input id="jufraAudioSeek" type="range" min="0" max="100" value="0" aria-label="Seek audio"><span id="jufraAudioDuration">0:00</span></div></section>`:'';
 return `${heading}<div class="learning-category-toolbar"><button class="btn btn-outline btn-small" type="button" data-learning-back>← All categories</button><div><div class="section-kicker">LEARNING CATEGORY</div><h3>${cat.title}</h3><p class="muted">${cat.desc}</p></div>${!isMember?'<button class="btn btn-gold btn-small" data-teacher-action="new-resource">＋ Add here</button>':''}</div>${audioPlayer}<div class="learning-library-filters"><input id="learningResourceSearch" type="search" placeholder="Search ${cat.title.toLowerCase()}…" aria-label="Search resources"></div><div class="learning-resource-list">${cards.length?cards.join(''):'<div class="notice">No resources have been published in this category yet.</div>'}</div>`;
}
function formatLearningTime(value){if(!Number.isFinite(value))return '0:00';const m=Math.floor(value/60),s=Math.floor(value%60);return `${m}:${String(s).padStart(2,'0')}`;}
function wireLearningAudioPlayer(){
 const audio=document.getElementById('jufraLearningAudio');if(!audio)return;
 const queue=window.__jufraLearningAudioQueue||[];let index=Number.isInteger(window.__jufraLearningAudioIndex)?window.__jufraLearningAudioIndex:-1;
 const title=document.getElementById('jufraAudioTrackTitle'),position=document.getElementById('jufraAudioTrackPosition'),play=document.getElementById('jufraAudioPlayPause'),seek=document.getElementById('jufraAudioSeek');
 const setTrack=async(next,autoplay=true)=>{if(!queue.length)return notify('No audio tracks are available in this playlist.');index=(next+queue.length)%queue.length;window.__jufraLearningAudioIndex=index;const track=queue[index];audio.src=track.url;audio.load();title.textContent=track.title;position.textContent=`Track ${index+1} of ${queue.length}`;if(play){play.textContent='Ⅱ';play.setAttribute('aria-label','Pause');}if(autoplay){try{await audio.play();}catch(e){if(play){play.textContent='▶';play.setAttribute('aria-label','Play');}notify('Tap Play to start audio playback.');}}};
 document.getElementById('jufraAudioPrevious')?.addEventListener('click',()=>{if(audio.currentTime>3){audio.currentTime=0;audio.play().catch(()=>{});}else setTrack(index<=0?queue.length-1:index-1);});
 document.getElementById('jufraAudioNext')?.addEventListener('click',()=>setTrack(index<0?0:index+1));
 play?.addEventListener('click',async()=>{if(index<0){await setTrack(0);return;}if(audio.paused){try{await audio.play();}catch(e){notify('Audio could not be played.');}}else audio.pause();});
 audio.addEventListener('play',()=>{if(play){play.textContent='Ⅱ';play.setAttribute('aria-label','Pause');}});audio.addEventListener('pause',()=>{if(play){play.textContent='▶';play.setAttribute('aria-label','Play');}});
 audio.addEventListener('ended',()=>{if(index<queue.length-1)setTrack(index+1);else{audio.currentTime=0;if(play)play.textContent='▶';}});
 audio.addEventListener('timeupdate',()=>{if(seek&&audio.duration){seek.value=String(audio.currentTime/audio.duration*100);document.getElementById('jufraAudioCurrentTime').textContent=formatLearningTime(audio.currentTime);}});
 audio.addEventListener('loadedmetadata',()=>{document.getElementById('jufraAudioDuration').textContent=formatLearningTime(audio.duration);});
 seek?.addEventListener('input',()=>{if(audio.duration)audio.currentTime=Number(seek.value)/100*audio.duration;});
 window.__jufraLearningSetTrack=setTrack;
}
function playLearningAudio(index){const track=(window.__jufraLearningAudioQueue||[])[index];if(!track)return notify('This audio track is unavailable.');const audio=document.getElementById('jufraLearningAudio');if(!audio)return;const setTrack=window.__jufraLearningSetTrack;if(setTrack)setTrack(index,true);}
async function openMemberResource(id,targetWindow=null){
 const m=await getLinkedActiveMember('member',currentPortalUser);
 const rows=await dbRows('formation_resources','id,title,description,resource_type,storage_bucket,storage_path,external_url,formation_stage,published',q=>q.eq('id',id).eq('published',true).limit(1));const x=rows[0];
 if(!x|| (x.formation_stage&&x.formation_stage!==m.formation_stage)){notify('This resource is not available.');return;}
 let url=x.external_url;if(x.storage_path){const {data,error}=await supabaseClient.storage.from(x.storage_bucket||'franciscan-learning').createSignedUrl(x.storage_path,3600,{download:false});if(error)throw error;url=data.signedUrl;}
 if(!url)throw new Error('No file or link is attached to this resource.');const type=String(x.resource_type||'').toLowerCase();
 if(targetWindow&&!targetWindow.closed){targetWindow.close();}
 if(['audio','music'].includes(type))openModal(`<div class="section-kicker">FRANCISCAN MUSIC & AUDIO</div><h2>${esc(x.title)}</h2><p class="muted">${esc(x.description||'')}</p><audio class="learning-player-modal" controls autoplay preload="metadata" src="${esc(url)}">Your browser does not support audio playback.</audio><button class="btn btn-dark" id="learningPlayerClose">Close player</button>`);
 else if(type==='video')openModal(`<div class="section-kicker">FRANCISCAN VIDEO</div><h2>${esc(x.title)}</h2><video class="learning-video-modal" controls autoplay playsinline src="${esc(url)}"></video><button class="btn btn-dark" id="learningPlayerClose">Close player</button>`);
 else if(type==='pdf'||type==='document')openModal(`<div class="section-kicker">LEARNING DOCUMENT</div><h2>${esc(x.title)}</h2><iframe class="learning-document-frame" src="${esc(url)}" title="${esc(x.title)}"></iframe><a class="btn btn-outline btn-small" href="${esc(url)}" target="_blank" rel="noopener">Open in new tab</a><button class="btn btn-dark" id="learningPlayerClose">Close</button>`);
 else window.open(url,'_blank','noopener');
 $('#learningPlayerClose')?.addEventListener('click',closeModal);
}
async function renderMemberResults(role,user){
 await getLinkedActiveMember(role,user);
 try{
  const attempts=asRows(await jufraRpc('jufra_get_member_quiz_results',{}));
  if(!attempts.length)return `${teacherHeading('MEMBER FORMATION','My Results','Track your awarded assessment results and learning progress.')}<section class="member-performance-panel"><div class="section-kicker">YOUR FORMATION PROGRESS</div><h2>My Performance</h2><p class="muted">Your performance summary will appear after your first final result is awarded.</p></section><div class="notice">You do not have any released quiz results yet. Results appear here after the formation team awards them.</div>`;
  const latestByQuiz=new Map();
  for(const a of attempts){const key=a.quiz_id;if(key&&!latestByQuiz.has(key))latestByQuiz.set(key,a);}
  const finalRows=attempts.filter(a=>a.passed!==null&&a.passed!==undefined&&a.percentage!==null&&a.percentage!==undefined);
  const average=finalRows.length?finalRows.reduce((n,a)=>n+Number(a.percentage||0),0)/finalRows.length:null;
  const passed=finalRows.filter(a=>a.passed===true).length,failed=finalRows.filter(a=>a.passed===false).length;
  const total=finalRows.length,passRate=total?passed/total*100:0,failRate=total?failed/total*100:0;
  const bar=(value,kind='score')=>{const n=Math.max(0,Math.min(100,Number(value)||0));return `<div class="member-performance-track ${kind}"><span style="width:${n.toFixed(1)}%"></span></div>`;};
  const summary=`<section class="member-performance-panel"><div class="section-kicker">YOUR FORMATION PROGRESS</div><h2>My Performance</h2><div class="member-performance-stats"><article><strong>${average===null?'—':average.toFixed(1)+'%'}</strong><span>Average score</span></article><article><strong>${total}</strong><span>Results awarded</span></article><article><strong>${passed}</strong><span>Quizzes passed</span></article><article><strong>${failed}</strong><span>Quizzes not passed</span></article></div><div class="member-performance-breakdown"><div><div><b>Passed</b><strong>${passed} of ${total}</strong></div>${bar(passRate,'passed')}</div><div><div><b>Not passed</b><strong>${failed} of ${total}</strong></div>${bar(failRate,'failed')}</div></div></section>`;
  const cards=attempts.map(a=>{
   const isLatest=latestByQuiz.get(a.quiz_id)?.attempt_id===a.attempt_id;
   const pct=a.percentage==null?null:Math.max(0,Math.min(100,Number(a.percentage)||0));
   const review=Array.isArray(a.answers)?a.answers:[];
   const reviewMarkup=a.answer_review_allowed&&review.length?`<section class="quiz-review-list"><h4>Answer review</h4>${review.map((q,i)=>{
    const selected=[q.selected_option,...(Array.isArray(q.selected_options)?q.selected_options.map(x=>x.option_text):[])].filter(Boolean).join(', ')||q.text_answer||'No answer recorded';
    const correct=(Array.isArray(q.correct_options)?q.correct_options.map(x=>x.option_text):[]).join(', ')||((Array.isArray(q.accepted_text_answers)?q.accepted_text_answers:[]).join(', '))||'See explanation';
    const matches=(Array.isArray(q.matching_answers)?q.matching_answers:[]).map(x=>`${x.left_item||''} → ${x.correct_right_item||''}`).join(' · ');
    const submittedMatches=(Array.isArray(q.submitted_matching_answers)?q.submitted_matching_answers:[]).map(x=>`${x.left_item||''} → ${x.selected_right_item||'No match'}`).join(' · ');
    const yours=matches||submittedMatches?`${selected}${submittedMatches?' · '+submittedMatches:''}`:selected;
    return `<article class="quiz-review-item"><div class="application-card-head"><b>Question ${i+1}: ${esc(q.question_text||'')}</b>${statusPill(q.marking_decision||'Reviewed')}</div><p><b>Your answer:</b> ${esc(yours)}</p><p><b>Correct answer:</b> ${esc(correct)}</p><p><b>Marks:</b> ${esc(q.awarded_points??0)} / ${esc(q.points??0)}</p>${q.explanation?`<p><b>Explanation:</b> ${esc(q.explanation)}</p>`:''}${q.teacher_feedback?`<p><b>Teacher feedback:</b> ${esc(q.teacher_feedback)}</p>`:''}</article>`;
   }).join('')}</section>`:'';
   const canRetake=isLatest&&a.passed===false;
   return `<article class="application-card quiz-result-card"><div class="application-card-head"><b>${esc(a.quiz_title||'Formation assessment')}</b>${statusPill(a.passed===true?'Passed':a.passed===false?'Not passed':'Awarded')}</div><div class="quiz-result-score"><div><small>Final score</small><strong>${esc(a.score??'—')} <span>/ ${esc(a.total_points??'—')}</span></strong></div><div><small>Percentage</small><strong>${pct===null?'—':pct.toFixed(1)+'%'}</strong></div></div>${pct!==null?`<div class="member-quiz-performance"><div><b>Quiz performance</b><strong>${pct.toFixed(1)}%</strong></div>${bar(pct)}</div>`:''}<p><b>Attempt:</b> ${esc(a.attempt_number||'—')} · <b>Submitted:</b> ${esc(dateText(a.submitted_at))}</p><p><b>Pass mark:</b> ${esc(a.pass_mark??'—')}% · <b>Result:</b> ${a.passed?'Passed':'Not passed'}</p>${canRetake?`<div class="notice"><b>You did not pass this assessment.</b><p>You may try again if the formation team has allowed more attempts and the quiz is still available.</p><button type="button" class="btn btn-dark" data-member-retake="${esc(a.quiz_id)}">Retake Quiz</button></div>`:''}${a.answer_review_allowed?(reviewMarkup||'<p class="muted">No answer review details were recorded for this attempt.</p>'):'<p class="muted">Answer review is disabled for this assessment.</p>'}</article>`;
  }).join('');
  return `${teacherHeading('MEMBER FORMATION','My Results','Track your assessment performance, awarded results and answer feedback.')}${summary}<h3 class="member-results-heading">Assessment history</h3><div class="application-list">${cards}</div>`;
 }catch(e){return liveError(`Your results could not be loaded: ${e.message||'database function unavailable'}`);}
}
async function renderMemberQuizzes(role,user){
 if(role!=='member')return liveError('This area is available to member accounts.');
 const assigned=await jufraRpc('jufra_get_member_assigned_quiz_ids',{});
 const ids=asRows(assigned).map(x=>typeof x==='string'?x:(x.jufra_get_member_assigned_quiz_ids||x.id)).filter(Boolean);
 if(!ids.length)return `${teacherHeading('MEMBER FORMATION','My quizzes','Complete formation assessments assigned to you.')}<p class="muted">There are no published quizzes currently assigned to you.</p>`;
 const visible=await dbRows('formation_quizzes','id,title,description,formation_stage,time_limit_minutes,max_attempts,available_from,available_until',q=>q.in('id',ids).order('created_at',{ascending:false}).limit(100));
 return `${teacherHeading('MEMBER FORMATION','My quizzes','Complete published formation assessments assigned to your formation stage.')} ${visible.length?`<div class="application-list">${visible.map(q=>`<article class="application-card"><div class="application-card-head"><b>${esc(q.title)}</b>${statusPill('Available')}</div><p>${esc(q.description||'No additional description.')}</p><p><b>Time limit:</b> ${q.time_limit_minutes?esc(q.time_limit_minutes+' minutes'):'No time limit'} · <b>Attempts:</b> ${esc(q.max_attempts||1)}</p><button class="btn btn-dark" data-member-start-quiz="${esc(q.id)}">Start quiz</button></article>`).join('')}</div>`:'<p class="muted">There are no published quizzes available for your formation stage.</p>'}`;
}
async function openQuizEditor(role,quizId){
 if(!['minister','vice','teacher'].includes(role)||!teacherGuard(role)){notify('You are not authorised to edit quizzes.');return;}
 try{
  const [data,meta,lessons,members]=await Promise.all([
   jufraRpc('jufra_get_quiz_for_edit',{p_quiz_id:quizId}),
   jufraRpc('jufra_get_quiz_edit_metadata',{p_quiz_id:quizId}),
   dbRows('formation_lessons','id,title',q=>q.order('created_at',{ascending:false}).limit(200)),
   dbRows('members','id,full_name,membership_number,formation_stage,membership_status',q=>q.eq('membership_status','Active').order('full_name',{ascending:true}).limit(1000))
  ]);
  const quiz=data.quiz||{},questions=asRows(data.questions),targets=asRows(meta.targets),locked=Number(meta.attempt_count||0)>0;
  const dateLocal=v=>{if(!v)return '';const d=new Date(v);return Number.isNaN(d.getTime())?'':new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);};
  openModal(`<div class="quiz-builder"><div class="section-kicker">FORMATION ASSESSMENT · LEADER EDITOR</div><h2>Edit quiz</h2><p class="muted">Update quiz settings, audience and questions. Existing member attempts and results are protected.</p>${locked?`<div class="notice"><b>Question editing is locked.</b> This quiz has ${Number(meta.attempt_count)} recorded attempt(s). You can still update settings and assignments without changing historical questions or answers.</div>`:''}
  <form id="quizEditForm" class="quiz-builder-form">
   <section class="quiz-builder-section"><div class="quiz-builder-section-head"><span class="quiz-step">01</span><div><h3>Quiz details</h3><p>Manage title, instructions and publishing.</p></div></div>
    <div class="field"><label>Quiz title</label><input name="title" required maxlength="160" value="${esc(quiz.title||'')}"></div>
    <div class="field"><label>Description</label><textarea name="description" rows="2">${esc(quiz.description||'')}</textarea></div>
    <div class="field"><label>Instructions</label><textarea name="instructions" rows="2">${esc(quiz.instructions||'')}</textarea></div>
    <div class="form-grid"><div class="field"><label>Formation stage</label><select name="formation_stage"><option value="">Not stage-specific</option>${FORMATION_STAGES.map(x=>`<option value="${esc(x)}" ${quiz.formation_stage===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Related lesson</label><select name="lesson_id"><option value="">No linked lesson</option>${lessons.map(x=>`<option value="${esc(x.id)}" ${quiz.lesson_id===x.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select></div></div>
    <div class="form-grid"><div class="field"><label>Status</label><select name="status"><option value="draft" ${quiz.status==='draft'?'selected':''}>Draft</option><option value="published" ${quiz.status==='published'?'selected':''}>Published</option><option value="archived" ${quiz.status==='archived'?'selected':''}>Archived</option></select></div><div class="field"><label>Difficulty</label><select name="difficulty"><option value="easy" ${quiz.difficulty==='easy'?'selected':''}>Easy</option><option value="medium" ${quiz.difficulty==='medium'?'selected':''}>Medium</option><option value="hard" ${quiz.difficulty==='hard'?'selected':''}>Hard</option></select></div><div class="field"><label>Time limit (minutes)</label><input name="time_limit_minutes" type="number" min="1" max="300" value="${esc(quiz.time_limit_minutes??'')}" placeholder="Blank = untimed"></div><div class="field"><label>Maximum attempts</label><input name="max_attempts" type="number" min="1" max="100" value="${esc(quiz.max_attempts??1)}" required></div><div class="field"><label>Pass mark (%)</label><input name="pass_mark" type="number" min="0" max="100" value="${esc(quiz.pass_mark??50)}" required></div></div>
    <div class="form-grid"><div class="field"><label>Available from</label><input name="available_from" type="datetime-local" value="${dateLocal(quiz.available_from)}"></div><div class="field"><label>Available until</label><input name="available_until" type="datetime-local" value="${dateLocal(quiz.available_until)}"></div></div>
    <label class="check-row"><input type="checkbox" name="shuffle_questions" ${quiz.shuffle_questions?'checked':''}> Shuffle question order</label><label class="check-row"><input type="checkbox" name="shuffle_options" ${quiz.shuffle_options?'checked':''}> Shuffle answer options</label><label class="check-row"><input type="checkbox" name="show_results" ${quiz.show_results?'checked':''}> Show results after submission</label><label class="check-row"><input type="checkbox" name="allow_answer_review" ${quiz.allow_answer_review?'checked':''}> Allow answer review</label>
   </section>
   <section class="quiz-builder-section"><div class="quiz-builder-section-head"><span class="quiz-step">02</span><div><h3>Quiz audience</h3><p>Choose all active members, formation stages or individual members. You can combine targets.</p></div></div>
    <label class="check-row"><input type="checkbox" name="target_all_active" ${targets.some(t=>t.target_type==='all_active')?'checked':''}> All active members</label>
    <div class="field"><label>Formation stages</label><select name="target_stages" multiple size="${Math.min(5,FORMATION_STAGES.length)}">${FORMATION_STAGES.map(x=>`<option value="${esc(x)}" ${targets.some(t=>t.target_type==='formation_stage'&&t.formation_stage===x)?'selected':''}>${esc(x)}</option>`).join('')}</select></div>
    <div class="field"><label>Individual members</label><select name="target_members" multiple size="6">${members.map(m=>`<option value="${esc(m.id)}" ${targets.some(t=>t.target_type==='member'&&t.member_id===m.id)?'selected':''}>${esc(m.full_name)}${m.membership_number?' · '+esc(m.membership_number):''}${m.formation_stage?' · '+esc(m.formation_stage):''}</option>`).join('')}</select></div>
   </section>
   <section class="quiz-builder-section"><div class="quiz-builder-section-head"><span class="quiz-step">03</span><div><h3>Questions</h3><p>${locked?'Question content is read-only because attempts already exist.':'Edit question text, types, points and answer keys.'}</p></div></div>
    <div id="quizEditQuestions" class="quiz-builder-questions">${questions.map((q,i)=>quizEditQuestionMarkup(q,i,locked)).join('')}</div>
    ${locked?'':`<button class="btn btn-outline quiz-add-question" type="button" id="quizEditAddQuestion">＋ Add question</button>`}
   </section>
   <div class="quiz-builder-actions"><span class="muted">Saving will not delete member attempts or results.</span><button class="btn btn-dark" type="submit">Save quiz changes</button></div>
  </form></div>`);
  const host=$('#quizEditQuestions');
  if(!locked){
   $('#quizEditAddQuestion').onclick=()=>{const q={question_text:'',question_type:'multiple_choice',points:1,options:[{option_text:'Option 1',is_correct:true},{option_text:'Option 2',is_correct:false}],accepted_answers:[],matching_items:[],matching_keys:[]};host.insertAdjacentHTML('beforeend',quizEditQuestionMarkup(q,host.children.length,false));};
   host.addEventListener('click',e=>{if(e.target.closest('[data-edit-remove-question]')){e.target.closest('.quiz-builder-question').remove();[...host.children].forEach((el,i)=>{const n=el.querySelector('.quiz-question-number');if(n)n.textContent=`QUESTION ${i+1}`;});}else if(e.target.closest('[data-edit-add-option]')){const card=e.target.closest('.quiz-builder-question'),list=card.querySelector('.quiz-option-list');list.insertAdjacentHTML('beforeend',quizEditOptionMarkup('',false,list.children.length));}else if(e.target.closest('[data-edit-remove-option]'))e.target.closest('.quiz-option-row').remove();else if(e.target.closest('[data-edit-add-match]')){e.target.closest('.quiz-builder-question').querySelector('.quiz-matching-list').insertAdjacentHTML('beforeend',quizEditMatchMarkup('',''));}else if(e.target.closest('[data-edit-remove-match]'))e.target.closest('.quiz-matching-row').remove();});
   host.addEventListener('change',e=>{if(e.target.matches('[data-edit-qtype]')){const card=e.target.closest('.quiz-builder-question'),type=e.target.value;card.querySelector('.quiz-question-type-label').textContent=type.replaceAll('_',' ');card.querySelector('.quiz-question-body').innerHTML=quizEditQuestionBody(type,{},false);}});
  }
  $('#quizEditForm').onsubmit=async e=>{
   e.preventDefault();const form=e.currentTarget,f=new FormData(form),targets=[];
   if(f.get('target_all_active')==='on')targets.push({target_type:'all_active'});
   [...form.elements.target_stages.selectedOptions].forEach(o=>targets.push({target_type:'formation_stage',formation_stage:o.value}));
   [...form.elements.target_members.selectedOptions].forEach(o=>targets.push({target_type:'member',member_id:o.value}));
   if(!targets.length){notify('Choose at least one audience.');return;}
   const parseDate=name=>{const v=f.get(name);return v?new Date(v).toISOString():null;};
   const settings={title:f.get('title').trim(),description:f.get('description').trim()||null,instructions:f.get('instructions').trim()||null,formation_stage:f.get('formation_stage')||null,lesson_id:f.get('lesson_id')||null,status:f.get('status'),difficulty:f.get('difficulty'),time_limit_minutes:f.get('time_limit_minutes')||null,max_attempts:Number(f.get('max_attempts')),pass_mark:Number(f.get('pass_mark')),available_from:parseDate('available_from'),available_until:parseDate('available_until'),shuffle_questions:f.get('shuffle_questions')==='on',shuffle_options:f.get('shuffle_options')==='on',show_results:f.get('show_results')==='on',allow_answer_review:f.get('allow_answer_review')==='on'};
   if(settings.available_from&&settings.available_until&&new Date(settings.available_until)<=new Date(settings.available_from)){notify('The closing date must be later than the opening date.');return;}
   let edited=[];
   if(!locked){
    const cards=[...host.querySelectorAll('.quiz-builder-question')];if(!cards.length){notify('A quiz must contain at least one question.');return;}
    try{edited=cards.map((card,i)=>{const type=card.querySelector('[data-edit-qtype]').value,q={question_text:card.querySelector('[data-edit-qtext]').value.trim(),question_type:type,points:Number(card.querySelector('[data-edit-qpoints]').value),sort_order:i};if(!q.question_text||!Number.isFinite(q.points)||q.points<=0)throw new Error(`Check the text and points for question ${i+1}.`);
     if(['multiple_choice','multiple_answer','true_false','picture_based'].includes(type)){const rows=[...card.querySelectorAll('.quiz-option-row')];q.options=rows.map((r,j)=>({option_text:r.querySelector('[data-edit-option-text]').value.trim(),sort_order:j,is_correct:r.querySelector('[data-edit-correct]').checked}));const count=q.options.filter(o=>o.is_correct).length;if(q.options.length<2||q.options.some(o=>!o.option_text)||!count||(type!=='multiple_answer'&&count!==1))throw new Error(`Question ${i+1}: provide at least two complete options and mark the correct answer${type==='multiple_answer'?'s':''}.`);if(type==='picture_based'){q.image_storage_path=card.querySelector('[data-edit-image-path]')?.value.trim()||null;q.image_caption=card.querySelector('[data-edit-image-caption]')?.value.trim()||null;q.manual_marking=!!card.querySelector('[data-edit-manual]')?.checked;}}
     if(type==='fill_blank'){const answers=(card.querySelector('[data-edit-accepted]')?.value||'').split('\n').map(x=>x.trim()).filter(Boolean);if(!answers.length)throw new Error(`Question ${i+1}: add at least one accepted answer.`);const original=questions.find(old=>old.id===card.dataset.questionId);q.accepted_answers=answers.map(x=>{const prior=asRows(original?.accepted_answers).find(a=>a.accepted_answer===x);return {accepted_answer:x,case_sensitive:prior?.case_sensitive??false,explanation:prior?.explanation??null};});}
     if(type==='short_answer'){q.manual_marking=true;q.marking_guide=card.querySelector('[data-edit-guide]')?.value.trim()||null;}
     if(type==='matching'){const pairs=[...card.querySelectorAll('.quiz-matching-row')].map(r=>({left:r.querySelector('[data-edit-match-left]').value.trim(),right:r.querySelector('[data-edit-match-right]').value.trim()})).filter(x=>x.left&&x.right);if(pairs.length<2)throw new Error(`Question ${i+1}: add at least two complete matching pairs.`);q.matching_items=pairs.flatMap((p,j)=>[{item_side:'left',item_text:p.left,sort_order:j},{item_side:'right',item_text:p.right,sort_order:j}]);q.matching_keys=pairs.map(p=>({left_item_text:p.left,right_item_text:p.right}));}
     return {id:card.dataset.questionId||null,question:q};});
    }catch(err){notify(err.message||'Check the questions.');return;}
   }
   const submit=form.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent='Saving…';
   try{await jufraRpc('jufra_update_quiz_settings',{p_quiz_id:quizId,p_quiz:settings});await jufraRpc('jufra_set_quiz_assignments',{p_quiz_id:quizId,p_targets:targets});if(!locked){for(const item of edited){if(item.id){await jufraRpc('jufra_save_quiz_question',{p_quiz_id:quizId,p_question_id:item.id,p_question:item.question});}else{await jufraRpc('jufra_save_quiz_question',{p_quiz_id:quizId,p_question_id:null,p_question:item.question});}}const keep=new Set(edited.map(x=>x.id).filter(Boolean));for(const old of questions){if(!keep.has(old.id))await jufraRpc('jufra_delete_quiz_question',{p_quiz_id:quizId,p_question_id:old.id});}}
    closeModal();notify('Quiz changes saved successfully.');await loadPortalPage(role,'Quiz Management');
   }catch(err){notify(err.message||'Could not save quiz changes.');submit.disabled=false;submit.textContent='Try again';}
  };
 }catch(err){notify(err.message||'Could not load this quiz for editing.');}
}
function quizEditQuestionMarkup(q,index,locked){return `<article class="quiz-builder-question" data-question-id="${esc(q.id||'')}"><div class="quiz-question-top"><div><span class="quiz-question-number">QUESTION ${index+1}</span><strong class="quiz-question-type-label">${esc((q.question_type||'multiple_choice').replaceAll('_',' '))}</strong></div>${locked?'':`<button type="button" class="quiz-remove-question" data-edit-remove-question>Remove</button>`}</div><div class="field"><label>Question text</label><textarea data-edit-qtext rows="2" ${locked?'disabled':''}>${esc(q.question_text||'')}</textarea></div><div class="form-grid quiz-question-meta"><div class="field"><label>Question type</label><select data-edit-qtype ${locked?'disabled':''}>${['multiple_choice','multiple_answer','true_false','fill_blank','short_answer','matching','picture_based'].map(t=>`<option value="${t}" ${(q.question_type||'multiple_choice')===t?'selected':''}>${t.replaceAll('_',' ')}</option>`).join('')}</select></div><div class="field"><label>Points</label><input data-edit-qpoints type="number" min="0.1" step="0.1" value="${esc(q.points??1)}" ${locked?'disabled':''}></div></div><div class="quiz-question-body">${quizEditQuestionBody(q.question_type||'multiple_choice',q,locked)}</div></article>`;}
function quizEditOptionMarkup(text,correct,index,locked=false){return `<div class="quiz-option-row"><div class="field"><label>Answer option ${index+1}</label><input data-edit-option-text value="${esc(text||'')}" ${locked?'disabled':''}></div><label class="check-row"><input type="checkbox" data-edit-correct ${correct?'checked':''} ${locked?'disabled':''}> Correct answer</label>${locked?'':`<button type="button" data-edit-remove-option aria-label="Remove option">×</button>`}</div>`;}
function quizEditMatchMarkup(left,right,locked=false){return `<div class="quiz-matching-row"><div class="field"><label>Item on the left</label><input data-edit-match-left value="${esc(left||'')}" ${locked?'disabled':''}></div><div class="field"><label>Correct match</label><input data-edit-match-right value="${esc(right||'')}" ${locked?'disabled':''}></div>${locked?'':`<button type="button" data-edit-remove-match aria-label="Remove pair">×</button>`}</div>`;}
function quizEditQuestionBody(type,q={},locked=false){const dis=locked?'disabled':'';if(['multiple_choice','multiple_answer','true_false','picture_based'].includes(type)){const opts=asRows(q.options);return `<div class="quiz-options-heading"><b>Answer options</b><small>Tick the correct answer(s).</small></div><div class="quiz-option-list">${(opts.length?opts:(type==='true_false'?[{option_text:'True',is_correct:true},{option_text:'False',is_correct:false}]:[{option_text:'Option 1',is_correct:true},{option_text:'Option 2',is_correct:false}])).map((o,i)=>quizEditOptionMarkup(o.option_text,o.is_correct,i,locked)).join('')}</div>${locked?'':`<button type="button" class="btn btn-outline btn-small" data-edit-add-option>＋ Add option</button>`}${type==='picture_based'?`<div class="field"><label>Image storage path</label><input data-edit-image-path value="${esc(q.image_storage_path||'')}" ${dis}></div><div class="field"><label>Image caption</label><input data-edit-image-caption value="${esc(q.image_caption||'')}" ${dis}></div><label class="check-row"><input type="checkbox" data-edit-manual ${q.manual_marking?'checked':''} ${dis}> Manual marking</label>`:''}`;}
 if(type==='fill_blank')return `<div class="field"><label>Accepted answers (one per line)</label><textarea data-edit-accepted rows="4" ${dis}>${esc(asRows(q.accepted_answers).map(x=>x.accepted_answer).join('\n'))}</textarea></div>`;
 if(type==='short_answer')return `<div class="field"><label>Marking guide</label><textarea data-edit-guide rows="3" ${dis}>${esc(q.marking_guide||'')}</textarea></div>`;
 if(type==='matching'){const items=asRows(q.matching_items),left=items.filter(x=>x.item_side==='left'),right=items.filter(x=>x.item_side==='right'),keys=asRows(q.matching_keys);const pairs=keys.length?keys.map(k=>({left:k.left_item_text||left.find(x=>x.id===k.left_item_id)?.item_text||'',right:k.right_item_text||right.find(x=>x.id===k.right_item_id)?.item_text||''})):left.map((x,i)=>({left:x.item_text,right:right[i]?.item_text||''}));return `<div class="quiz-matching-list">${pairs.map(p=>quizEditMatchMarkup(p.left,p.right,locked)).join('')}</div>${locked?'':`<button type="button" class="btn btn-outline btn-small" data-edit-add-match>＋ Add matching pair</button>`}`;}
 return '<p class="muted">This question type is not supported by the editor.</p>';}

async function openTeacherAction(role,action){
 if(action==='new-programme'){
  openModal(`<div class="section-kicker">FORMATION PROGRAMME</div><h2>Submit a programme proposal</h2><form id="teacherForm"><div class="field"><label>Programme title</label><input name="title" required maxlength="160"></div><div class="field"><label>Description</label><textarea name="description" rows="3"></textarea></div><div class="field"><label>Proposed date</label><input name="programme_date" type="date"></div><div class="field"><label>Venue</label><input name="venue" maxlength="160"></div><div class="field"><label>Objectives / plan</label><textarea name="objectives" rows="4"></textarea></div><button class="btn btn-dark" type="submit">Submit proposal</button></form>`);
  $('#teacherForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);await teacherSave(role,'Formation Programmes',async()=>{const {error}=await supabaseClient.from('exec_ops_records').insert({module_key:'formation_programme',title:f.get('title').trim(),description:f.get('description').trim()||null,record_data:{programme_date:f.get('programme_date')||null,venue:f.get('venue').trim()||null,objectives:f.get('objectives').trim()||null,approval_status:'Pending leadership review'},status:'pending',due_date:f.get('programme_date')||null,created_by:currentPortalUser.id,updated_by:currentPortalUser.id});if(error)throw error;});};return;
 }
 if(action==='new-quiz'){
  const [lessons,activeMembers]=await Promise.all([
   dbRows('formation_lessons','id,title',q=>q.order('created_at',{ascending:false}).limit(200)),
   dbRows('members','id,full_name,membership_number,formation_stage,membership_status',q=>q.eq('membership_status','Active').order('full_name',{ascending:true}).limit(1000))
  ]);
  openModal(`<div class="quiz-builder"><div class="section-kicker">FORMATION ASSESSMENT · QUESTION BUILDER</div><h2>Create a quiz</h2><p class="muted">Set up your assessment, then add questions using the visual editor. Your existing quiz database and secure creation RPC remain in use.</p><form id="teacherForm" class="quiz-builder-form">
  <section class="quiz-builder-section"><div class="quiz-builder-section-head"><span class="quiz-step">01</span><div><h3>Quiz details</h3><p>Give your assessment a clear title and choose who it is for.</p></div></div>
  <div class="field"><label>Quiz title</label><input name="title" required maxlength="160" placeholder="e.g. Introduction to Franciscan Spirituality"></div>
  <div class="field"><label>Description</label><textarea name="description" rows="2" placeholder="What will members learn or demonstrate?"></textarea></div>
  <div class="form-grid"><div class="field"><label>Formation stage (quiz context)</label><select name="formation_stage"><option value="">Not stage-specific</option>${FORMATION_STAGES.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Related lesson</label><select name="lesson_id"><option value="">No linked lesson</option>${lessons.map(x=>`<option value="${esc(x.id)}">${esc(x.title)}</option>`).join('')}</select></div></div>
  <div class="field"><label>Assign this quiz to</label><small class="muted">You may combine audiences. Members outside the selected audiences will not see this quiz.</small><label class="check-row"><input type="checkbox" name="target_all_active"> All active members</label>
  <div class="field"><label>Selected formation stages</label><select name="target_stages" multiple size="${Math.min(5,FORMATION_STAGES.length)}">${FORMATION_STAGES.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select><small class="muted">Hold Ctrl (Windows) or Command (Mac) to select more than one.</small></div>
  <div class="field"><label>Selected individual members</label><select name="target_members" multiple size="6">${activeMembers.map(m=>`<option value="${esc(m.id)}">${esc(m.full_name)}${m.membership_number?' · '+esc(m.membership_number):''}${m.formation_stage?' · '+esc(m.formation_stage):''}</option>`).join('')}</select><small class="muted">You can select individual members as well as stages.</small></div></div>
  <div class="form-grid"><div class="field"><label>Time limit (minutes)</label><input name="time_limit_minutes" type="number" min="1" max="300" placeholder="Blank = untimed"></div><div class="field"><label>Maximum attempts</label><input name="max_attempts" type="number" min="1" max="10" value="1" required></div><div class="field"><label>Pass mark (%)</label><input name="pass_mark" type="number" min="0" max="100" value="50" required></div><div class="field"><label>Difficulty</label><select name="difficulty"><option value="easy">Easy</option><option value="medium" selected>Medium</option><option value="hard">Hard</option></select></div></div>
  <div class="field"><label>Instructions for members</label><textarea name="instructions" rows="2" placeholder="Read each question carefully…"></textarea></div></section>
  <section class="quiz-builder-section"><div class="quiz-builder-section-head"><span class="quiz-step">02</span><div><h3>Build your questions</h3><p>Add questions, choose their type, set points and mark the correct answers.</p></div></div>
  <div class="quiz-bulk-import" style="border:1px solid var(--line,#ddd);border-radius:14px;padding:16px;margin:12px 0 18px;background:var(--surface-soft,#f8f8f8)">
   <div class="quiz-options-heading"><b>Bulk upload questions</b><small>Import many questions at once from an Excel (.xlsx) or CSV template.</small></div>
   <div class="application-actions" style="margin:10px 0"><button class="btn btn-outline btn-small" type="button" id="quizDownloadTemplate">↓ Download import template</button><label class="btn btn-outline btn-small" for="quizBulkFile">↑ Choose Excel / CSV file</label><input id="quizBulkFile" type="file" accept=".csv,.xlsx,.xls" hidden></div>
   <p class="muted" id="quizBulkStatus" aria-live="polite">Use the template headings. Import adds questions to the editor; review them before saving.</p>
  </div>
  <div id="quizBuilderQuestions" class="quiz-builder-questions"></div>
  <button class="btn btn-outline quiz-add-question" type="button" id="quizAddQuestion">＋ Add question</button>
  </section>
  <section class="quiz-builder-section"><div class="quiz-builder-section-head"><span class="quiz-step">03</span><div><h3>Publishing settings</h3><p>Choose how the assessment behaves for members.</p></div></div>
  <label class="check-row"><input type="checkbox" name="shuffle_questions"> Shuffle question order</label>
  <label class="check-row"><input type="checkbox" name="shuffle_options" checked> Shuffle answer options</label>
  <label class="check-row"><input type="checkbox" name="show_results" checked> Show results after submission</label>
  <label class="check-row"><input type="checkbox" name="allow_answer_review"> Allow members to review their answers</label>
  <label class="check-row quiz-publish-check"><input type="checkbox" name="publish_now"> Publish immediately (otherwise save as draft)</label>
  </section>
  <div class="quiz-builder-actions"><span class="muted">You can publish a saved draft later.</span><button class="btn btn-dark" type="submit">Save quiz</button></div>
  </form></div>`);
  const host=$('#quizBuilderQuestions');let qIndex=0;
  const makeQuestion=(type='multiple_choice')=>{const idx=qIndex++;const defaults={multiple_choice:[['Option 1',true],['Option 2',false]],true_false:[['True',true],['False',false]],multiple_answer:[['Option 1',true],['Option 2',false]],picture_based:[['Option 1',true],['Option 2',false]]};const options=defaults[type]||[];const card=document.createElement('article');card.className='quiz-builder-question';card.dataset.qindex=String(idx);card.innerHTML=`<div class="quiz-question-top"><div><span class="quiz-question-number">QUESTION ${idx+1}</span><strong class="quiz-question-type-label">${type.replaceAll('_',' ')}</strong></div><button type="button" class="quiz-remove-question" data-remove-question aria-label="Remove question">Remove</button></div><div class="field"><label>Question text</label><textarea data-qtext rows="2" required placeholder="Write your question here…"></textarea></div><div class="form-grid quiz-question-meta"><div class="field"><label>Question type</label><select data-qtype><option value="multiple_choice">Multiple choice</option><option value="multiple_answer">Multiple select</option><option value="true_false">True / False</option><option value="fill_blank">Fill in the blank</option><option value="short_answer">Short answer</option><option value="matching">Matching</option><option value="picture_based">Picture-based</option></select></div><div class="field"><label>Points</label><input data-qpoints type="number" min="0.1" max="100" step="0.1" value="1" required></div></div><div class="quiz-question-body"></div>`;
   card.querySelector('[data-qtype]').value=type;host.appendChild(card);renderBody(card,options);return card;};
  const renderBody=(card,initialOptions)=>{const type=card.querySelector('[data-qtype]').value,body=card.querySelector('.quiz-question-body');let opts=initialOptions||[];if(!opts.length&&['multiple_choice','multiple_answer','true_false','picture_based'].includes(type))opts=type==='true_false'?[['True',true],['False',false]]:[['Option 1',true],['Option 2',false]];
   if(['multiple_choice','multiple_answer','true_false','picture_based'].includes(type)){body.innerHTML=`<div class="quiz-options-heading"><b>Answer options</b><small>${type==='multiple_answer'?'Select every correct option.':'Mark one correct option.'}</small></div><div class="quiz-option-list">${opts.map((o,i)=>optionMarkup(o[0],o[1],type,i,card.dataset.qindex)).join('')}</div>${type==='true_false'?'':'<button type="button" class="btn btn-outline btn-small" data-add-option>＋ Add answer option</button>'}${type==='picture_based'?'<div class="field quiz-image-fields"><label>Picture storage path (optional)</label><input data-image-path placeholder="Existing storage path"></div><div class="field"><label>Picture caption (optional)</label><input data-image-caption placeholder="Describe the picture"></div><label class="check-row"><input type="checkbox" data-manual-mark> Require teacher marking</label>':''}`;
   }else if(type==='fill_blank'){body.innerHTML='<div class="field"><label>Accepted answers</label><textarea data-accepted-answers rows="2" placeholder="Enter accepted answers, one per line"></textarea><small class="muted">Each line will be accepted as a correct answer.</small></div><div class="field"><label>Explanation (optional)</label><textarea data-explanation rows="2"></textarea></div>';
   }else if(type==='short_answer'){body.innerHTML='<div class="field"><label>Marking guide</label><textarea data-marking-guide rows="3" placeholder="Explain what a good answer should include…"></textarea></div><label class="check-row"><input type="checkbox" data-manual-mark checked> Require teacher marking</label>';
   }else if(type==='matching'){body.innerHTML='<div class="quiz-options-heading"><b>Matching pairs</b><small>Enter the left item and the correct matching item.</small></div><div class="quiz-matching-list"><div class="quiz-matching-row"><div class="field"><label>Item on the left</label><input data-match-left placeholder="e.g. St. Francis"></div><div class="field"><label>Correct match</label><input data-match-right placeholder="e.g. Assisi"></div></div></div><button type="button" class="btn btn-outline btn-small" data-add-match>＋ Add matching pair</button>';
   }
  };
  const optionMarkup=(label,correct,type,i,group)=>`<div class="quiz-option-row"><label class="quiz-correct-control"><input type="${type==='multiple_answer'?'checkbox':'radio'}" name="correct-${group}" data-correct ${correct?'checked':''} aria-label="Correct answer"></label><input data-option-text value="${esc(label)}" required placeholder="Answer option ${i+1}"><button type="button" data-remove-option aria-label="Remove option">×</button></div>`;
  host.appendChild(makeQuestion());
  $('#quizAddQuestion').onclick=()=>makeQuestion();
  const bulkStatus=$('#quizBulkStatus');
  const parseCsv=text=>{const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}else if(c==='"')quoted=true;else if(c===','){row.push(cell);cell='';}else if(c==='\n'){row.push(cell.replace(/\r$/,''));if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}else cell+=c;}row.push(cell.replace(/\r$/,''));if(row.some(v=>v.trim()))rows.push(row);if(!rows.length)return[];const headers=rows.shift().map(h=>h.trim().toLowerCase().replace(/[\s-]+/g,'_'));return rows.map(values=>Object.fromEntries(headers.map((h,i)=>[h,(values[i]||'').trim()])));};
  const downloadTemplate=()=>{const csv='question_text,question_type,points,option_a,option_b,option_c,option_d,correct_answers,accepted_answers,marking_guide,matching_pairs,image_storage_path,image_caption\n"Who is the founder of the Franciscan Order?",multiple_choice,1,"St. Francis of Assisi","St. Dominic","St. Ignatius","St. Benedict",A,,,,\n"St. Francis was born in Assisi.",true_false,1,True,False,,,A,,,,\n"Name one Franciscan value.",short_answer,2,,,,,,,"Accept a relevant Franciscan value",,\n"Complete the sentence: Francis was born in ____.",fill_blank,1,,,,,,"Assisi|assisi",,,\n';const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='JUFRA-Quiz-Import-Template.csv';a.click();URL.revokeObjectURL(url);};
  $('#quizDownloadTemplate').onclick=downloadTemplate;
  const loadXlsx=()=>new Promise((resolve,reject)=>{if(window.XLSX)return resolve();const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';script.onload=()=>resolve();script.onerror=()=>reject(new Error('Could not load the Excel reader. Please use CSV or check your internet connection.'));document.head.appendChild(script);});
  const importRows=rows=>{if(!rows.length)throw new Error('The selected file has no question rows.');let added=0;rows.forEach((r,index)=>{const text=(r.question_text||r.question||r.question_text_||'').trim();if(!text)return;let type=(r.question_type||'multiple_choice').toLowerCase().trim();const aliases={'multiple choice':'multiple_choice','single_select':'multiple_choice','multiple select':'multiple_answer','multi_select':'multiple_answer','true/false':'true_false','true false':'true_false','fill in the blank':'fill_blank','short answer':'short_answer','picture-based':'picture_based'};type=aliases[type]||type;if(!['multiple_choice','multiple_answer','true_false','fill_blank','short_answer','matching','picture_based'].includes(type))throw new Error(`Row ${index+2}: unsupported question_type "${type}".`);const card=makeQuestion(type);card.querySelector('[data-qtext]').value=text;card.querySelector('[data-qpoints]').value=Number(r.points)||1;
    if(['multiple_choice','multiple_answer','true_false','picture_based'].includes(type)){let labels=['option_a','option_b','option_c','option_d'].map(k=>(r[k]||'').trim()).filter(Boolean);if(type==='true_false'&&!labels.length)labels=['True','False'];if(labels.length<2)throw new Error(`Row ${index+2}: provide at least option_a and option_b.`);const raw=(r.correct_answers||r.correct_answer||'A').split(/[|;]/).map(x=>x.trim().toLowerCase()).filter(Boolean);const opts=labels.map((label,i)=>{const letter=String.fromCharCode(97+i);return[label,raw.includes(letter)||raw.includes(String(i+1))||raw.includes(label.toLowerCase())];});renderBody(card,opts);if(type==='picture_based'){const path=card.querySelector('[data-image-path]');const caption=card.querySelector('[data-image-caption]');if(path)path.value=r.image_storage_path||'';if(caption)caption.value=r.image_caption||'';}}
    if(type==='fill_blank'){const a=card.querySelector('[data-accepted-answers]');if(a)a.value=(r.accepted_answers||'').split(/[|;]/).map(x=>x.trim()).filter(Boolean).join('\n');if(!a.value.trim())throw new Error(`Row ${index+2}: add accepted_answers separated by |.`);}
    if(type==='short_answer'){const g=card.querySelector('[data-marking-guide]');if(g)g.value=r.marking_guide||'';}
    if(type==='matching'){const pairs=(r.matching_pairs||'').split(';').map(pair=>pair.split(':').map(x=>x.trim())).filter(pair=>pair.length===2&&pair[0]&&pair[1]);if(pairs.length<2)throw new Error(`Row ${index+2}: matching_pairs must contain at least two left:right pairs separated by semicolons.`);const list=card.querySelector('.quiz-matching-list');list.innerHTML=pairs.map(()=>'<div class="quiz-matching-row"><div class="field"><label>Item on the left</label><input data-match-left></div><div class="field"><label>Correct match</label><input data-match-right></div></div>').join('');[...list.children].forEach((el,i)=>{el.querySelector('[data-match-left]').value=pairs[i][0];el.querySelector('[data-match-right]').value=pairs[i][1];});}
    added++;});if(!added)throw new Error('No valid question_text values were found.');[...host.children].forEach((el,i)=>el.querySelector('.quiz-question-number').textContent=`QUESTION ${i+1}`);return added;};
  $('#quizBulkFile').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;bulkStatus.textContent='Reading file…';try{let rows;if(/\.csv$/i.test(file.name)){rows=parseCsv(await file.text());}else{await loadXlsx();const data=await file.arrayBuffer(),workbook=window.XLSX.read(data,{type:'array'}),sheet=workbook.Sheets[workbook.SheetNames[0]];rows=window.XLSX.utils.sheet_to_json(sheet,{defval:'',raw:false}).map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k.trim().toLowerCase().replace(/[\s-]+/g,'_'),String(v??'').trim()])));}const count=importRows(rows);bulkStatus.textContent=`Successfully added ${count} question${count===1?'':'s'} to the editor. Review all questions and correct answers before saving.`;notify(`Imported ${count} questions.`);}catch(err){bulkStatus.textContent=err.message||'Import failed.';notify(err.message||'Could not import this file.');}finally{e.target.value='';}};
  host.addEventListener('change',e=>{if(e.target.matches('[data-qtype]')){const card=e.target.closest('.quiz-builder-question');renderBody(card);card.querySelector('.quiz-question-type-label').textContent=e.target.value.replaceAll('_',' ');}});
  host.addEventListener('click',e=>{const card=e.target.closest('.quiz-builder-question');if(e.target.closest('[data-remove-question]')){card.remove();[...host.children].forEach((el,i)=>el.querySelector('.quiz-question-number').textContent=`QUESTION ${i+1}`);return;}if(e.target.closest('[data-add-option]')){const type=card.querySelector('[data-qtype]').value,list=card.querySelector('.quiz-option-list');list.insertAdjacentHTML('beforeend',optionMarkup('',false,type,list.children.length,card.dataset.qindex));return;}if(e.target.closest('[data-remove-option]')){e.target.closest('.quiz-option-row').remove();return;}if(e.target.closest('[data-add-match]')){card.querySelector('.quiz-matching-list').insertAdjacentHTML('beforeend','<div class="quiz-matching-row"><div class="field"><label>Item on the left</label><input data-match-left placeholder="Left item"></div><div class="field"><label>Correct match</label><input data-match-right placeholder="Correct match"></div><button type="button" data-remove-match aria-label="Remove pair">×</button></div>');return;}if(e.target.closest('[data-remove-match]'))e.target.closest('.quiz-matching-row').remove();});
  $('#teacherForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),cards=[...host.querySelectorAll('.quiz-builder-question')];let questions;try{if(!cards.length)throw new Error('Add at least one question.');questions=cards.map((card,i)=>{const type=card.querySelector('[data-qtype]').value,q={question_text:card.querySelector('[data-qtext]').value.trim(),question_type:type,points:Number(card.querySelector('[data-qpoints]').value),sort_order:i};if(!q.question_text)throw new Error(`Enter the text for question ${i+1}.`);if(!Number.isFinite(q.points)||q.points<=0)throw new Error(`Enter valid points for question ${i+1}.`);
    if(['multiple_choice','multiple_answer','true_false','picture_based'].includes(type)){const rows=[...card.querySelectorAll('.quiz-option-row')];if(rows.length<2)throw new Error(`Question ${i+1} needs at least two options.`);q.options=rows.map(r=>({option_text:r.querySelector('[data-option-text]').value.trim(),sort_order:rows.indexOf(r),is_correct:r.querySelector('[data-correct]').checked}));if(q.options.some(o=>!o.option_text))throw new Error(`Complete all options in question ${i+1}.`);const correct=q.options.filter(o=>o.is_correct).length;if(!correct||(type!=='multiple_answer'&&correct!==1))throw new Error(`Mark ${type==='multiple_answer'?'at least one':'exactly one'} correct answer in question ${i+1}.`);if(type==='picture_based'){q.image_storage_path=card.querySelector('[data-image-path]')?.value.trim()||null;q.image_caption=card.querySelector('[data-image-caption]')?.value.trim()||null;q.manual_marking=!!card.querySelector('[data-manual-mark]')?.checked;}}
    if(type==='fill_blank'){const accepted=(card.querySelector('[data-accepted-answers]')?.value||'').split('\n').map(x=>x.trim()).filter(Boolean);if(!accepted.length)throw new Error(`Add at least one accepted answer for question ${i+1}.`);q.accepted_answers=accepted.map(x=>({accepted_answer:x,case_sensitive:false,explanation:card.querySelector('[data-explanation]')?.value.trim()||null}));}
    if(type==='short_answer'){q.manual_marking=true;q.marking_guide=card.querySelector('[data-marking-guide]')?.value.trim()||null;}
    if(type==='matching'){const pairs=[...card.querySelectorAll('.quiz-matching-row')].map(r=>({left:r.querySelector('[data-match-left]').value.trim(),right:r.querySelector('[data-match-right]').value.trim()})).filter(x=>x.left&&x.right);if(!pairs.length)throw new Error(`Add at least one complete matching pair for question ${i+1}.`);if(pairs.length<2)throw new Error(`Add at least two matching pairs for question ${i+1}.`);q.matching_items=[...pairs.flatMap((x,j)=>[{item_side:'left',item_text:x.left,sort_order:j},{item_side:'right',item_text:x.right,sort_order:j}])];q.matching_keys=pairs.map(x=>({left_item_text:x.left,right_item_text:x.right}));}
    return q;});}catch(err){notify(err.message||'Check your questions.');return;}
    await teacherSave(role,['minister','vice'].includes(role)?'Quiz Management':'AI Quiz Generator',async()=>{const quiz={title:f.get('title').trim(),description:f.get('description').trim()||null,formation_stage:f.get('formation_stage')||null,lesson_id:f.get('lesson_id')||null,status:f.get('publish_now')==='on'?'published':'draft',time_limit_minutes:f.get('time_limit_minutes')?Number(f.get('time_limit_minutes')):null,max_attempts:Number(f.get('max_attempts')),pass_mark:Number(f.get('pass_mark')),difficulty:f.get('difficulty'),instructions:f.get('instructions').trim()||null,quiz_mode:'standard',grading_mode:'automatic',shuffle_questions:f.get('shuffle_questions')==='on',shuffle_options:f.get('shuffle_options')==='on',show_results:f.get('show_results')==='on',allow_answer_review:f.get('allow_answer_review')==='on'};const targets=[];if(f.get('target_all_active')==='on')targets.push({target_type:'all_active'});[...e.target.elements.target_stages.selectedOptions].forEach(o=>targets.push({target_type:'formation_stage',formation_stage:o.value}));[...e.target.elements.target_members.selectedOptions].forEach(o=>targets.push({target_type:'member',member_id:o.value}));if(!targets.length)throw new Error('Choose at least one audience for this quiz.');const quizId=await jufraRpc('jufra_create_quiz',{p_quiz:quiz,p_questions:questions});await jufraRpc('jufra_set_quiz_assignments',{p_quiz_id:quizId,p_targets:targets});});};return;
 }
 return openTeacherActionBase(role,action);
}
async function loadTeacherQuizResults(quizId){
 const target=$('#teacherQuizResultList');if(!target)return;target.innerHTML='<p class="muted">Loading submissions and marking progress…</p>';
 try{
  const data=await jufraRpc('jufra_get_teacher_quiz_results',{p_quiz_id:quizId}),rows=asRows(data);
  if(!rows.length){target.innerHTML='<div class="empty-applications"><b>No quiz submissions yet</b><p>Member attempts will appear here after they submit this quiz.</p></div>';return;}
  // Read the new decision and award metadata through the leadership RLS policies.
  const attemptIds=rows.map(a=>a.attempt_id).filter(Boolean),responseIds=rows.flatMap(a=>asRows(a.responses).map(r=>r.id).filter(Boolean));
  const metaQueries=await Promise.all([
   supabaseClient.from('formation_quiz_attempts').select('id,result_awarded_at,result_awarded_by').in('id',attemptIds),
   responseIds.length?supabaseClient.from('formation_quiz_responses').select('id,marking_decision,marking_reason').in('id',responseIds):Promise.resolve({data:[],error:null})
  ]);
  if(metaQueries[0].error)throw metaQueries[0].error;if(metaQueries[1].error)throw metaQueries[1].error;
  const attemptMeta=Object.fromEntries((metaQueries[0].data||[]).map(x=>[x.id,x]));
  const responseMeta=Object.fromEntries((metaQueries[1].data||[]).map(x=>[x.id,x]));
  rows.forEach(a=>{Object.assign(a,attemptMeta[a.attempt_id]||{});asRows(a.responses).forEach(r=>Object.assign(r,responseMeta[r.id]||{}));});
  const progressRows=await mapConcurrent(rows.filter(a=>['submitted','graded'].includes(a.status)),6,async a=>{
   try{return [a.attempt_id,await jufraRpc('jufra_get_quiz_marking_progress',{p_attempt_id:a.attempt_id})];}
   catch(e){return [a.attempt_id,{progress_error:e.message||'Progress unavailable'}];}
  });
  const progressById=Object.fromEntries(progressRows);
  const states=rows.map(a=>({a,p:progressById[a.attempt_id]||null}));
  const inProgress=rows.filter(a=>a.status==='in_progress').length;
  const submitted=rows.filter(a=>['submitted','graded'].includes(a.status)).length;
  const awarded=rows.filter(a=>!!a.result_awarded_at).length;
  const awaiting=states.filter(x=>x.p&&!x.p.progress_error&&!x.p.ready_to_award&&!x.a.result_awarded_at).length;
  const ready=states.filter(x=>x.p&&x.p.ready_to_award&&!x.a.result_awarded_at).length;
  const stat=(n,label)=>`<article class="stat stat-pro"><b>${esc(n)}</b><span>${esc(label)}</span></article>`;
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  target.innerHTML=`<div class="stat-grid stat-grid-pro">${stat(rows.length,'Total attempts')}${stat(submitted,'Submitted')}${stat(inProgress,'In progress')}${stat(awaiting,'Awaiting marking')}${stat(ready,'Ready to award')}${stat(awarded,'Results awarded')}</div>
  <div class="application-actions"><button class="btn btn-outline btn-small" type="button" id="exportQuizResultsCsv">↓ Export results CSV</button></div>
  <div class="application-list">${states.map(({a,p})=>{
   const responses=asRows(a.responses),isAwarded=!!a.result_awarded_at;
   const progressLabel=p&&!p.progress_error?`${esc(p.marked_questions||0)} / ${esc(p.total_questions||responses.length)} questions reviewed · ${esc(p.correct_count||0)} correct · ${esc(p.wrong_count||0)} wrong · ${esc(p.unattempted_count||0)} unattempted`:p?.progress_error?'Progress unavailable':a.status==='in_progress'?'Member has not submitted yet':'Progress not available';
   const statusLabel=isAwarded?'Result awarded':a.status==='in_progress'?'In progress':p?.ready_to_award?'Ready to award':a.status==='submitted'?'Awaiting marking':a.status||'Attempt';
   const resultLine=isAwarded?`${esc(a.score??'—')} / ${esc(a.total_points??'—')}${a.percentage!=null?` · ${esc(a.percentage)}%`:''}`:a.score==null?'Not yet awarded':`${esc(a.score)} / ${esc(a.total_points??'—')} · awaiting award`;
   const answers=responses.map((r,i)=>{
    const chosen=asRows(r.selected_options).map(x=>x.option_text).filter(Boolean).join(', '),matching=asRows(r.matching_answers).map(x=>`${x.left_item||''} → ${x.selected_right_item||'No match'}`).join(' · '),answer=r.text_answer||r.selected_answer||chosen||matching||'Unattempted';
    return `<div class="quiz-teacher-response"><div class="application-card-head"><b>Question ${i+1}: ${esc(r.question_text||r.question||'Question')}</b>${statusPill(r.marking_decision||'Not reviewed')}</div><p><b>Member response:</b> ${esc(answer)}</p><p><b>Available marks:</b> ${esc(r.points??'—')} · <b>Current marks:</b> ${esc(r.awarded_points??'Pending')}</p>${r.teacher_feedback?`<p><b>Feedback:</b> ${esc(r.teacher_feedback)}</p>`:''}</div>`;
   }).join('');
   return `<article class="application-card"><div class="application-card-head"><div><b>${esc(a.member_name||a.full_name||'Member')}</b><small>${esc(a.membership_number||'')} · Attempt ${esc(a.attempt_number||'—')}</small></div>${statusPill(statusLabel)}</div><p><b>Submitted:</b> ${esc(dateText(a.submitted_at))}</p><p><b>Marking progress:</b> ${progressLabel}</p><p><b>Result:</b> ${resultLine}${isAwarded&&a.passed!=null?` · ${a.passed?'Passed':'Not passed'}`:''}</p>${['submitted','graded'].includes(a.status)?`<div class="application-actions"><button class="btn btn-dark btn-small" type="button" data-open-marking="${esc(a.attempt_id)}">${isAwarded?'Review / correct marking':'Open marking workspace'}</button></div>`:''}<details class="quiz-submission-details"><summary>View submitted answers (${responses.length} questions)</summary>${answers||'<p class="muted">No response details returned.</p>'}</details></article>`;
  }).join('')}</div>`;
  target.querySelectorAll('[data-open-marking]').forEach(button=>button.addEventListener('click',()=>{
   const entry=states.find(x=>x.a.attempt_id===button.dataset.openMarking);
   if(entry)openQuizMarkingWorkspace(quizId,entry.a,!!entry.a.result_awarded_at);
  }));
  $('#exportQuizResultsCsv')?.addEventListener('click',()=>{
   const lines=[['Member','Membership number','Attempt','Status','Marking progress','Score','Total points','Percentage','Result awarded','Submitted','Question','Question type','Member answer','Decision','Marks awarded','Feedback'].map(quote).join(',')];
   states.forEach(({a,p})=>{const responses=asRows(a.responses);if(!responses.length)lines.push([a.member_name,a.membership_number,a.attempt_number,a.status,p?.marked_questions??'',a.score,a.total_points,a.percentage,a.result_awarded_at,a.submitted_at,'','','','','',''].map(quote).join(','));responses.forEach(r=>lines.push([a.member_name,a.membership_number,a.attempt_number,a.status,p?.marked_questions??'',a.score,a.total_points,a.percentage,a.result_awarded_at,a.submitted_at,r.question_text||r.question,r.question_type,r.text_answer||r.selected_answer||asRows(r.selected_options).map(x=>x.option_text).join('; '),r.marking_decision,r.awarded_points,r.teacher_feedback].map(quote).join(',')));});
   const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='JUFRA-Quiz-Results.csv';a.click();URL.revokeObjectURL(url);
  });
 }catch(e){target.innerHTML=liveError(e.message||'Unable to load quiz submissions.');}
}
async function openQuizMarkingWorkspace(quizId,attempt,isAwarded=false){
 const responses=asRows(attempt.responses);if(!responses.length){notify('No question responses were returned for this submission.');return;}
 let current=0,saving=false,awarding=false,progress=null,passMark=null,auditRows=[],awardRows=[],historyError='';
 const loadAwardHistory=async()=>{
  const [auditResult,awardResult]=await Promise.all([
   supabaseClient.from('formation_quiz_marking_audit').select('id,response_id,question_id,leader_id,old_decision,new_decision,old_points,new_points,old_feedback,new_feedback,reason,created_at').eq('attempt_id',attempt.attempt_id).order('created_at',{ascending:false}),
   supabaseClient.from('formation_quiz_result_awards').select('id,award_version,score,total_points,percentage,pass_mark,passed,awarded_by,awarded_at,correction_reason').eq('attempt_id',attempt.attempt_id).order('award_version',{ascending:false})
  ]);
  if(auditResult.error)throw auditResult.error;if(awardResult.error)throw awardResult.error;
  auditRows=auditResult.data||[];awardRows=awardResult.data||[];historyError='';
 };
 try{const [pr,qz]=await Promise.all([jufraRpc('jufra_get_quiz_marking_progress',{p_attempt_id:attempt.attempt_id}),supabaseClient.from('formation_quizzes').select('pass_mark').eq('id',quizId).single()]);progress=pr;passMark=qz.data?.pass_mark??null;await loadAwardHistory();}catch(e){historyError=e.message||'Could not load audit history.';console.warn('Could not load award summary/history:',historyError);}
 const answerText=r=>{const chosen=asRows(r.selected_options).map(x=>x.option_text).filter(Boolean).join(', ');const matching=asRows(r.matching_answers).map(x=>`${x.left_item||''} → ${x.selected_right_item||'No match'}`).join(' · ');return r.text_answer||r.selected_answer||chosen||matching||'Unattempted';};
 const decisionLabel=d=>d==='correct'?'Correct':d==='wrong'?'Wrong':d==='unattempted'?'Unattempted':'Not reviewed';
 const render=()=>{
  const r=responses[current],decision=r.marking_decision||'',max=Number(r.points)||0;
  const nav=responses.map((x,i)=>`<button type="button" class="quiz-mark-nav ${x.marking_decision==='correct'?'is-correct':x.marking_decision==='wrong'?'is-wrong':x.marking_decision==='unattempted'?'is-unattempted':'is-pending'} ${i===current?'is-current':''}" data-mark-nav="${i}">${i+1}</button>`).join('');
  const questionById=Object.fromEntries(responses.map((x,i)=>[x.question_id||x.id,x.question_text||x.question||`Question ${i+1}`]));
  const awardHistory=awardRows.length?`<div class="quiz-history-list">${awardRows.map(a=>`<article class="quiz-history-item"><div class="application-card-head"><b>Result version ${esc(a.award_version)}</b>${statusPill(a.passed?'Passed':'Not passed')}</div><p><b>Score:</b> ${esc(a.score)} / ${esc(a.total_points)} · ${esc(a.percentage)}%</p><p><b>Awarded:</b> ${esc(dateText(a.awarded_at))}</p><p><b>Leader ID:</b> <code>${esc(a.awarded_by)}</code></p>${a.correction_reason?`<p><b>Correction reason:</b> ${esc(a.correction_reason)}</p>`:''}</article>`).join('')}</div>`:'<p class="muted">No result award versions recorded yet.</p>';
  const markingHistory=auditRows.length?`<div class="quiz-history-list">${auditRows.map(a=>`<article class="quiz-history-item"><div class="application-card-head"><b>${esc(questionById[a.question_id]||'Question marking')}</b><span>${esc(dateText(a.created_at))}</span></div><p><b>Decision:</b> ${esc(a.old_decision||'Not set')} → <b>${esc(a.new_decision)}</b> · <b>Marks:</b> ${esc(a.old_points??'—')} → ${esc(a.new_points)}</p><p><b>Leader ID:</b> <code>${esc(a.leader_id)}</code></p>${a.reason?`<p><b>Reason:</b> ${esc(a.reason)}</p>`:''}${a.new_feedback?`<p><b>Feedback:</b> ${esc(a.new_feedback)}</p>`:''}</article>`).join('')}</div>`:'<p class="muted">No marking changes recorded yet.</p>';
  openModal(`<div class="section-kicker">LEADERS BOARD · INDIVIDUAL MARKING</div><h2>${esc(attempt.member_name||attempt.full_name||'Member submission')}</h2><p class="muted">${esc(attempt.membership_number||'')} · Attempt ${esc(attempt.attempt_number||'—')} · ${isAwarded?'Awarded result — corrections are audited':'Result not yet awarded'}</p><div class="quiz-mark-progress"><b>Question ${current+1} of ${responses.length}</b><span>${responses.filter(x=>!!x.marking_decision).length} reviewed</span></div><nav class="quiz-mark-navigator" aria-label="Question navigation">${nav}</nav><article class="application-card quiz-mark-question"><div class="application-card-head"><b>Question ${current+1}</b>${statusPill(decisionLabel(decision))}</div><p class="quiz-mark-question-text">${esc(r.question_text||r.question||'Question text unavailable')}</p><div class="notice"><b>Member's submitted answer</b><p>${esc(answerText(r))}</p></div><p><b>Question type:</b> ${esc(String(r.question_type||'').replaceAll('_',' '))} · <b>Available marks:</b> ${esc(max)}</p><div class="field"><label for="markPoints">Marks awarded</label><input id="markPoints" type="number" min="0" max="${esc(max)}" step="0.01" value="${esc(r.awarded_points??(decision==='correct'?max:0))}"></div><div class="quiz-mark-decisions"><button type="button" class="btn ${decision==='correct'?'btn-gold':'btn-outline'}" data-mark-decision="correct">✓ Correct</button><button type="button" class="btn ${decision==='wrong'?'btn-dark':'btn-outline'}" data-mark-decision="wrong">✕ Wrong</button><button type="button" class="btn ${decision==='unattempted'?'btn-dark':'btn-outline'}" data-mark-decision="unattempted">— Unattempted</button></div><div class="field"><label for="markFeedback">Feedback (optional)</label><textarea id="markFeedback" rows="3" placeholder="Feedback for this answer…">${esc(r.teacher_feedback||'')}</textarea></div>${isAwarded?`<div class="field"><label for="markReason">Reason for correction (required)</label><textarea id="markReason" rows="2" placeholder="Explain why this awarded mark is being corrected…"></textarea></div>`:''}<div class="application-actions"><button type="button" class="btn btn-outline" id="markPrevious" ${current===0?'disabled':''}>← Previous</button><button type="button" class="btn btn-dark" id="saveMark">Save marking</button><button type="button" class="btn btn-outline" id="markNext" ${current===responses.length-1?'disabled':''}>Next →</button></div><p class="muted" id="markSaveStatus" role="status" aria-live="polite">Each saved decision is recorded in the marking audit.</p></article><article class="application-card quiz-award-panel"><div class="application-card-head"><b>Final result summary</b>${statusPill(isAwarded?'Awarded':'Not awarded')}</div><div class="stat-grid stat-grid-pro"><article class="stat stat-pro"><b>${esc(responses.reduce((n,x)=>n+(Number(x.awarded_points)||0),0))}</b><span>Marks awarded</span></article><article class="stat stat-pro"><b>${esc(responses.reduce((n,x)=>n+(Number(x.points)||0),0))}</b><span>Total available</span></article><article class="stat stat-pro"><b>${esc(progress?.marked_questions??responses.filter(x=>!!x.marking_decision).length)} / ${esc(progress?.total_questions??responses.length)}</b><span>Questions reviewed</span></article></div><p class="muted">${progress?.ready_to_award?'All questions have been reviewed. The final score and pass/fail decision will be calculated by Supabase.':`${esc(progress?.pending_questions??responses.filter(x=>!x.marking_decision).length)} question(s) still need a marking decision.`}${passMark!=null?` Pass mark: ${esc(passMark)}%.`:''}</p>${isAwarded?`<div class="notice">This result has already been awarded. Any new award will create a corrected version and requires a reason.</div><div class="field"><label for="awardCorrectionReason">Reason for corrected result</label><textarea id="awardCorrectionReason" rows="2" placeholder="Explain why the awarded result is being corrected…"></textarea></div>`:''}<div class="application-actions"><button type="button" class="btn btn-gold" id="awardQuizResult" ${progress?.ready_to_award?'':'disabled'}>${isAwarded?'Confirm corrected result':'Award final result'}</button></div><p class="muted" id="awardStatus" role="status" aria-live="polite">${isAwarded?'A new award version will preserve the previous result.':'Awarding is enabled only after every question has a marking decision.'}</p></article><details class="quiz-submission-details quiz-audit-details" open><summary>Result award history (${awardRows.length} versions)</summary>${awardHistory}</details><details class="quiz-submission-details quiz-audit-details"><summary>Marking correction audit (${auditRows.length} changes)</summary>${markingHistory}</details>${historyError?`<p class="muted">Audit history could not be loaded: ${esc(historyError)}</p>`:''}<div class="application-actions"><button type="button" class="btn btn-outline" id="closeMarkWorkspace">Return to submissions</button></div>`);
  document.querySelectorAll('[data-mark-nav]').forEach(b=>b.onclick=()=>{current=Number(b.dataset.markNav);render();});
  $('#markPrevious')?.addEventListener('click',()=>{current=Math.max(0,current-1);render();});
  $('#markNext')?.addEventListener('click',()=>{current=Math.min(responses.length-1,current+1);render();});
  $('#closeMarkWorkspace')?.addEventListener('click',()=>{closeModal();loadTeacherQuizResults(quizId);});
  document.querySelectorAll('[data-mark-decision]').forEach(b=>b.addEventListener('click',()=>{
   const d=b.dataset.markDecision;const points=$('#markPoints');if(d==='correct'&&(!points.value||Number(points.value)===0))points.value=max;if(d!=='correct')points.value='0';
   responses[current].__pendingDecision=d;document.querySelectorAll('[data-mark-decision]').forEach(x=>x.classList.toggle('btn-gold',x.dataset.markDecision===d));$('#saveMark')?.click();
  }));
  $('#saveMark')?.addEventListener('click',async()=>{
   if(saving)return;const d=r.__pendingDecision||r.marking_decision;if(!d){notify('Choose Correct, Wrong or Unattempted before saving.');return;}
   const points=Number($('#markPoints').value),feedback=$('#markFeedback').value.trim()||null,reason=$('#markReason')?.value.trim()||null;
   if(!Number.isFinite(points)||points<0||points>max){notify(`Enter a mark between 0 and ${max}.`);return;}
   if(d!=='correct'&&points!==0){notify('Wrong and Unattempted answers must receive zero marks.');return;}
   if(isAwarded&&!reason){notify('Enter the reason for correcting this awarded result.');return;}
   saving=true;const btn=$('#saveMark');btn.disabled=true;$('#markSaveStatus').textContent='Saving marking…';
   try{await jufraRpc('jufra_mark_quiz_response',{p_response_id:r.id,p_decision:d,p_awarded_points:points,p_feedback:feedback,p_reason:reason});r.marking_decision=d;r.awarded_points=points;r.teacher_feedback=feedback;r.marking_reason=reason;r.__pendingDecision=null;progress=await jufraRpc('jufra_get_quiz_marking_progress',{p_attempt_id:attempt.attempt_id});await loadAwardHistory();notify('Mark saved and audit recorded.');render();}
   catch(e){$('#markSaveStatus').textContent=e.message||'Could not save marking.';notify(e.message||'Could not save marking.');}
   finally{saving=false;}
  });
  const awardButton=$('#awardQuizResult');
  if(awardButton)awardButton.onclick=async(event)=>{
   event.preventDefault();event.stopPropagation();
   if(awarding)return;
   const reason=$('#awardCorrectionReason')?.value.trim()||null;
   if(isAwarded&&!reason){notify('Enter a reason before confirming a corrected result.');return;}
   awarding=true;awardButton.disabled=true;
   const status=$('#awardStatus');if(status)status.textContent='Award button received. Checking marking completeness…';
   try{
    progress=await jufraRpc('jufra_get_quiz_marking_progress',{p_attempt_id:attempt.attempt_id});
    if(!progress?.ready_to_award){const msg=`${progress?.pending_questions??'Some'} question(s) still need a marking decision. Nothing has been awarded.`;if($('#awardStatus'))$('#awardStatus').textContent=msg;notify('Complete marking every question before awarding the result.');awardButton.disabled=false;return;}
    if($('#awardStatus'))$('#awardStatus').textContent='All questions reviewed. Saving the official result…';
    const award=await jufraRpc('jufra_award_quiz_result',{p_attempt_id:attempt.attempt_id,p_correction_reason:reason});
    isAwarded=true;Object.assign(attempt,typeof award==='object'&&award?award:{});
    const {data:updated,error}=await supabaseClient.from('formation_quiz_attempts').select('score,total_points,result_awarded_at,result_awarded_by,status').eq('id',attempt.attempt_id).single();
    if(error)throw error;if(updated)Object.assign(attempt,updated);
    progress=await jufraRpc('jufra_get_quiz_marking_progress',{p_attempt_id:attempt.attempt_id});await loadAwardHistory();
    notify('Final result awarded successfully.');render();
   }catch(e){const msg=e?.message||'Unable to award this result.';if($('#awardStatus'))$('#awardStatus').textContent=msg;notify(msg);if($('#awardQuizResult'))$('#awardQuizResult').disabled=false;}
   finally{awarding=false;}
  };
 };
 render();
}

async function startMemberQuiz(quizId){try{const {data:quiz,error:quizError}=await supabaseClient.from('formation_quizzes').select('id,title,time_limit_minutes,shuffle_questions,shuffle_options,show_results,allow_answer_review,pass_mark').eq('id',quizId).single();if(quizError)throw quizError;const started=await jufraRpc('jufra_start_quiz',{p_quiz_id:quizId});const attempt=Array.isArray(started)?started[0]:started;const attemptId=attempt.attempt_id||attempt.id;if(!attempt.started_at){const {data:attemptRow,error:attemptError}=await supabaseClient.from('formation_quiz_attempts').select('started_at').eq('id',attemptId).single();if(!attemptError&&attemptRow)attempt.started_at=attemptRow.started_at;}const payload=await jufraRpc('jufra_get_quiz_questions',{p_quiz_id:quizId});let questions=asRows(payload);if(!questions.length)throw new Error('No questions were returned for this quiz.');const shuffle=(items)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};if(quiz.shuffle_questions)questions=shuffle(questions);if(quiz.shuffle_options)questions=questions.map(q=>({...q,options:Array.isArray(q.options)?shuffle(q.options):q.options,matching_items:Array.isArray(q.matching_items)?shuffle(q.matching_items):q.matching_items}));attempt.quiz_time_limit_minutes=quiz.time_limit_minutes;attempt.quiz_show_results=quiz.show_results;attempt.quiz_allow_answer_review=quiz.allow_answer_review;attempt.quiz_pass_mark=quiz.pass_mark;let saved=[];try{const {data,error}=await supabaseClient.from('formation_quiz_responses').select('id,question_id,selected_option_id,text_answer').eq('attempt_id',attemptId);if(error)throw error;saved=data||[];if(saved.length){const ids=saved.map(x=>x.id);const {data:chosen,error:chosenError}=await supabaseClient.from('formation_quiz_response_options').select('response_id,option_id').in('response_id',ids);if(chosenError)throw chosenError;saved.forEach(r=>r.selected_option_ids=(chosen||[]).filter(x=>x.response_id===r.id).map(x=>x.option_id));}}catch(loadError){console.warn('Could not restore saved quiz answers:',loadError.message||loadError);}renderMemberQuizTaking(quizId,attempt,questions,saved);}catch(e){notify(e.message||'Unable to start this quiz.');}}
function renderMemberQuizTaking(quizId,attempt,questions,savedResponses=[]){
 const attemptId=attempt.attempt_id||attempt.id;const startedAt=attempt.started_at?new Date(attempt.started_at).getTime():null;const durationMs=Number(attempt.quiz_time_limit_minutes)>0?Number(attempt.quiz_time_limit_minutes)*60000:0;let deadline=attempt.deadline?new Date(attempt.deadline).getTime():(startedAt&&durationMs?startedAt+durationMs:null);let current=0,saveQueue=Promise.resolve(),saveFailed=false,submitting=false,timedOut=false;
 const savedByQuestion=new Map(savedResponses.map(x=>[x.question_id,x]));
 const controlsFor=q=>{const opts=asRows(q.options),saved=savedByQuestion.get(q.id)||{};let control='';if(['multiple_choice','true_false','picture_based'].includes(q.question_type))control=opts.map(o=>`<label class="check-row"><input type="radio" name="q-${esc(q.id)}" value="${esc(o.id)}" ${saved.selected_option_id===o.id?'checked':''}> ${esc(o.option_text)}</label>`).join('');else if(q.question_type==='multiple_answer'){const chosen=saved.selected_option_ids||[];control=opts.map(o=>`<label class="check-row"><input type="checkbox" name="q-${esc(q.id)}" value="${esc(o.id)}" ${chosen.includes(o.id)?'checked':''}> ${esc(o.option_text)}</label>`).join('');}else if(q.question_type==='matching'){const left=asRows(q.matching_items).filter(x=>x.item_side==='left'),right=asRows(q.matching_items).filter(x=>x.item_side==='right');control=left.map(l=>`<div class="field"><label>${esc(l.item_text)}</label><select name="match-${esc(q.id)}-${esc(l.id)}"><option value="">Choose match…</option>${right.map(r=>`<option value="${esc(r.id)}">${esc(r.item_text)}</option>`).join('')}</select></div>`).join('');}else control=`<div class="field"><label>Your answer</label><textarea name="q-${esc(q.id)}" rows="${q.question_type==='short_answer'?4:2}">${esc(saved.text_answer||'')}</textarea></div>`;return control;};
 openModal(`<div class="section-kicker">JUFRA FORMATION ASSESSMENT</div><h2>Quiz in progress</h2><p class="muted">Your answers save automatically as soon as you answer. You can move between questions and return to an unfinished attempt.</p><div id="quizCountdown" class="notice" ${deadline?'':'hidden'}></div><div class="quiz-save-status" id="quizSaveStatus" role="status" aria-live="polite">Preparing your quiz…</div><div class="quiz-progress"><div><b id="quizQuestionCount">Question 1 of ${questions.length}</b><span id="quizAnsweredCount">0 of ${questions.length} answered</span></div><div class="quiz-progress-track"><span id="quizProgressFill"></span></div></div><nav class="quiz-question-nav" id="quizQuestionNav" aria-label="Question navigation">${questions.map((q,i)=>`<button type="button" data-question-index="${i}" aria-label="Go to question ${i+1}">${i+1}</button>`).join('')}</nav><form id="memberQuizForm"><div id="quizQuestionPages">${questions.map((q,i)=>`<article class="application-card quiz-question-page" data-question-page="${i}" ${i?'hidden':''}><div class="application-card-head"><b>Question ${i+1}</b>${statusPill((q.points||1)+' points')}</div><p>${esc(q.question_text)}</p>${q.image_storage_path?`<p class="muted">Picture question: ${esc(q.image_caption||'Refer to the attached picture.')}</p>`:''}${controlsFor(q)}</article>`).join('')}</div><div class="quiz-navigation-actions"><button class="btn btn-outline" type="button" id="quizPrevious" disabled>← Previous</button><button class="btn btn-dark" type="button" id="quizNext">Next →</button><button class="btn btn-gold" type="submit" id="quizSubmit" hidden>Submit quiz</button></div></form>`);
 const form=$('#memberQuizForm'),status=$('#quizSaveStatus'),nav=$('#quizQuestionNav'),pages=[...document.querySelectorAll('[data-question-page]')],navButtons=[...nav.querySelectorAll('[data-question-index]')];
 
function collectAnswers() {
    return questions.map(q => {
        const fd = new FormData(form);
        const questionId = q.id || q.question_id;

        if (!questionId) {
            throw new Error('Quiz question is missing its ID.');
        }

        if (q.question_type === 'matching') {
            const matching_pairs = asRows(q.matching_items)
                .filter(x => x.item_side === 'left')
                .map(x => ({
                    left_item_id: x.id,
                    selected_right_item_id: fd.get(`match-${questionId}-${x.id}`)
                }))
                .filter(x => x.selected_right_item_id);

            return {
                question_id: questionId,
                matching_pairs
            };
        }

        if (q.question_type === 'multiple_answer') {
            return {
                question_id: questionId,
                selected_option_ids: fd.getAll(`q-${questionId}`)
            };
        }

        if (['multiple_choice', 'true_false', 'picture_based'].includes(q.question_type)) {
            const selected = form.querySelector(
                `input[name="q-${questionId}"]:checked`
            );

            return {
                question_id: questionId,
                selected_option_id: selected ? selected.value : null
            };
        }

        return {
            question_id: questionId,
            text_answer: fd.get(`q-${questionId}`) || ''
        };
    });
}


 const previous=$('#quizPrevious'),next=$('#quizNext'),submit=$('#quizSubmit'),count=$('#quizQuestionCount'),answered=$('#quizAnsweredCount'),fill=$('#quizProgressFill');
 const answerIsPresent=q=>{
   const id=q.id||q.question_id;
   if(q.question_type==='matching')return asRows(q.matching_items).some(x=>x.item_side==='left'&&form.querySelector(`[name="match-${id}-${x.id}"]`)?.value);
   if(q.question_type==='multiple_answer')return form.querySelectorAll(`input[name="q-${id}"]:checked`).length>0;
   if(['multiple_choice','true_false','picture_based'].includes(q.question_type))return !!form.querySelector(`input[name="q-${id}"]:checked`);
   return !!String(form.querySelector(`[name="q-${id}"]`)?.value||'').trim();
 };
 const updateProgress=()=>{
   const n=questions.filter(answerIsPresent).length;
   if(answered)answered.textContent=`${n} of ${questions.length} answered`;
   if(fill)fill.style.width=`${questions.length?100*n/questions.length:0}%`;
   navButtons.forEach((b,i)=>{b.classList.toggle('is-current',i===current);b.classList.toggle('is-answered',answerIsPresent(questions[i]));});
 };
 const showQuestion=index=>{
   current=Math.max(0,Math.min(questions.length-1,index));
   pages.forEach((page,i)=>{page.hidden=i!==current;});
   if(count)count.textContent=`Question ${current+1} of ${questions.length}`;
   if(previous)previous.disabled=current===0;
   if(next)next.hidden=current===questions.length-1;
   if(submit)submit.hidden=current!==questions.length-1;
   updateProgress();
 };
 const setSaveStatus=(message,kind='')=>{if(!status)return;status.textContent=message;status.classList.toggle('is-saved',kind==='saved');status.classList.toggle('is-error',kind==='error');};
 const saveNow=()=>{
   const answers=collectAnswers();
   saveQueue=saveQueue.catch(()=>{}).then(async()=>{
     setSaveStatus('Saving your answers…');
     await jufraRpc('jufra_save_quiz_answers',{p_attempt_id:attemptId,p_answers:answers});
     saveFailed=false;setSaveStatus('All answers saved.','saved');updateProgress();
   }).catch(err=>{saveFailed=true;setSaveStatus(`Save failed: ${err.message||'Please try again.'}`,'error');throw err;});
   return saveQueue;
 };
 let saveTimer=null;
 const queueSave=()=>{
   updateProgress();setSaveStatus('Saving changes…');
   if(saveTimer)clearTimeout(saveTimer);
   saveTimer=setTimeout(()=>{saveNow().catch(()=>{});},450);
 };
 form.addEventListener('input',queueSave);
 form.addEventListener('change',queueSave);
 previous?.addEventListener('click',async()=>{try{if(saveTimer){clearTimeout(saveTimer);saveTimer=null;}await saveNow();showQuestion(current-1);}catch(e){notify(e.message||'Your answer could not be saved. Please try again.');}});
 next?.addEventListener('click',async()=>{try{if(saveTimer){clearTimeout(saveTimer);saveTimer=null;}await saveNow();showQuestion(current+1);}catch(e){notify(e.message||'Your answer could not be saved. Please try again.');}});
 navButtons.forEach((button,i)=>button.addEventListener('click',async()=>{try{if(saveTimer){clearTimeout(saveTimer);saveTimer=null;}await saveNow();showQuestion(i);}catch(e){notify(e.message||'Your answer could not be saved. Please try again.');}}));
 form.addEventListener('submit',async e=>{
   e.preventDefault();if(submitting)return;
   submitting=true;if(saveTimer){clearTimeout(saveTimer);saveTimer=null;}
   if(submit){submit.disabled=true;submit.textContent='Submitting…';}
   if(next)next.disabled=true;if(previous)previous.disabled=true;
   try{
     // Once the deadline has passed, the save RPC correctly rejects new writes.
     // Wait for any already-queued autosave, then finalize the attempt directly.
     const deadlinePassed=timedOut||(deadline&&Date.now()>=deadline);
     if(deadlinePassed){
       timedOut=true;
       await saveQueue.catch(()=>{});
     }else{
       await saveNow();
     }
     const result=await jufraRpc('jufra_submit_quiz',{p_attempt_id:attemptId});
     if(timerId)clearInterval(timerId);
     closeModal();const r=Array.isArray(result)?result[0]:result;
     openModal(`<div class="section-kicker">ASSESSMENT SUBMITTED</div><h2>Thank you for completing the quiz.</h2><p>${r?.pending_manual?'Your written answers are awaiting teacher marking.':'Your quiz has been submitted and graded.'}</p><p><b>Status:</b> ${esc(r?.status||'Submitted')}</p><button class="btn btn-dark" id="closeQuizDone">Close</button>`);
     $('#closeQuizDone').onclick=()=>{closeModal();loadPortalPage('member','My Quizzes');};
   }catch(err){submitting=false;notify(err.message||'The quiz could not be submitted.');if(submit){submit.disabled=false;submit.textContent='Submit quiz';}if(next)next.disabled=false;showQuestion(current);}
 });
 let timerId=null;const countdown=$('#quizCountdown');
 const updateTimer=()=>{if(!deadline||!countdown)return;const left=Math.max(0,deadline-Date.now());countdown.textContent=`Time remaining: ${Math.floor(left/60000)}:${String(Math.floor(left%60000/1000)).padStart(2,'0')}`;if(left<=0&&!submitting){timedOut=true;if(timerId)clearInterval(timerId);showQuestion(questions.length-1);form.requestSubmit();}};
 if(deadline){updateTimer();timerId=setInterval(updateTimer,1000);}
 showQuestion(0);setSaveStatus('Ready — your answers will save automatically.','saved');
}
function wireMeetingRecords(role){
  if(!['minister','vice','secretary'].includes(role))return;
  $('#meetingCreate')?.addEventListener('click',()=>openMeetingEditor());
  $('#meetingCreateEmpty')?.addEventListener('click',()=>openMeetingEditor());
  $('#meetingRefresh')?.addEventListener('click',()=>loadPortalPage(role,'Meeting Records'));
  document.querySelectorAll('[data-meeting-edit]').forEach(b=>b.addEventListener('click',async()=>{try{const rows=await dbRows('executive_meetings','id,title,description,meeting_type,location,starts_at,ends_at,status',q=>q.eq('id',b.dataset.meetingEdit).limit(1));if(rows[0])openMeetingEditor(rows[0]);}catch(err){notify(err.message||'Could not open this meeting.');}}));
  document.querySelectorAll('[data-meeting-record]').forEach(b=>b.addEventListener('click',()=>openMeetingRecordEditor(b.dataset.meetingRecord).catch(err=>notify(err.message||'Could not open the meeting record.'))));
}
function wireAttendanceReports(){
 const host=$('#attendanceReportData');if(!host)return;
 let records=[];try{records=JSON.parse(host.getAttribute('data-records')||'[]');}catch(e){notify('The attendance report data could not be read.');return;}
 const $id=id=>document.getElementById(id);
 const period=$id('attendanceReportPeriod'),start=$id('attendanceReportStart'),end=$id('attendanceReportEnd'),stage=$id('attendanceReportStage'),session=$id('attendanceReportSession');
 const pad=n=>String(n).padStart(2,'0');
 const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
 const dateFor=(value)=>{const d=new Date(`${value}T00:00:00`);return Number.isNaN(d.getTime())?null:d;};
 const setRange=()=>{const now=new Date();let a=null,b=null;const key=period.value;if(key==='daily'){a=new Date(now.getFullYear(),now.getMonth(),now.getDate());b=new Date(a);}else if(key==='weekly'){const day=(now.getDay()+6)%7;a=new Date(now.getFullYear(),now.getMonth(),now.getDate()-day);b=new Date(a);b.setDate(a.getDate()+6);}else if(key==='monthly'){a=new Date(now.getFullYear(),now.getMonth(),1);b=new Date(now.getFullYear(),now.getMonth()+1,0);}else if(key==='annual'){a=new Date(now.getFullYear(),0,1);b=new Date(now.getFullYear(),11,31);}else if(key==='custom'){return;}if(a&&b){start.value=iso(a);end.value=iso(b);}else{start.value='';end.value='';}};
 const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
 const statusName=v=>({present:'Present',absent:'Absent',excused:'Excused',late:'Late'})[v]||String(v||'Unmarked');
 let current=[];
 const render=()=>{
  const from=start.value,to=end.value,stageValue=stage.value,sessionValue=session.value;
  current=records.filter(r=>(!from||r.date>=from)&&(!to||r.date<=to)&&(!stageValue||r.stage===stageValue)&&(!sessionValue||r.session_id===sessionValue)).sort((a,b)=>String(b.date).localeCompare(String(a.date))||a.member.localeCompare(b.member));
  const count=k=>current.filter(x=>x.status===k).length,total=current.length,attended=count('present')+count('late'),rate=total?Math.round(attended/total*100):0;
  const set=(id,v)=>{const el=$id(id);if(el)el.textContent=String(v);};
  set('attendanceReportTotal',total);set('attendanceReportPresent',count('present'));set('attendanceReportAbsent',count('absent'));set('attendanceReportExcused',count('excused'));set('attendanceReportLate',count('late'));set('attendanceReportRate',rate+'%');
  set('attendanceReportRange',from||to?`${from||'Earliest'} to ${to||'Latest'}`:'All available dates');set('attendanceReportCount',`${total} records · ${new Set(current.map(x=>x.member_id)).size} members · ${new Set(current.map(x=>x.session_id).filter(Boolean)).size} sessions`);
  const months={};current.forEach(x=>{const k=x.date.slice(0,7);months[k]??={total:0,attended:0};months[k].total++;if(['present','late'].includes(x.status))months[k].attended++;});
  const trend=Object.entries(months).sort((a,b)=>a[0].localeCompare(b[0])).slice(-12);
  const bars=(items,labeler)=>items.length?items.map(([key,v])=>{const pct=v.total?Math.round(v.attended/v.total*100):0;return `<div class="attendance-report-bar-row"><div><b>${esc(labeler(key))}</b><strong>${pct}%</strong></div><div class="attendance-report-track"><span style="width:${pct}%"></span></div><small>${v.attended} attended · ${v.total} recorded</small></div>`;}).join(''):'<p class="muted">No attendance data for these filters.</p>';
  $id('attendanceReportTrend').innerHTML=bars(trend,k=>{const [y,m]=k.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString(undefined,{month:'short',year:'numeric'});});
  const groups={};current.forEach(x=>{groups[x.stage]??={total:0,attended:0};groups[x.stage].total++;if(['present','late'].includes(x.status))groups[x.stage].attended++;});
  $id('attendanceReportStages').innerHTML=bars(Object.entries(groups).sort((a,b)=>a[0].localeCompare(b[0])),k=>k);
  const people={};current.forEach(x=>{people[x.member_id]??={name:x.member,stage:x.stage,total:0,attended:0};people[x.member_id].total++;if(['present','late'].includes(x.status))people[x.member_id].attended++;});
  const low=Object.values(people).filter(x=>x.total>=3&&x.attended/x.total<.75).sort((a,b)=>(a.attended/a.total)-(b.attended/b.total));
  set('attendanceReportLowCount',`${low.length} members`);
  $id('attendanceReportLow').innerHTML=low.length?`<div class="table-wrap"><table><thead><tr><th>Member</th><th>Stage</th><th>Attendance</th><th>Recorded sessions</th></tr></thead><tbody>${low.map(x=>`<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.stage)}</td><td><span class="attendance-report-low-rate">${Math.round(x.attended/x.total*100)}%</span></td><td>${x.attended} / ${x.total}</td></tr>`).join('')}</tbody></table></div>`:'<p class="muted">No members fall below the 75% follow-up threshold in this report period.</p>';
  $id('attendanceReportRows').innerHTML=current.length?current.map(x=>`<tr><td><b>${esc(x.member)}</b><small class="muted">${esc(x.membership_number||'')}</small></td><td>${esc(x.stage)}</td><td>${esc(x.session)}</td><td>${esc(x.date)}</td><td>${statusPill(statusName(x.status))}</td><td>${esc(x.remarks||'—')}</td></tr>`).join(''):'<tr><td colspan="6"><div class="empty-applications"><b>No records match these filters</b><p>Try a different period, formation stage or session.</p></div></td></tr>';
  set('attendanceReportFoot',`Showing ${current.length} attendance records. Pending members without an attendance record are not included in the percentage.`);
 };
 period?.addEventListener('change',()=>{const custom=period.value==='custom';start.disabled=!custom;end.disabled=!custom;if(!custom)setRange();render();});
 [start,end,stage,session].forEach(el=>el?.addEventListener('change',render));
 $id('attendanceReportRefresh')?.addEventListener('click',()=>loadPortalPage(authenticatedPortalRole,'Attendance Reports'));
 $id('attendanceReportCsv')?.addEventListener('click',()=>{const rows=[['Member','Membership number','Formation stage','Meeting','Date','Attendance','Remarks'],...current.map(x=>[x.member,x.membership_number,x.stage,x.session,x.date,statusName(x.status),x.remarks])];const csv='\ufeff'+rows.map(r=>r.map(quote).join(',')).join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='JUFRA-Attendance-Report.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);});
 $id('attendanceReportPdf')?.addEventListener('click',()=>{const w=window.open('','_blank');if(!w){notify('Allow pop-ups to print or save the report as PDF.');return;}const rows=current.map(x=>`<tr><td>${esc(x.member)}</td><td>${esc(x.stage)}</td><td>${esc(x.session)}</td><td>${esc(x.date)}</td><td>${esc(statusName(x.status))}</td><td>${esc(x.remarks||'—')}</td></tr>`).join('');w.document.write(`<!doctype html><html><head><title>JUFRA Attendance Report</title><style>body{font:12px Arial,sans-serif;padding:22px;color:#203b2d}h1{font-size:20px}p{color:#52685a}table{border-collapse:collapse;width:100%;margin-top:18px}th,td{border:1px solid #ccd5cc;padding:7px;text-align:left}th{background:#edf3ec} @media print{body{padding:0}}</style></head><body><h1>St. Mark Parish · JUFRA Manyama</h1><h2>Attendance Report</h2><p>${esc($id('attendanceReportRange').textContent)} · ${current.length} records · Attendance rate ${esc($id('attendanceReportRate').textContent)}</p><p>Present: ${esc($id('attendanceReportPresent').textContent)} · Absent: ${esc($id('attendanceReportAbsent').textContent)} · Excused: ${esc($id('attendanceReportExcused').textContent)} · Late: ${esc($id('attendanceReportLate').textContent)}</p><table><thead><tr><th>Member</th><th>Stage</th><th>Meeting</th><th>Date</th><th>Status</th><th>Remarks</th></tr></thead><tbody>${rows}</tbody></table></body></html>`);w.document.close();w.focus();w.print();});
 if(period){setRange();start.disabled=true;end.disabled=true;}render();
}
function wireLivePanel(role,page){if(page==='Attendance Reports'){wireAttendanceReports();}if(page==='Attendance Audit'){$('#attendanceAuditRefresh')?.addEventListener('click',()=>loadPortalPage(authenticatedPortalRole,'Attendance Audit'));}if(page==='My Attendance'){const apply=()=>{const month=$('#memberAttendanceMonth')?.value||'',session=$('#memberAttendanceSession')?.value||'',all=[...document.querySelectorAll('[data-member-attendance-row]')];let shown=0;all.forEach(r=>{const visible=(!month||r.dataset.attendanceMonth===month)&&(!session||r.dataset.attendanceSession===session);r.hidden=!visible;if(visible)shown++;});const count=$('#memberAttendanceFilterCount');if(count)count.textContent=`Showing ${shown} of ${all.length} records`;};$('#memberAttendanceMonth')?.addEventListener('change',apply);$('#memberAttendanceSession')?.addEventListener('change',apply);}if(page==='Meeting Records'){wireMeetingRecords(role);}if(page==='Community Gallery'){$('#jufraGalleryUpload')?.addEventListener('submit',async e=>{e.preventDefault();const file=$('#jufraGalleryFile')?.files?.[0];if(!file)return; if(file.size>8*1024*1024){notify('Choose a photo smaller than 8 MB.');return;}if(!['image/jpeg','image/png','image/webp'].includes(file.type)){notify('Choose a JPG, PNG or WebP photograph.');return;}const btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Uploading…';try{const path=`${currentPortalUser.id}/gallery/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const {error:uploadError}=await supabaseClient.storage.from('jufra-community-gallery').upload(path,file,{contentType:file.type,upsert:false});if(uploadError)throw uploadError;const {error}=await supabaseClient.from('jufra_gallery_photos').insert({uploaded_by:currentPortalUser.id,image_path:path,caption:$('#jufraGalleryCaption').value.trim()||null,is_published:true});if(error){await supabaseClient.storage.from('jufra-community-gallery').remove([path]);throw error;}notify('Photograph added to the Community Gallery.');await loadPortalPage(role,'Community Gallery');}catch(err){notify(err.message||'The photograph could not be uploaded.');btn.disabled=false;btn.textContent='＋ Upload to Community Gallery';}});}wireLivePanelBase(role,page);if(page==='Attendance'||page==='Attendance Audit'||page==='AI Quiz Generator'||page==='Quiz Results'||page==='Quiz Leaderboards'||page==='Quiz Management'||page==='Formation Programmes'){document.querySelectorAll('[data-teacher-action]').forEach(b=>b.onclick=()=>openTeacherAction(role,b.dataset.teacherAction));}if(page==='Quiz Management'){
 document.querySelectorAll('[data-quiz-edit]').forEach(b=>b.onclick=()=>openQuizEditor(role,b.dataset.quizEdit));
 document.querySelectorAll('[data-quiz-results]').forEach(b=>b.onclick=()=>{loadPortalPage(role,'Quiz Results').then(()=>{const select=$('#teacherQuizSelect');if(select){select.value=b.dataset.quizResults;select.dispatchEvent(new Event('change'));}});});
 document.querySelectorAll('[data-quiz-toggle]').forEach(b=>b.onclick=async()=>{const id=b.dataset.quizToggle,next=b.dataset.nextStatus;if(!confirm(`${next==='published'?'Publish':'Unpublish'} this quiz?`))return;b.disabled=true;try{const {error}=await supabaseClient.from('formation_quizzes').update({status:next}).eq('id',id);if(error)throw error;notify(next==='published'?'Quiz published.':'Quiz unpublished.');await loadPortalPage(role,'Quiz Management');}catch(e){notify(e.message||'Quiz status could not be updated.');b.disabled=false;}});
 }
 if(page==='Quiz Results'){$('#teacherQuizSelect')?.addEventListener('change',e=>{if(e.target.value)loadTeacherQuizResults(e.target.value);else $('#teacherQuizResultList').innerHTML='';});}if(page==='Quiz Leaderboards'||page==='Competition Leaderboard'){$('#jufraLeaderboardQuiz')?.addEventListener('change',e=>{if(e.target.value)loadJufraQuizLeaderboard(e.target.value);else $('#jufraLeaderboardResults').innerHTML='';});}if(page==='My Quizzes')document.querySelectorAll('[data-member-start-quiz]').forEach(b=>b.onclick=()=>startMemberQuiz(b.dataset.memberStartQuiz));if(page==='My Results')document.querySelectorAll('[data-member-retake]').forEach(b=>b.onclick=async()=>{const quizId=b.dataset.memberRetake;b.disabled=true;b.textContent='Starting…';try{await startMemberQuiz(quizId);}finally{b.disabled=false;b.textContent='Retake Quiz';}});if(page==='My Formation')document.querySelectorAll('[data-member-lesson]').forEach(b=>b.onclick=()=>openMemberLesson(b.dataset.memberLesson));if(page==='Learning Materials'&&role==='member')document.querySelectorAll('[data-member-resource]').forEach(b=>b.onclick=()=>openMemberResource(b.dataset.memberResource).catch(e=>notify(e.message||'Could not open resource.')));document.querySelectorAll('[data-grade-response]').forEach(b=>b.onclick=async()=>{const id=b.dataset.gradeResponse;const points=Number($('#grade-'+id)?.value);const feedback=$('#feedback-'+id)?.value||null;if(!Number.isFinite(points)||points<0){notify('Enter a valid mark.');return;}b.disabled=true;try{await jufraRpc('jufra_grade_quiz_response',{p_response_id:id,p_awarded_points:points,p_teacher_feedback:feedback});notify('Mark saved.');const q=$('#teacherQuizSelect')?.value;if(q)await loadTeacherQuizResults(q);}catch(e){notify(e.message||'Could not save the mark.');b.disabled=false;}});}


/* JUFRA community: real-time channels, reactions, replies, media and 24-hour stories. */
window.__jufraSentChatColor=localStorage.getItem('jufraSentChatColor')||'#e9d39b';window.__jufraReceivedChatColor=localStorage.getItem('jufraReceivedChatColor')||'#dce8df';document.documentElement.style.setProperty('--jufra-chat-sent-color',window.__jufraSentChatColor);document.documentElement.style.setProperty('--jufra-chat-received-color',window.__jufraReceivedChatColor);
const JUFRA_CHAT_EMOJIS=['👍','❤️','😂','🙏','🎉'];
try{window.__jufraPrivateSoundEnabled=localStorage.getItem('jufraPrivateSoundEnabled')==='1';}catch(_){window.__jufraPrivateSoundEnabled=false;}
try{window.__jufraChatSoundEnabled=localStorage.getItem('jufraChatSoundEnabled')==='1';}catch(e){window.__jufraChatSoundEnabled=false;}
const JUFRA_COMMUNITY_BUCKET='jufra-community-media';
function initials(value){return String(value||'J').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();}
function communityError(message){return `<div class="notice">${safeText(message||'This community feature is unavailable. Apply the community database migration and try again.')}</div>`;}
async function signedCommunityUrl(path){if(!path)return '';const {data,error}=await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).createSignedUrl(path,3600);if(error)throw error;return data?.signedUrl||'';}
async function communityProfiles(ids){const unique=[...new Set((ids||[]).filter(Boolean))];if(!unique.length)return [];const {data,error}=await supabaseClient.rpc('jufra_get_community_profiles',{p_user_ids:unique});if(error)throw error;return Array.isArray(data)?data:[];}
function jufraFormatAudioTime(seconds){const n=Math.max(0,Math.floor(Number(seconds)||0));return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}
async function jufraCreateTrimmedMusic(file,startSeconds,endSeconds){
 const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)throw new Error('Audio trimming is not supported in this browser. Please use a recent Chrome, Edge or Safari browser.');
 const context=new AudioCtx();try{const bytes=await file.arrayBuffer(),decoded=await context.decodeAudioData(bytes.slice(0));const start=Math.max(0,Math.min(decoded.duration-0.1,Number(startSeconds)||0)),end=Math.max(start+0.1,Math.min(decoded.duration,Number(endSeconds)||decoded.duration));if(end-start>30.05)throw new Error('Choose a music section no longer than 30 seconds.');const rate=decoded.sampleRate,first=Math.floor(start*rate),last=Math.min(decoded.length,Math.floor(end*rate)),frames=last-first,channels=decoded.numberOfChannels;const buffer=new ArrayBuffer(44+frames*channels*2),view=new DataView(buffer);const write=(offset,str)=>{for(let i=0;i<str.length;i++)view.setUint8(offset+i,str.charCodeAt(i));};write(0,'RIFF');view.setUint32(4,36+frames*channels*2,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);view.setUint32(24,rate,true);view.setUint32(28,rate*channels*2,true);view.setUint16(32,channels*2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,frames*channels*2,true);let offset=44;for(let i=0;i<frames;i++){for(let c=0;c<channels;c++){const sample=Math.max(-1,Math.min(1,decoded.getChannelData(c)[first+i]));view.setInt16(offset,sample<0?sample*32768:sample*32767,true);offset+=2;}}return new File([buffer],`${file.name.replace(/\.[^.]+$/,'')}-clip.wav`,{type:'audio/wav'});
 }finally{await context.close().catch(()=>{});}
}
async function renderJufraStatuses(role,user){
 if(!user?.id)return '<section class="panel"><p>Please sign in to view member statuses.</p></section>';
 try{
  const rows=await dbRows('jufra_member_statuses','id,author_id,status_text,caption,media_path,media_type,visibility,created_at,expires_at',q=>q.is('deleted_at',null).gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(100));
  const profiles=await communityProfiles(rows.map(x=>x.author_id));const byId=Object.fromEntries(profiles.map(x=>[x.id,x]));
  const views=rows.length?await dbRows('jufra_status_views','status_id,viewer_id,viewed_at',q=>q.in('status_id',rows.map(x=>x.id))):[];
  const mine=rows.filter(x=>x.author_id===user.id),others=rows.filter(x=>x.author_id!==user.id);
  const grouped=[...new Set(others.map(x=>x.author_id))].map(id=>({id,items:others.filter(x=>x.author_id===id)}));
  const storyCard=(id,items,isMine=false)=>{const person=byId[id]||{},latest=items[0],seen=items.every(x=>views.some(v=>v.status_id===x.id&&v.viewer_id===user.id));return `<button type="button" class="jufra-story-card" data-status-open="${latest.id}" aria-label="View status by ${safeText(person.full_name||'JUFRA member')}"><span class="jufra-story-ring ${seen?'is-seen':''}"><span>${safeText(initials(person.full_name))}</span></span><b>${isMine?'My status':safeText((person.full_name||'JUFRA Member').split(' ')[0])}</b><small>${items.length} update${items.length===1?'':'s'}</small></button>`;};
  const cards=`<div class="jufra-status-story-row"><div class="jufra-story-card-wrap"><button type="button" class="jufra-story-card jufra-my-story-add" data-status-mine-menu aria-label="Open My Status options"><span class="jufra-story-add-avatar">＋</span><b>My status</b><small>${mine.length?mine.length+' updates':'Add update'}</small></button></div>${grouped.map(g=>storyCard(g.id,g.items)).join('')}</div>`;
  return `<section class="jufra-status-panel"><div class="jufra-status-section-title"><h3>Recent updates</h3><span>${rows.length} active</span></div>${rows.length?cards:'<div class="jufra-gallery-empty"><span>◉</span><b>No active statuses yet</b></div>'}<div class="jufra-status-compose" id="jufraStatusComposeHidden" hidden><form id="jufraPublishStatus"><div class="field"><label for="jufraStatusText">What’s happening?</label><textarea id="jufraStatusText" maxlength="2000" rows="3" placeholder="Share a moment with the JUFRA family…"></textarea></div><div class="field"><label for="jufraStatusFile">Add a photo or short video</label><input id="jufraStatusFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"><small id="jufraStatusFileName" class="muted">Optional media · up to 10 MB</small><div id="jufraStatusPreview" class="jufra-status-preview" hidden></div><div id="jufraStatusPhotoEditor" class="jufra-status-photo-editor" hidden><div class="jufra-status-photo-tools"><b>Edit your photo</b><div class="jufra-photo-ratios" role="group" aria-label="Crop shape"><button type="button" data-status-ratio="free" class="is-active">Original</button><button type="button" data-status-ratio="9:16">9:16</button><button type="button" data-status-ratio="1:1">1:1</button><button type="button" data-status-ratio="16:9">16:9</button></div><button type="button" class="btn btn-outline btn-small" id="jufraStatusRotate">↻ Rotate</button><button type="button" class="btn btn-outline btn-small" id="jufraStatusManualCrop" aria-expanded="false">✂ Manual crop</button></div><div id="jufraManualCropControls" class="jufra-manual-crop-controls" hidden><b>Adjust your crop manually</b><label>Move crop left / right <input id="jufraCropX" type="range" min="0" max="80" value="0"></label><label>Move crop up / down <input id="jufraCropY" type="range" min="0" max="80" value="0"></label><label>Crop width <input id="jufraCropW" type="range" min="20" max="100" value="100"></label><label>Crop height <input id="jufraCropH" type="range" min="20" max="100" value="100"></label><small class="muted">Move the crop area and adjust its width and height. The preview updates as you adjust it.</small></div><small class="muted">Choose a crop shape, rotate, or use Manual crop to fine-tune the photo before publishing.</small></div></div><div class="field jufra-status-music-field" id="jufraStatusMusicField" hidden><label for="jufraStatusMusicFile">♫ Add music to your photo</label><input id="jufraStatusMusicFile" type="file" accept="audio/mpeg,audio/mp4,audio/aac,audio/ogg,audio/wav,audio/x-wav,audio/webm,.mp3,.m4a,.aac,.ogg,.wav"><small id="jufraStatusMusicName" class="muted">Choose a song · select a section up to 30 seconds · up to 10 MB</small><audio id="jufraStatusMusicPreview" controls hidden></audio><div id="jufraMusicCropControls" class="jufra-music-crop-controls" hidden><div class="jufra-music-crop-heading"><b>Trim your song</b><span id="jufraMusicCropLength">0:00 / 0:30</span></div><div class="jufra-crop-presets" role="group" aria-label="Clip length"><button type="button" data-crop-length="10">10 sec</button><button type="button" data-crop-length="15">15 sec</button><button type="button" data-crop-length="20">20 sec</button><button type="button" data-crop-length="30" class="is-active">30 sec</button></div><div class="jufra-wave-crop" id="jufraWaveCrop" role="group" aria-label="Song selection. Drag either end handle to trim or drag the highlighted section to move it."><div class="jufra-wave-bars" id="jufraWaveBars" aria-hidden="true"></div><div class="jufra-wave-selection" id="jufraWaveSelection"><button type="button" class="jufra-wave-handle is-left" data-crop-handle="start" aria-label="Move song start"></button><button type="button" class="jufra-wave-handle is-right" data-crop-handle="end" aria-label="Move song end"></button></div></div><div class="jufra-crop-times"><span id="jufraMusicCropStartLabel">0:00</span><b id="jufraMusicCropLength">30 sec selected</b><span id="jufraMusicCropEndLabel">0:30</span></div><input id="jufraMusicCropStart" type="range" min="0" max="0" step="0.1" value="0" aria-label="Song start" class="jufra-crop-accessible-range"><input id="jufraMusicCropEnd" type="range" min="0" max="30" step="0.1" value="30" aria-label="Song end" class="jufra-crop-accessible-range"><small class="muted">Drag either white handle to trim. Drag the green selection to move it through the song. Choose a preset clip length above.</small></div></div><button class="btn btn-primary" type="submit">Publish status</button></form></div></section>`;
 }catch(err){console.error('JUFRA statuses:',err);return `<section class="jufra-status-panel"><h2>Status</h2>${communityError(err.message||'Could not load member statuses.')}</section>`;}
}
async function openMyJufraStatuses(){
 try{
  const rows=await dbRows('jufra_member_statuses','id,status_text,caption,media_path,media_type,music_path,music_name,created_at,expires_at',q=>q.eq('author_id',currentPortalUser.id).is('deleted_at',null).gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}));
  const ids=rows.map(x=>x.id);const [views,reactions]=await Promise.all([ids.length?dbRows('jufra_status_views','status_id,viewer_id,viewed_at',q=>q.in('status_id',ids)):Promise.resolve([]),ids.length?dbRows('jufra_status_reactions','status_id,user_id,emoji,created_at',q=>q.in('status_id',ids)):Promise.resolve([])]);
  const media=await Promise.all(rows.map(async x=>{if(!x.media_path)return '';try{return await signedCommunityUrl(x.media_path);}catch(e){return '';}}));
  openModal(`<section class="jufra-my-status-page"><header class="jufra-my-status-page-head"><button type="button" class="btn btn-outline btn-small" id="jufraMyStatusBack">← Back to Status</button><div><span class="section-kicker">YOUR UPDATES</span><h2>My Status</h2><p class="muted">Manage your active stories, see viewers and reactions.</p></div><button type="button" class="btn btn-primary" id="jufraMyStatusAdd">＋ Add new</button></header>${rows.length?`<div class="jufra-my-status-list">${rows.map((x,i)=>`<article class="jufra-my-status-item"><button type="button" class="jufra-my-status-preview" data-my-status-open="${safeText(x.id)}">${media[i]?(x.media_type==='video'?'<span class="jufra-my-status-media-icon">▶</span>':`<img src="${safeText(media[i])}" alt="Status preview">`):'<span class="jufra-my-status-text-icon">Aa</span>'}</button><div class="jufra-my-status-copy"><b>${safeText((x.status_text||x.caption||'Media status').slice(0,90))}</b><small>${safeText(dateText(x.created_at))} · Expires ${safeText(dateText(x.expires_at))}</small><div class="jufra-my-status-stats"><span>◉ ${views.filter(v=>v.status_id===x.id).length} views</span><span>♡ ${reactions.filter(r=>r.status_id===x.id).length} reactions</span></div></div><button type="button" class="btn btn-outline btn-small" data-my-status-open="${safeText(x.id)}">View insights</button></article>`).join('')}</div>`:'<div class="jufra-gallery-empty"><span>◉</span><b>You have no active statuses</b><p>Add a new update to share with JUFRA Manyama.</p></div>'}</section>`);
  modal.classList.add('jufra-status-page-backdrop');
  $('#jufraMyStatusBack')?.addEventListener('click',()=>{closeModal();loadPortalPage(authenticatedPortalRole,'Status');});
  $('#jufraMyStatusAdd')?.addEventListener('click',()=>{closeModal();setTimeout(()=>{const compose=$('#jufraStatusComposeHidden');if(compose)compose.hidden=false;const form=$('#jufraPublishStatus');form?.scrollIntoView({behavior:'smooth',block:'center'});$('#jufraStatusText')?.focus();},80);});
  document.querySelectorAll('[data-my-status-open]').forEach(b=>b.addEventListener('click',()=>openJufraStatus(b.dataset.myStatusOpen)));
 }catch(err){notify(err.message||'Could not open My Status.');}
}
async function refreshJufraStatusReactions(statusId){
 const reactions=await dbRows('jufra_status_reactions','id,user_id,emoji,created_at',q=>q.eq('status_id',statusId).order('created_at',{ascending:false}));
 const insightIds=[...new Set(reactions.map(x=>x.user_id))];
 const people=insightIds.length?await communityProfiles(insightIds):[];
 const names=Object.fromEntries(people.map(x=>[x.id,x.full_name||'JUFRA member']));const photoUrls={};await Promise.all(people.filter(x=>x.avatar_path).map(async x=>{try{photoUrls[x.id]=await signedCommunityUrl(x.avatar_path);}catch(e){}}));
 document.querySelectorAll('[data-status-react]').forEach(b=>{const count=reactions.filter(r=>r.emoji===b.dataset.statusReact).length;const small=b.querySelector('small');if(small)small.textContent=count||'';});
 const summary=document.querySelector('[data-status-reaction-summary]');if(summary)summary.textContent=`Reactions · ${reactions.length}`;
 const list=document.querySelector('[data-status-reaction-insights]');if(list)list.innerHTML=reactions.map(r=>`<p class="jufra-status-insight-person">${photoUrls[r.user_id]?`<img src="${safeText(photoUrls[r.user_id])}&v=${Date.now()}" alt="">`:''}<span><b>${safeText(names[r.user_id]||'JUFRA member')}</b> ${safeText(r.emoji)} · ${safeText(dateText(r.created_at))}</span></p>`).join('')||'<p class="muted">No reactions yet.</p>';
}
async function jufraRenderStatusPhotoEdit(file, previewOnly=false){
 const ratioKey=window.__jufraStatusCropRatio||'free',rotation=((window.__jufraStatusPhotoRotation||0)%360+360)%360;
 const img=new Image(),url=URL.createObjectURL(file);
 try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});
  const swapped=rotation===90||rotation===270,iw=swapped?img.height:img.width,ih=swapped?img.width:img.height;
  let x=0,y=0,w=1,h=1;
  if(window.__jufraStatusManualCrop){const c=window.__jufraManualCrop||{x:0,y:0,w:1,h:1};x=Math.max(0,Math.min(.8,c.x));y=Math.max(0,Math.min(.8,c.y));w=Math.max(.2,Math.min(1-x,c.w));h=Math.max(.2,Math.min(1-y,c.h));}
  else if(ratioKey!=='free'){const [rw,rh]=ratioKey.split(':').map(Number),ratio=rw/rh,source=iw/ih;if(source>ratio){w=ratio/source;x=(1-w)/2;}else{h=source/ratio;y=(1-h)/2;}}
  const sx=Math.round(x*iw),sy=Math.round(y*ih),sw=Math.max(1,Math.round(w*iw)),sh=Math.max(1,Math.round(h*ih));
  const scale=Math.min(1,1600/Math.max(sw,sh)),cw=Math.max(1,Math.round(sw*scale)),ch=Math.max(1,Math.round(sh*scale));
  const oriented=document.createElement('canvas');oriented.width=iw;oriented.height=ih;const ox=oriented.getContext('2d');ox.translate(iw/2,ih/2);ox.rotate(rotation*Math.PI/180);ox.drawImage(img,-img.width/2,-img.height/2);
  const canvas=document.createElement('canvas');canvas.width=cw;canvas.height=ch;canvas.getContext('2d').drawImage(oriented,sx,sy,sw,sh,0,0,cw,ch);
  if(previewOnly){const host=$('#jufraStatusPreview');if(host){host.innerHTML='';canvas.className='jufra-status-edit-canvas';host.append(canvas);}return;}
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.9));if(!blob)throw new Error('Could not prepare the edited photo.');
  return new File([blob],(file.name.replace(/\.[^.]+$/,'')||'status-photo')+'-edited.jpg',{type:'image/jpeg',lastModified:Date.now()});
 }finally{URL.revokeObjectURL(url);}
}
async function openJufraStatus(statusId){
 try{
  if(window.__jufraStatusTimer){clearTimeout(window.__jufraStatusTimer);window.__jufraStatusTimer=null;}
  if(window.__jufraStatusRealtimeDetail){supabaseClient.removeChannel(window.__jufraStatusRealtimeDetail);window.__jufraStatusRealtimeDetail=null;}
  const {data:status,error}=await supabaseClient.from('jufra_member_statuses').select('id,author_id,status_text,caption,media_path,media_type,music_path,music_name,created_at,expires_at').eq('id',statusId).maybeSingle();if(error)throw error;if(!status)return notify('This status is no longer available.');
  let queue=window.__jufraStatusQueue||[];
  if(!queue.some(x=>x.id===statusId))queue=[];
  if(!queue.length){queue=await dbRows('jufra_member_statuses','id,author_id,created_at,expires_at',q=>q.is('deleted_at',null).gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(100));}
  window.__jufraStatusQueue=queue;window.__jufraStatusQueueIndex=Math.max(0,queue.findIndex(x=>x.id===statusId));
  const people=await communityProfiles([status.author_id]),author=people[0]||{};let authorPhoto='';if(author.avatar_path){try{authorPhoto=await signedCommunityUrl(author.avatar_path);}catch(e){}}
  if(status.author_id!==currentPortalUser.id){const {error:viewError}=await supabaseClient.from('jufra_status_views').upsert({status_id:status.id,viewer_id:currentPortalUser.id,viewed_at:new Date().toISOString()},{onConflict:'status_id,viewer_id'});if(viewError)console.warn('Status view receipt:',viewError.message);}
  const media=status.media_path?await signedCommunityUrl(status.media_path):'';const music=status.music_path?await signedCommunityUrl(status.music_path):'';
   const reactions=await dbRows('jufra_status_reactions','id,user_id,emoji,created_at',q=>q.eq('status_id',status.id).order('created_at',{ascending:false}));
  const views=status.author_id===currentPortalUser.id?await dbRows('jufra_status_views','viewer_id,viewed_at',q=>q.eq('status_id',status.id).order('viewed_at',{ascending:false})):[];
  const insightIds=[...new Set([...views.map(x=>x.viewer_id),...(status.author_id===currentPortalUser.id?reactions.map(x=>x.user_id):[])])];
  const insightProfiles=insightIds.length?await communityProfiles(insightIds):[];const insightMap=Object.fromEntries(insightProfiles.map(x=>[x.id,x]));
  openModal(`<div class="jufra-status-viewer"><div class="jufra-status-progress-track"><span class="jufra-status-progress-fill"></span></div><div class="jufra-status-viewer-head">${authorPhoto?`<img class="jufra-status-author-avatar" src="${safeText(authorPhoto)}&v=${Date.now()}" alt="">`:`<div class="jufra-avatar">${safeText(initials(author.full_name))}</div>`}<div><b>${safeText(author.full_name||'JUFRA Member')}</b><small>${safeText(dateText(status.created_at))} · Expires ${safeText(dateText(status.expires_at))}</small></div><button class="btn btn-outline btn-small" type="button" id="jufraCloseStatus">Close</button></div>${media?(status.media_type==='video'?`<video class="jufra-status-viewer-media" src="${safeText(media)}" controls playsinline></video>`:`<img class="jufra-status-viewer-media" src="${safeText(media)}" alt="Status photo">`):''}${music?`<div class="jufra-status-music-player"><span>♫ ${safeText(status.music_name||'Status music')}</span><audio id="jufraStatusMusicPlayer" src="${safeText(music)}" controls autoplay playsinline></audio></div>`:''}<div class="jufra-status-viewer-text">${safeText(status.status_text||status.caption||'')}</div><div class="jufra-status-reaction-row">${['👍','❤️','😂','🙏','🎉','😮','😢'].map(e=>`<button type="button" data-status-react="${e}">${e} <small>${reactions.filter(r=>r.emoji===e).length||''}</small></button>`).join('')}</div><form id="jufraStatusReplyForm" class="jufra-status-replies"><input id="jufraStatusReplyText" maxlength="1000" placeholder="Reply to this status…" required><button class="btn btn-primary" type="submit">Reply</button></form>${status.author_id===currentPortalUser.id?`<details class="jufra-status-view-list"><summary>Viewed by ${views.length} member(s)</summary>${views.map(v=>`<p><b>${safeText(insightMap[v.viewer_id]?.full_name||'JUFRA member')}</b> · ${safeText(dateText(v.viewed_at))}</p>`).join('')||'<p class="muted">No views yet.</p>'}</details><details class="jufra-status-view-list"><summary data-status-reaction-summary>Reactions · ${reactions.length}</summary><div data-status-reaction-insights>${reactions.map(r=>`<p><b>${safeText(insightMap[r.user_id]?.full_name||'JUFRA member')}</b> ${safeText(r.emoji)} · ${safeText(dateText(r.created_at))}</p>`).join('')||'<p class="muted">No reactions yet.</p>'}</div></details><button class="btn btn-outline btn-small" type="button" id="jufraDeleteStatus">Delete my status</button>`:''}</div>`);
  modal.classList.add('jufra-status-page-backdrop');
  $('#jufraCloseStatus')?.addEventListener('click',closeModal);
  const statusPhoto=$('.jufra-status-viewer-media');if(statusPhoto&&statusPhoto.tagName==='IMG'){statusPhoto.setAttribute('role','button');statusPhoto.setAttribute('aria-label','Tap to view next status');statusPhoto.title='Tap photo to view next status';statusPhoto.addEventListener('click',()=>{if(window.__jufraStatusTimer){clearTimeout(window.__jufraStatusTimer);window.__jufraStatusTimer=null;}const queue=window.__jufraStatusQueue||[],next=queue[(window.__jufraStatusQueueIndex||0)+1];if(next)openJufraStatus(next.id);else closeModal();});}
  // Touch-first story navigation: swipe right for previous, left for next.
  const statusStage=$('.jufra-status-viewer');let touchStartX=0,touchStartY=0;
  statusStage?.addEventListener('touchstart',e=>{const t=e.changedTouches?.[0];if(t){touchStartX=t.clientX;touchStartY=t.clientY;}},{passive:true});
  statusStage?.addEventListener('touchend',e=>{const t=e.changedTouches?.[0];if(!t)return;const dx=t.clientX-touchStartX,dy=t.clientY-touchStartY;if(Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.25)return;const list=window.__jufraStatusQueue||[],index=window.__jufraStatusQueueIndex||0,target=dx<0?list[index+1]:list[index-1];if(target){if(window.__jufraStatusTimer){clearTimeout(window.__jufraStatusTimer);window.__jufraStatusTimer=null;}openJufraStatus(target.id);}},{passive:true});
  document.querySelectorAll('[data-status-react]').forEach(b=>b.onclick=async()=>{b.disabled=true;const {error}=await supabaseClient.from('jufra_status_reactions').upsert({status_id:status.id,user_id:currentPortalUser.id,emoji:b.dataset.statusReact},{onConflict:'status_id,user_id,emoji'});b.disabled=false;if(error)notify(error.message);else{await refreshJufraStatusReactions(status.id);notify('Reaction added.');}});
  $('#jufraStatusReplyForm')?.addEventListener('submit',async e=>{e.preventDefault();const message=$('#jufraStatusReplyText').value.trim();if(!message)return;const {error}=await supabaseClient.from('jufra_status_replies').insert({status_id:status.id,sender_id:currentPortalUser.id,message});if(error)notify(error.message);else{$('#jufraStatusReplyText').value='';notify('Reply sent.');}});
  $('#jufraDeleteStatus')?.addEventListener('click',async()=>{if(!confirm('Delete this status?'))return;const {error}=await supabaseClient.from('jufra_member_statuses').delete().eq('id',status.id);if(error)notify(error.message);else{const removePaths=[status.media_path,status.music_path].filter(Boolean);if(removePaths.length)await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).remove(removePaths);closeModal();notify('Status deleted.');await loadPortalPage(uiRoleFromDatabase((await getCachedPortalProfile(currentPortalUser)).role),'Status');}});
  window.__jufraStatusRealtimeDetail=supabaseClient.channel('jufra-status-reactions-'+status.id).on('postgres_changes',{event:'*',schema:'public',table:'jufra_status_reactions',filter:`status_id=eq.${status.id}`},()=>refreshJufraStatusReactions(status.id)).subscribe();
  const progress=document.querySelector('.jufra-status-progress-fill');if(progress){progress.style.animationDuration='30s';requestAnimationFrame(()=>progress.classList.add('is-running'));}
  window.__jufraStatusTimer=setTimeout(()=>{const next=(window.__jufraStatusQueue||[])[(window.__jufraStatusQueueIndex||0)+1];if(next)openJufraStatus(next.id);else closeModal();},30000);
 }catch(err){notify(err.message||'Could not open this status.');}
}

async function renderJufraChatRoom(role,user){
  if(!user?.id)return '<section class="panel"><p>Please sign in to use the chat room.</p></section>';
  try{
    const rooms=await dbRows('jufra_chat_rooms','id,room_name,slug,description,channel_type,is_active',q=>q.eq('is_active',true).order('created_at',{ascending:true}));
    if(!rooms.length)return `<section class="panel"><h2>Chat Room</h2>${communityError('No active chat channels are available yet.')}</section>`;
    const routeSlug=decodeURIComponent((location.hash.match(/^#chat\/(.+)$/)||[])[1]||'');window.__jufraChatRoomSlugs=Object.fromEntries(rooms.map(r=>[r.id,r.slug]));
    if(routeSlug==='chat-with-leaders'){
      const profileResult=await supabaseClient.rpc('jufra_list_community_profiles');
      if(profileResult.error)throw profileResult.error;
      const activeProfiles=(Array.isArray(profileResult.data)?profileResult.data:[]).filter(p=>p.id&&p.id!==user.id&&p.active!==false);
      const roleOrder=['minister','vice_chairperson','vice_minister','secretary','treasurer','teacher_formator','teacher_formater'];
      const roleLabels={minister:'Minister',vice_chairperson:'Vice Chairperson',vice_minister:'Vice Chairperson',secretary:'Secretary',treasurer:'Treasurer',teacher_formator:'Teacher / Formator',teacher_formater:'Teacher / Formator'};
      const leaders=activeProfiles.filter(p=>roleOrder.includes(String(p.role||'').toLowerCase())).sort((a,b)=>roleOrder.indexOf(String(a.role||'').toLowerCase())-roleOrder.indexOf(String(b.role||'').toLowerCase())||String(a.full_name||'').localeCompare(String(b.full_name||'')));
      const cards=await Promise.all(leaders.map(async leader=>{
        let photo='';if(leader.avatar_path){try{photo=await signedCommunityUrl(leader.avatar_path);}catch(e){}}
        const online=!!window.__jufraOnlineUsers?.[leader.id];
        return `<article class="jufra-leader-chat-card is-available"><div class="jufra-leader-chat-photo">${photo?`<img src="${safeText(photo)}" alt="${safeText(leader.full_name||'Leader')}" loading="lazy">`:`<span>${safeText(initials(leader.full_name||'Leader'))}</span>`}</div><div class="jufra-leader-chat-copy"><small>${safeText(roleLabels[String(leader.role||'').toLowerCase()]||'JUFRA Leader')}</small><h3>${safeText(leader.full_name||'JUFRA Leader')}</h3><span class="jufra-leader-availability ${online?'is-online':''}"><i></i>${online?'Online':'Active account · Offline'}</span><button type="button" class="btn btn-primary btn-small" data-leader-chat-user="${safeText(leader.id)}">Message leader</button></div></article>`;
      }));
      return `<section class="panel jufra-chat-panel jufra-leaders-chat-page"><div class="jufra-channel-bar"><button class="btn btn-outline btn-small" type="button" id="jufraBackToChannels">← Back to Channels</button><strong class="jufra-current-room-title">Chat with Leaders</strong></div><p class="muted">Leaders are listed automatically from active JUFRA accounts. Choose someone to start a private conversation.</p><div class="jufra-leaders-chat-grid">${cards.join('')||'<div class="notice">No active accounts currently have a JUFRA leadership role. Leaders will appear here automatically when their account role is assigned.</div>'}</div></section>`;
    }
    const room=rooms.find(r=>r.id===window.__jufraActiveChatRoomId)||rooms.find(r=>r.slug===routeSlug)||rooms.find(r=>r.slug==='general-chat')||rooms[0];window.__jufraActiveChatRoomId=room.id;const isRoomView=window.__jufraChatView==='room'||!!routeSlug;
    let unreadCounts={},recentMessages=[],messages=[],mentionMembers=[];
    const [recentResult,messageResult,memberResult]=await Promise.allSettled([
      dbRows('jufra_chat_messages','id,room_id,sender_id,message,created_at',q=>q.order('created_at',{ascending:false}).limit(1000)),
      isRoomView?dbRows('jufra_chat_messages','id,room_id,sender_id,message,reply_to_id,attachments,edited_at,deleted_at,pinned_at,created_at',q=>{let query=q.eq('room_id',room.id);if(window.__jufraChatSearchQuery)query=query.ilike('message',`%${window.__jufraChatSearchQuery}%`);return query.order('created_at',{ascending:false}).limit(100);}):Promise.resolve([]),
      isRoomView?dbRows('members','id,full_name',q=>q.order('full_name',{ascending:true}).limit(500)):Promise.resolve([])
    ]);
    if(recentResult.status==='fulfilled')recentMessages=recentResult.value;
    if(messageResult.status==='fulfilled')messages=messageResult.value;else throw messageResult.reason;
    if(memberResult.status==='fulfilled')mentionMembers=memberResult.value;
    try{const recentIds=recentMessages.map(m=>m.id);if(recentIds.length){const readRows=await dbRows('jufra_chat_message_reads','message_id',q=>q.eq('user_id',user.id).in('message_id',recentIds));const readSet=new Set(readRows.map(r=>r.message_id));recentMessages.filter(m=>m.sender_id!==user.id&&!readSet.has(m.id)).forEach(m=>unreadCounts[m.room_id]=(unreadCounts[m.room_id]||0)+1);}}catch(e){}
    const ordered=messages.slice().reverse();
    const latestByRoom={};recentMessages.forEach(m=>{if(!latestByRoom[m.room_id])latestByRoom[m.room_id]=m;});
    const messageIds=ordered.map(m=>m.id);let profiles=[],reactions=[],chatReadRows=[];
    const [profilesResult,reactionsResult,readsResult]=await Promise.allSettled([
      communityProfiles(ordered.map(m=>m.sender_id)),
      messageIds.length?dbRows('jufra_chat_message_reactions','id,message_id,user_id,emoji',q=>q.in('message_id',messageIds)):Promise.resolve([]),
      messageIds.length?dbRows('jufra_chat_message_reads','message_id,user_id,read_at',q=>q.in('message_id',messageIds)):Promise.resolve([])
    ]);
    if(profilesResult.status==='fulfilled')profiles=profilesResult.value;
    if(reactionsResult.status==='fulfilled')reactions=reactionsResult.value;
    if(readsResult.status==='fulfilled')chatReadRows=readsResult.value;
    const names=Object.fromEntries(profiles.map(p=>[p.id,p.full_name||'JUFRA Member']));const profileMap=Object.fromEntries(profiles.map(p=>[p.id,p]));const avatarUrls={};await Promise.all(profiles.filter(p=>p.avatar_path).map(async p=>{try{avatarUrls[p.id]=await signedCommunityUrl(p.avatar_path);}catch(e){}}));
    // Keep read receipts available to event wiring after this renderer returns its HTML.
    window.__jufraChatReadRows=chatReadRows;
    const byId=Object.fromEntries(ordered.map(m=>[m.id,m]));
    const html=await Promise.all(ordered.map(async (m,index)=>{
      const mine=m.sender_id===user.id, sender=names[m.sender_id]||(mine?'You':'JUFRA Member'),senderRole=roleNames[profileMap[m.sender_id]?.role]||'JUFRA Member',avatar=avatarUrls[m.sender_id]?`<img class="jufra-chat-avatar-photo" src="${safeText(avatarUrls[m.sender_id])}" alt="">`:`<span class="jufra-avatar">${safeText(initials(sender))}</span>`;
      const reply=byId[m.reply_to_id];const mineReads=chatReadRows.filter(r=>r.message_id===m.id&&r.user_id!==user.id).length;
      const groups=JUFRA_CHAT_EMOJIS.map(emoji=>{const group=reactions.filter(r=>r.message_id===m.id&&r.emoji===emoji);return group.length?`<button type="button" class="jufra-reaction ${group.some(r=>r.user_id===user.id)?'selected':''}" data-chat-react="${safeText(m.id)}" data-emoji="${emoji}">${emoji} ${group.length}</button>`:''}).join('');
      const files=Array.isArray(m.attachments)?await Promise.all(m.attachments.map(async a=>{try{const url=await signedCommunityUrl(a.path);if(a.mime_type?.startsWith('audio/'))return `<div class="jufra-chat-audio"><div class="jufra-chat-audio-title">🎙 Voice note <span class="jufra-audio-duration">${a.duration_seconds?`${Math.floor(a.duration_seconds/60)}:${String(Math.floor(a.duration_seconds%60)).padStart(2,'0')}`:'Audio message'}</span></div><audio controls preload="metadata" src="${safeText(url)}"></audio></div>`;return a.mime_type?.startsWith('image/')?`<a class="jufra-chat-attachment-image" href="${safeText(url)}" target="_blank" rel="noopener"><img src="${safeText(url)}" alt="${safeText(a.name||'Shared image')}"><small>${safeText(a.name||'Image')}</small></a>`:`<a class="jufra-chat-attachment" href="${safeText(url)}" download="${safeText(a.name||'attachment')}" target="_blank" rel="noopener">${safeText(a.name||'Attachment')} · Download</a>`}catch(e){return `<span class="muted">${safeText(a.name||'Attachment')} (unavailable)</span>`}})) : [];
      const content=m.deleted_at?'<em class="muted">This message was removed.</em>':safeText(m.message||'');
      const prev=ordered[index-1];const dayLabel=new Date(m.created_at).toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'});const prevLabel=prev?new Date(prev.created_at).toDateString():'';const separator=!prev||prevLabel!==new Date(m.created_at).toDateString()?`<div class="jufra-chat-date-separator">${safeText(dayLabel)}</div>`:'';
      return `${separator}<article class="jufra-chat-message ${mine?'is-mine':''} ${m.pinned_at?'is-pinned':''}" data-chat-message="${safeText(m.id)}">
        <div class="jufra-chat-message-head">${avatar}<span class="jufra-chat-author">${safeText(sender)}${mine?' · You':''}<small class="jufra-chat-role">${safeText(senderRole)}</small></span><time>${safeText(dateText(m.created_at))}${m.edited_at?' · edited':''}</time></div>
        ${reply?`<div class="jufra-chat-reply-quote">Replying to ${safeText(names[reply.sender_id]||'JUFRA member')}: ${safeText(reply.message||'Message')}</div>`:''}
        ${m.pinned_at?'<div class="jufra-pinned-label">📌 Pinned message</div>':''}<p class="jufra-chat-body">${content}</p>${files.join('')}
        <div class="jufra-chat-actions">${groups}<button type="button" data-chat-reply="${safeText(m.id)}">Reply</button><button type="button" data-chat-copy="${safeText(m.id)}">Copy</button>${mine&&!m.deleted_at?`<button type="button" data-chat-edit="${safeText(m.id)}">Edit</button>`:''}${(mine||role==='minister')&&!m.deleted_at?`<button type="button" data-chat-delete="${safeText(m.id)}">Delete</button>`:''}${role==='minister'&&!m.deleted_at?`<button type="button" data-chat-pin="${safeText(m.id)}">${m.pinned_at?'Unpin':'Pin'}</button>`:''}${!mine&&!m.deleted_at?`<button type="button" data-chat-report="${safeText(m.id)}">Report</button>`:''}</div>
        ${mine?`<small class="jufra-read-state ${mineReads?'is-seen':'is-sent'}" aria-label="${mineReads?'Seen by '+mineReads+' people':'Message sent'}">${mineReads?`<span class="jufra-read-checks">✓✓</span> Seen by ${mineReads}`:`<span class="jufra-read-checks">✓</span> Sent`}</small>`:''}
      </article>`;
    }));
    window.__jufraChatMessages=ordered;
    return `<section class="panel jufra-chat-panel">
      <div class="jufra-community-heading ${isRoomView?'is-chat-room-open':''}"><div><span class="section-kicker">JUFRA COMMUNITY</span><h2>Chat Room</h2><p class="muted">Connect respectfully with the JUFRA Manyama family.</p></div><div class="jufra-online-state" id="jufraChatPresence">${isRoomView?'Connecting…':'Choose a channel'}</div></div>
      ${isRoomView?`<div class="jufra-channel-bar"><button class="btn btn-outline btn-small" type="button" id="jufraBackToChannels">← Back to Channels</button><strong class="jufra-current-room-title">${safeText(room.room_name)}</strong><label class="sr-only" for="jufraChatChannel">Switch chat channel</label><select id="jufraChatChannel">${rooms.map(r=>`<option value="${safeText(r.id)}" ${r.id===room.id?'selected':''}>${safeText(r.room_name)}${unreadCounts[r.id]?` (${unreadCounts[r.id]} unread)`:''}</option>`).join('')}</select>${role==='minister'?'<button class="btn btn-outline btn-small" type="button" id="jufraCreateChannel">＋ Channel</button><button class="btn btn-outline btn-small" type="button" id="jufraArchiveChannel">Archive channel</button>':''}<button class="btn btn-outline btn-small" type="button" id="jufraRefreshChat">Refresh</button></div>
      <div class="jufra-chat-tools"><div class="field jufra-chat-search"><label for="jufraChatSearch">Search messages in this channel</label><div class="jufra-chat-search-row"><input id="jufraChatSearch" type="search" value="${safeText(window.__jufraChatSearchQuery||'')}" placeholder="Find a message…"><button class="btn btn-outline btn-small" type="button" id="jufraChatSearchButton">Search</button><button class="btn btn-outline btn-small" type="button" id="jufraChatSearchClear">Clear</button></div></div><div class="field jufra-member-search"><label for="jufraMemberSearch">Find a JUFRA member</label><input id="jufraMemberSearch" type="search" placeholder="Search member names…"><div id="jufraMemberSearchResults" class="jufra-member-search-results" aria-live="polite"></div></div></div>
      <div class="jufra-chat-preferences"><label><input type="checkbox" id="jufraChatSound" ${window.__jufraChatSoundEnabled?'checked':''}> Message notification sound</label><div class="jufra-chat-colors"><label>Sent text <input type="color" id="jufraSentColor" value="${safeText(window.__jufraSentChatColor||'#e9d39b')}"></label><label>Received text <input type="color" id="jufraReceivedColor" value="${safeText(window.__jufraReceivedChatColor||'#dce8df')}"></label></div>${role==='minister'&&rooms.some(r=>r.slug==='announcements')?'<button class="btn btn-gold btn-small" type="button" id="jufraPostAnnouncement">＋ Important announcement</button>':''}</div>
      <datalist id="jufraMentionMembers">${mentionMembers.filter(m=>m.full_name).map(m=>`<option value="@${safeText(m.full_name)}"></option>`).join('')}</datalist>
      <div id="jufraTypingIndicator" class="muted" aria-live="polite"></div>
      <div id="jufraChatMessages" class="jufra-chat-messages" aria-live="polite">${html.join('')||'<p class="muted">No messages yet. Start a respectful conversation.</p>'}</div>
      <div id="jufraReplyPreview" class="jufra-reply-preview" hidden></div>
      <form id="jufraSendMessage" data-room-id="${safeText(room.id)}" class="jufra-chat-compose"><div class="jufra-compose-main jufra-whatsapp-compose"><textarea id="jufraMessageText" rows="1" maxlength="4000" placeholder="Type..." list="jufraMentionMembers" aria-label="Type a message"></textarea><div class="jufra-attach-wrap"><button type="button" class="jufra-attach-plus" data-attach-toggle aria-label="Add attachment" aria-expanded="false">＋</button><div class="jufra-attach-menu" data-attach-menu hidden><button type="button" data-attach-kind="file">📄 File</button><button type="button" data-attach-kind="image">▧ Picture</button><button type="button" data-attach-kind="video">▣ Video</button></div></div><input id="jufraChatFile" type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx,.txt,video/mp4,video/webm" hidden><button type="button" class="jufra-voice-icon" id="jufraVoiceStart" title="Record a voice note" aria-label="Record a voice note">🎙</button><button type="submit" class="jufra-compose-send" aria-label="Send message">➤</button></div><div class="jufra-voice-tools"><span id="jufraVoiceStatus" class="muted" aria-live="polite" hidden></span><div id="jufraVoiceWaveform" class="jufra-voice-waveform" aria-label="Live recording waveform" hidden></div><button type="button" class="btn btn-outline btn-small" id="jufraVoiceStop" hidden>Stop recording</button></div></form>`:`<div class="jufra-channels-page"><p class="muted">Choose a channel to open its own chat page.</p><div class="jufra-room-cards" aria-label="Chat channels">${rooms.map(r=>{const latest=latestByRoom[r.id];return `<button type="button" class="jufra-room-card" data-chat-room-card="${safeText(r.id)}"><span class="jufra-room-card-icon">✦</span><span class="jufra-room-card-copy"><b>${safeText(r.room_name)}</b><small>${safeText(r.description||'JUFRA community conversation')}</small><em>${safeText(latest?.message||'No messages yet')}</em></span>${unreadCounts[r.id]?`<span class="jufra-room-unread">${unreadCounts[r.id]}</span>`:''}</button>`;}).join('')}<button type="button" class="jufra-room-card jufra-leaders-room-card" data-chat-leaders><span class="jufra-room-card-icon">♔</span><span class="jufra-room-card-copy"><b>Chat with Leaders</b><small>View the JUFRA leadership team</small><em>Meet all parish youth leaders</em></span></button></div>${role==='minister'?'<button class="btn btn-outline btn-small" type="button" id="jufraCreateChannel">＋ Create channel</button>':''}</div>`}
    </section>`;
  }catch(err){return `<section class="panel"><h2>Chat Room</h2>${communityError(err?.message||'Could not load the chat room.')}</section>`;}
}
async function renderJufraGallery(role,user){
  const leaders=['minister','vice','secretary','treasurer','teacher'];
  const canPost=leaders.includes(role);
  let photos=[];
  try{photos=await dbRows('jufra_gallery_photos','id,caption,image_path,created_at,uploaded_by',q=>q.eq('is_published',true).order('created_at',{ascending:false}).limit(80));}
  catch(e){return `<section class="jufra-gallery-panel"><div class="section-kicker">JUFRA COMMUNITY</div><h2>Community Gallery</h2>${liveError('The community gallery is not ready yet. Ask the administrator to apply the gallery setup SQL included in this ZIP.')}</section>`;}
  const cards=await Promise.all(photos.map(async p=>{const {data}=supabaseClient.storage.from('jufra-community-gallery').getPublicUrl(p.image_path);return `<article class="jufra-gallery-card"><a href="${esc(data.publicUrl)}" target="_blank" rel="noopener"><img loading="lazy" decoding="async" src="${esc(data.publicUrl)}" alt="${esc(p.caption||'JUFRA Manyama community photograph')}"></a><div class="jufra-gallery-card-copy"><p>${esc(p.caption||'A moment in our JUFRA community')}</p><small>${esc(dateText(p.created_at))}</small></div></article>`;}));
  return `<section class="jufra-gallery-panel"><div class="jufra-community-heading"><div><span class="section-kicker">PEACE · FRATERNITY · SERVICE</span><h2>Community Gallery</h2><p class="muted">Memories, activities and moments shared by our JUFRA Manyama family.</p></div><span class="jufra-gallery-count">${photos.length} ${photos.length===1?'photo':'photos'}</span></div>${canPost?`<form id="jufraGalleryUpload" class="jufra-gallery-upload"><div><h3>Share a community photograph</h3><p class="muted">All authorised leaders can upload event and activity photographs. JPG, PNG or WebP · up to 8 MB.</p></div><div class="field"><label for="jufraGalleryCaption">Photo caption</label><input id="jufraGalleryCaption" maxlength="180" placeholder="Describe this JUFRA moment…"></div><div class="field"><label for="jufraGalleryFile">Choose photograph</label><input id="jufraGalleryFile" type="file" accept="image/jpeg,image/png,image/webp" required></div><button class="btn btn-primary" type="submit">＋ Upload to Community Gallery</button></form>`:''}<div class="jufra-gallery-grid">${cards.join('')||`<div class="jufra-gallery-empty"><span>✧</span><b>COMMUNITY GALLERY</b><small>PHOTOS WILL APPEAR HERE WHEN UPLOADED</small>${canPost?'<p>Be the first leader to share a JUFRA community photograph.</p>':''}</div>`}</div></section>`;
}
async function renderJufraPrivateChats(user){
  if(!user?.id)return '<section class="panel"><p>Please sign in to use private chats.</p></section>';
  try{
    let [conversations,directory]=await Promise.all([
      dbRows('jufra_private_conversations','id,user_one_id,user_two_id,updated_at',q=>q.order('updated_at',{ascending:false})),
      supabaseClient.rpc('jufra_list_community_profiles')
    ]);
    if(directory.error)throw directory.error;
    const people=(Array.isArray(directory.data)?directory.data:[]).filter(p=>p.id!==user.id&&p.active!==false);
    const ids=[...new Set(conversations.flatMap(c=>[c.user_one_id,c.user_two_id]))];
    const profiles=ids.length?await communityProfiles(ids):[];
    const names=Object.fromEntries(profiles.map(p=>[p.id,p.full_name||'JUFRA member']));
    const otherId=c=>c.user_one_id===user.id?c.user_two_id:c.user_one_id;
    const selected=window.__jufraPrivateChatOtherUserId||null;
    if(selected&&selected!==user.id){
      // Always resolve the thread from the participant pair after the RPC. Some
      // PostgREST function return shapes are scalar/array/object depending on the
      // deployed function definition; treating that response as the conversation
      // UUID directly can leave the mobile page on the welcome screen.
      window.__jufraPrivateConversationId=null;
      const {data:rpcData,error:rpcError}=await supabaseClient.rpc('jufra_start_private_chat',{p_other_user:selected});
      if(rpcError)throw rpcError;
      const [userOne,userTwo]=[String(user.id),String(selected)].sort();
      // The start RPC is authoritative. Do not make the conversation depend on
      // a second SELECT, which can be delayed or rejected by row-level security.
      // PostgREST may return a UUID, a row, or a one-row array depending on the
      // deployed function signature, so normalize those shapes first.
      const extractConversation=value=>{
        if(typeof value==='string'&&value.trim())return {id:value.trim()};
        if(Array.isArray(value)){for(const item of value){const found=extractConversation(item);if(found?.id)return found;}return null;}
        if(value&&typeof value==='object'){
          if(value.id)return value;
          for(const key of ['conversation_id','jufra_start_private_chat','start_private_chat','result','data']){
            if(value[key]!=null){const found=extractConversation(value[key]);if(found?.id)return found;}
          }
        }
        return null;
      };
      let resolved=extractConversation(rpcData);
      if(resolved?.id){
        resolved={id:String(resolved.id),user_one_id:resolved.user_one_id||userOne,user_two_id:resolved.user_two_id||userTwo,updated_at:resolved.updated_at||new Date().toISOString()};
      }else{
        // Compatibility fallback for RPCs that return no identifier.
        const pairResult=await supabaseClient.from('jufra_private_conversations')
          .select('id,user_one_id,user_two_id,updated_at')
          .eq('user_one_id',userOne).eq('user_two_id',userTwo).maybeSingle();
        if(pairResult.error)throw pairResult.error;
        resolved=pairResult.data;
      }
      if(!resolved?.id)throw new Error('The chat could not be started because the database did not return a conversation ID. Please contact the JUFRA administrator.');
      window.__jufraPrivateConversationId=resolved.id;
      try{sessionStorage.setItem('jufra-private-active-conversation',resolved.id);}catch(_){}
      window.__jufraPrivateChatOtherUserId=null;
      conversations=await dbRows('jufra_private_conversations','id,user_one_id,user_two_id,updated_at',q=>q.order('updated_at',{ascending:false}));
      if(!conversations.some(c=>c.id===resolved.id))conversations.unshift(resolved);
    }
    let active=window.__jufraPrivateConversationId||null;
    if(!active){try{active=sessionStorage.getItem('jufra-private-active-conversation')||null;}catch(_){}}
    if(active)window.__jufraPrivateConversationId=active;
    let cards='',conversationHtml='';
    if(conversations.length){
      const all=await dbRows('jufra_private_messages','id,conversation_id,sender_id,message,created_at,read_at,deleted_at,attachments',q=>q.in('conversation_id',conversations.map(c=>c.id)).order('created_at',{ascending:false}).limit(1000));
      const latest={},unread={};all.forEach(m=>{if(!latest[m.conversation_id])latest[m.conversation_id]=m;if(m.sender_id!==user.id&&!m.read_at)unread[m.conversation_id]=(unread[m.conversation_id]||0)+1;});
      const profileById=Object.fromEntries(profiles.map(p=>[p.id,p]));
      cards=(await Promise.all(conversations.map(async c=>{const other=otherId(c),m=latest[c.id],person=profileById[other];let photo='';if(person?.avatar_path){try{photo=await signedCommunityUrl(person.avatar_path);}catch(_){}}
        const avatar=photo?`<span class="jufra-avatar jufra-inbox-avatar"><img src="${safeText(photo)}" alt="" loading="lazy"></span>`:`<span class="jufra-avatar jufra-inbox-avatar">${safeText(initials(names[other]||'JUFRA member'))}</span>`;
        const preview=m?.deleted_at?'Message removed':m?.message||((m?.attachments||[]).length?'📎 Attachment':'Start a conversation');
        const stamp=m?.created_at||c.updated_at,stampDate=new Date(stamp),today=new Date(),sameDay=stampDate.toDateString()===today.toDateString();
        const time=sameDay?stampDate.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):stampDate.toLocaleDateString([],{day:'numeric',month:'short'});
        return `<button type="button" class="jufra-private-conversation ${active===c.id?'is-active':''}" data-private-conversation-search data-private-open="${safeText(c.id)}">${avatar}<span class="jufra-inbox-copy"><b>${safeText(names[other]||'JUFRA member')}</b><small>${safeText(preview)}</small></span><span class="jufra-inbox-meta"><time>${safeText(time)}</time>${unread[c.id]?`<i class="jufra-private-unread">${unread[c.id]}</i>`:''}</span></button>`;
      }))).join('');
    }
    const startPerson=selected?people.find(p=>p.id===selected):null;
    const directoryCards=people.map(p=>`<button type="button" class="jufra-private-person" data-private-start="${safeText(p.id)}"><span class="jufra-avatar">${safeText(initials(p.full_name))}</span><span><b>${safeText(p.full_name||'JUFRA member')}</b><small>${safeText(roleNames[uiRoleFromDatabase(p.role)]||p.role||'Active member')}</small></span><span>Message</span></button>`).join('');
    if(active){
      let c=conversations.find(x=>x.id===active);
      // Also recover a selected thread directly if the refreshed inbox query is delayed.
      if(!c){const result=await supabaseClient.from('jufra_private_conversations').select('id,user_one_id,user_two_id,updated_at').eq('id',active).maybeSingle();if(result.error)throw result.error;c=result.data||null;if(c)conversations.unshift(c);}
      // A stale or inaccessible conversation ID must never hide the inbox on mobile.
      if(!c){window.__jufraPrivateConversationId=null;try{sessionStorage.removeItem('jufra-private-active-conversation');}catch(_){}}
      if(c){
        const recipient=otherId(c),query=window.__jufraPrivateSearchQuery||'';window.__jufraPrivateConversationOtherId=recipient;
        let isBlocked=false;try{const blockCheck=await supabaseClient.from('jufra_private_chat_blocks').select('id').eq('blocker_id',user.id).eq('blocked_id',recipient).maybeSingle();isBlocked=!!blockCheck.data;}catch(_){}
        if(!names[recipient])names[recipient]=people.find(p=>p.id===recipient)?.full_name||'JUFRA member';
        let msgs=await dbRows('jufra_private_messages','id,conversation_id,sender_id,message,created_at,read_at,attachments,reply_to_id,edited_at,deleted_at',q=>{let x=q.eq('conversation_id',active);if(query)x=x.ilike('message',`%${query}%`);return x.order('created_at',{ascending:true}).limit(300);});
        const clearKey='jufra-private-cleared-'+active,clearBefore=Number(localStorage.getItem(clearKey)||0);if(clearBefore)msgs=msgs.filter(m=>new Date(m.created_at).getTime()>clearBefore);
        const unread=msgs.filter(m=>m.sender_id!==user.id&&!m.read_at).map(m=>m.id);
        if(unread.length)await supabaseClient.from('jufra_private_messages').update({read_at:new Date().toISOString()}).in('id',unread);
        const msgIds=msgs.map(m=>m.id);let reactions=[];
        if(msgIds.length){try{reactions=await dbRows('jufra_private_message_reactions','id,message_id,user_id,emoji',q=>q.in('message_id',msgIds));}catch(e){}}
        const byId=Object.fromEntries(msgs.map(m=>[m.id,m]));
        const html=await Promise.all(msgs.map(async(m,i)=>{
          const mine=m.sender_id===user.id,reply=byId[m.reply_to_id];
          const groups=JUFRA_CHAT_EMOJIS.map(emoji=>{const a=reactions.filter(r=>r.message_id===m.id&&r.emoji===emoji);return a.length?`<button type="button" class="jufra-reaction ${a.some(r=>r.user_id===user.id)?'selected':''}" data-private-react="${safeText(m.id)}" data-emoji="${emoji}">${emoji} ${a.length}</button>`:''}).join('');
          const files=Array.isArray(m.attachments)?await Promise.all(m.attachments.map(async a=>{try{let signedUrl='',signErrors=[];for(const bucket of ['jufra-private-chat-files','jufra-community-media']){const result=await supabaseClient.storage.from(bucket).createSignedUrl(a.path,3600);if(!result.error&&result.data?.signedUrl){signedUrl=result.data.signedUrl;break;}signErrors.push(`${bucket}: ${result.error?.message||'No signed URL returned'}`);}if(!signedUrl)throw new Error(signErrors.join(' | ')||'No storage URL returned');const url=signedUrl,kind=a.mime_type?.startsWith('image/')?'image':a.mime_type?.startsWith('video/')?'video':a.mime_type?.startsWith('audio/')?'audio':'file',safeUrl=safeText(url),safeName=safeText(a.name||'Attachment');if(kind==='image')return `<button type="button" class="jufra-private-media-tile jufra-private-image-tile" data-private-open-media data-kind="image" data-url="${safeUrl}" data-name="${safeName}"><img src="${safeUrl}" alt="${safeName}" loading="lazy"><span>${safeName} · Tap to view</span></button>`;if(kind==='video')return `<button type="button" class="jufra-private-media-tile jufra-private-video-tile" data-private-open-media data-kind="video" data-url="${safeUrl}" data-name="${safeName}"><span class="jufra-private-media-play">▶</span><span>▶ ${safeName} · Tap to play</span></button>`;if(kind==='audio')return `<button type="button" class="jufra-private-media-tile jufra-private-audio-tile" data-private-open-media data-kind="audio" data-url="${safeUrl}" data-name="${safeName}">♫ ${safeName} · Tap to listen</button>`;return `<button type="button" class="jufra-private-media-tile jufra-private-document-tile" data-private-open-media data-kind="file" data-url="${safeUrl}" data-name="${safeName}">📎 ${safeName} · Tap to open</button>`;}catch(e){console.warn('Private attachment could not be signed for this receiver:',a?.path,e);return `<span class="jufra-private-attachment-error muted" title="${safeText(e?.message||'Storage access denied.')}">${safeText(a.name||'Attachment')} · Cannot open yet</span>`;}})):[];
          const prev=msgs[i-1],day=new Date(m.created_at).toDateString(),separator=!prev||new Date(prev.created_at).toDateString()!==day?`<div class="jufra-chat-date-separator">${safeText(new Date(m.created_at).toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}))}</div>`:'';
          return `${separator}<article class="jufra-private-bubble ${mine?'mine':''}" data-private-message="${safeText(m.id)}" data-has-attachments="${Array.isArray(m.attachments)&&m.attachments.length?'true':'false'}"><div class="jufra-private-message-head"><b>${mine?'You':safeText(names[m.sender_id]||'JUFRA member')}</b><time>${safeText(dateText(m.created_at))}${m.edited_at?' · edited':''}</time></div>${reply?`<div class="jufra-chat-reply-quote">Replying to ${reply.sender_id===user.id?'you':safeText(names[reply.sender_id]||'JUFRA member')}: ${safeText(reply.message||'Message')}</div>`:''}<p>${m.deleted_at?'<em class="muted">This message was removed.</em>':safeText(m.message||'')}</p>${files.join('')}<div class="jufra-chat-actions">${groups}<button type="button" data-private-reply="${safeText(m.id)}">Reply</button><button type="button" data-private-copy="${safeText(m.id)}">Copy</button>${mine&&!m.deleted_at?`<button type="button" data-private-edit="${safeText(m.id)}">Edit</button><button type="button" data-private-delete="${safeText(m.id)}">Delete</button>`:''}</div>${mine?`<small class="jufra-read-state ${m.read_at?'is-seen':'is-sent'}">${m.read_at?'✓✓ Seen':'✓ Sent'}</small>`:''}</article>`;
        }));
        window.__jufraPrivateMessages=msgs;
        conversationHtml=`<section class="jufra-private-thread"><header><button type="button" class="btn btn-outline btn-small" id="jufraPrivateBack">← Conversations</button><div><b>${safeText(names[recipient]||'JUFRA member')}</b><small id="jufraPrivatePresence">Connecting… · Private one-to-one conversation</small></div><details class="jufra-private-info-menu"><summary aria-label="Chat information and settings" title="Chat information and settings"><span aria-hidden="true">ⓘ</span><b>Info</b></summary><div class="jufra-private-info-dropdown"><div class="jufra-private-info-person"><strong>Chat information</strong><small>Manage this private conversation</small></div><div class="jufra-private-header-actions"><button type="button" class="btn btn-outline btn-small" id="jufraPrivateClear">Clear for me</button><button type="button" class="btn btn-outline btn-small" id="jufraPrivateReport">Report</button><button type="button" class="btn btn-outline btn-small" id="jufraPrivateBlock" data-blocked="${isBlocked?'true':'false'}">${isBlocked?'Unblock':'Block'}</button></div><div class="jufra-private-tools"><label class="jufra-private-search-label" for="jufraPrivateMessageSearch">Search messages</label><input id="jufraPrivateMessageSearch" type="search" value="${safeText(query)}" placeholder="Search this conversation…"><div class="jufra-private-tool-row"><button type="button" class="btn btn-outline btn-small" id="jufraPrivateSearchButton">Search</button><button type="button" class="btn btn-outline btn-small" id="jufraPrivateSearchClear">Clear search</button></div><button type="button" class="btn btn-outline btn-small" id="jufraPrivateSharedMedia" aria-pressed="false">Shared media</button><button type="button" class="btn btn-outline btn-small" id="jufraPrivateMute" aria-pressed="false">Mute this chat</button><label class="jufra-private-sound-setting"><input type="checkbox" id="jufraPrivateSound" ${window.__jufraPrivateSoundEnabled?'checked':''}> Message sound</label><div class="jufra-chat-colors"><label><span>Sent colour</span> <input type="color" id="jufraPrivateSentColor" value="${safeText(window.__jufraSentChatColor||'#e9d39b')}"></label><label><span>Received colour</span> <input type="color" id="jufraPrivateReceivedColor" value="${safeText(window.__jufraReceivedChatColor||'#dce8df')}"></label></div></div></div></details></header><div id="jufraPrivateTyping" class="muted" aria-live="polite"></div><div class="jufra-private-messages" id="jufraPrivateMessages" aria-live="polite">${html.join('')||'<p class="muted">No messages yet. Say hello.</p>'}</div><div id="jufraPrivateReplyPreview" class="jufra-reply-preview" hidden></div><form id="jufraPrivateSend" data-conversation="${safeText(active)}" class="jufra-chat-compose"><div class="jufra-compose-main jufra-whatsapp-compose"><textarea id="jufraPrivateText" maxlength="4000" rows="1" placeholder="Type..." aria-label="Type a private message"></textarea><div class="jufra-attach-wrap"><button type="button" class="jufra-attach-plus" data-attach-toggle aria-label="Add attachment" aria-expanded="false">＋</button><div class="jufra-attach-menu" data-attach-menu hidden><button type="button" data-attach-kind="file">📄 File</button><button type="button" data-attach-kind="image">▧ Picture</button><button type="button" data-attach-kind="video">▣ Video</button></div></div><input id="jufraPrivateFile" type="file" accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx,.txt,video/mp4,video/webm,audio/mpeg,audio/mp4,audio/aac,audio/ogg,audio/wav,audio/x-wav,audio/webm,.mp3,.m4a,.aac,.ogg,.wav" hidden><button type="button" class="jufra-voice-icon" id="jufraPrivateVoiceStart" title="Record a voice note" aria-label="Record a voice note">🎙</button><button type="submit" class="jufra-compose-send" aria-label="Send message">➤</button></div><div id="jufraPrivateFilePreview" class="jufra-private-file-preview" hidden aria-live="polite"></div><div class="jufra-voice-tools"><span id="jufraPrivateVoiceStatus" class="muted" aria-live="polite" hidden></span><div id="jufraPrivateVoiceWaveform" class="jufra-voice-waveform" hidden></div><button type="button" class="btn btn-outline btn-small" id="jufraPrivateVoiceStop" hidden>Stop recording</button></div></form></section>`;
      }
    }
    const sidebar=`<aside class="jufra-private-sidebar"><div class="jufra-private-sidebar-head"><div><span class="section-kicker">YOUR COMMUNITY INBOX</span><h3>Recent chats</h3></div><span class="jufra-private-secure">🔒 Private</span></div><label class="jufra-private-searchbox"><span>⌕</span><input id="jufraPrivateSearch" type="search" placeholder="Search…" aria-label="Search active members and conversations"></label><div class="jufra-private-list">${cards||'<p class="muted jufra-private-empty">No conversations yet. Search for a member below to start chatting.</p>'}</div><div class="jufra-private-directory-head"><div class="jufra-private-sidebar-label jufra-private-members-label">START A CONVERSATION</div><span>Active members</span></div><div class="jufra-private-people" id="jufraPrivatePeople">${directoryCards}</div></aside>`;
    const welcome=`<div class="jufra-private-welcome"><div class="jufra-private-welcome-icon">✉</div><span class="section-kicker">JUFRA MANYAMA · PRIVATE MESSAGES</span><h3>Your conversations, in one place.</h3><p>Select a conversation or find an active JUFRA member to start a private one-to-one chat.</p><div class="jufra-private-welcome-note">🔒 Your messages are visible only to you and the other participant.</div></div>`;
    // Apply the dedicated mobile conversation layout only when a valid thread was rendered.
    const hasThread=Boolean(conversationHtml);
    return `<section class="panel jufra-private-panel ${hasThread?'is-conversation-page':'is-inbox-page'}"><div class="jufra-private-inbox-topbar"><div><span class="section-kicker">ST. MARK PARISH · JUFRA MANYAMA</span><h2>JUFRA Chats</h2></div><span aria-hidden="true">✉</span></div><div class="jufra-private-workspace ${hasThread?'has-thread':''}">${sidebar}<main class="jufra-private-main">${conversationHtml||welcome}</main></div></section>`;
  }catch(err){return `<section class="panel"><h2>Private Chats</h2>${communityError(err.message||'Could not load private chats.')}</section>`;}
}

// Coalesce bursts of Realtime events so one message does not trigger several
// overlapping inbox/message queries (especially on slower mobile connections).
function scheduleJufraChatRefresh(kind,callback,delay=90){
  const key=`__jufra${kind}RefreshTimer`;
  if(window[key])clearTimeout(window[key]);
  window[key]=setTimeout(()=>{window[key]=null;callback();},delay);
}
// Delivery fallback: if a browser misses a Supabase Realtime event, check only
// the newest message ID while the relevant chat is open. This does not bypass
// RLS; the normal authenticated SELECT policy still controls the result.
function startJufraChatDeliveryPolling(kind,table,filterColumn,scopeId,isActive,refresh){
  const timerKey=`__jufra${kind}DeliveryPoll`;
  const handlersKey=`${timerKey}Handlers`;
  const lastSeenKey=kind==='Private'?'__jufraPrivateLastSeenMessageId':'__jufraGeneralLastSeenMessageId';
  if(window[timerKey])clearInterval(window[timerKey]);
  const oldHandlers=window[handlersKey];
  if(oldHandlers){window.removeEventListener('online',oldHandlers.online);document.removeEventListener('visibilitychange',oldHandlers.visible);window.removeEventListener('focus',oldHandlers.focus);window.removeEventListener('pageshow',oldHandlers.pageShow);}
  const rendered=kind==='Private'?(window.__jufraPrivateMessages||[]):(window.__jufraChatMessages||[]);
  if(!window[lastSeenKey]&&rendered.length)window[lastSeenKey]=rendered[rendered.length-1]?.id||null;
  let running=false,pending=false,checking=false,lastFocusRefresh=0;
  const run=async()=>{
    if(running){pending=true;return;}
    if(!isActive()||!supabaseClient||document.hidden)return;
    running=true;
    try{await refresh();}
    catch(error){console.warn(`${kind} chat delivery refresh:`,error);}
    finally{
      running=false;
      if(pending){pending=false;if(isActive()&&!document.hidden)setTimeout(()=>run(),0);}
    }
  };
  // Lightweight delivery check: fetch only the newest message ID. Re-render
  // the conversation only when a genuinely new message has arrived.
  const checkLatest=async()=>{
    if(checking||!isActive()||!supabaseClient||document.hidden)return;
    checking=true;
    try{
      const {data,error}=await supabaseClient.from(table).select('id')
        .eq(filterColumn,scopeId).order('created_at',{ascending:false}).limit(1).maybeSingle();
      if(error)throw error;
      const latestId=data?.id||null;
      if(latestId&&latestId!==window[lastSeenKey]){
        window[lastSeenKey]=latestId;
        await run();
      }else if(!window[lastSeenKey]&&latestId){
        window[lastSeenKey]=latestId;
      }
    }catch(error){console.warn(`${kind} chat delivery check:`,error);}
    finally{checking=false;}
  };
  // Realtime remains the fastest path; this ID-only check repairs missed events.
  const online=()=>{run();checkLatest();};
  const visible=()=>{if(!document.hidden){run();checkLatest();}};
  const focus=()=>{const now=Date.now();if(now-lastFocusRefresh>3000){lastFocusRefresh=now;checkLatest();}};
  const pageShow=()=>{run();checkLatest();};
  window.addEventListener('online',online);
  document.addEventListener('visibilitychange',visible);
  window.addEventListener('focus',focus);
  window.addEventListener('pageshow',pageShow);
  window[handlersKey]={online,visible,focus,pageShow};
  // Check every 4 seconds, but transfer only one ID unless a new message exists.
  window[timerKey]=setInterval(checkLatest,4000);
}
async function refreshJufraPrivateThreadInPlace(role,conversationId){
  const currentForm=$('#jufraPrivateSend');
  if(!currentForm||currentForm.dataset.conversation!==conversationId||window.__jufraCurrentPortalPage!=='Private Chats')return;
  if(window.__jufraPrivateRefreshRunning){window.__jufraPrivateRefreshPending=true;return;}
  window.__jufraPrivateRefreshRunning=true;
  window.__jufraPrivateConversationId=conversationId;
  try{sessionStorage.setItem('jufra-private-active-conversation',conversationId);}catch(_){}
  try{
    do{
      window.__jufraPrivateRefreshPending=false;
      const html=await renderJufraPrivateChats(currentPortalUser);
      if(window.__jufraCurrentPortalPage!=='Private Chats'||$('#jufraPrivateSend')?.dataset.conversation!==conversationId)break;
      const template=document.createElement('template');template.innerHTML=html.trim();
      const fresh=template.content.querySelector('#jufraPrivateMessages');
      const live=$('#jufraPrivateMessages');
      if(fresh&&live){const keepBottom=live.scrollHeight-live.scrollTop-live.clientHeight<120;live.innerHTML=fresh.innerHTML;if(keepBottom)live.scrollTop=live.scrollHeight;}
    }while(window.__jufraPrivateRefreshPending&&window.__jufraCurrentPortalPage==='Private Chats'&&$('#jufraPrivateSend')?.dataset.conversation===conversationId);
  }catch(error){console.warn('Private chat refresh:',error);}
  finally{window.__jufraPrivateRefreshRunning=false;}
}

function wireJufraPrivateVoiceNotes(conversationId){
  const start=$('#jufraPrivateVoiceStart'),stop=$('#jufraPrivateVoiceStop'),status=$('#jufraPrivateVoiceStatus'),wave=$('#jufraPrivateVoiceWaveform');if(!start)return;
  let recorder=null,stream=null,chunks=[],timer=null,started=0,audioCtx=null,analyser=null,raf=0;
  const cleanup=()=>{if(timer)clearInterval(timer);timer=null;if(raf)cancelAnimationFrame(raf);raf=0;if(audioCtx){audioCtx.close().catch(()=>{});audioCtx=null;}if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}start.hidden=false;start.disabled=false;stop.hidden=true;status.hidden=true;status.textContent='';if(wave)wave.hidden=true;};
  const finish=()=>{if(recorder&&recorder.state!=='inactive')recorder.stop();};
  start.onclick=async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Voice recording is not supported by this browser.');start.disabled=true;status.hidden=false;status.textContent='Requesting microphone…';stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});const types=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'],mime=types.find(t=>MediaRecorder.isTypeSupported?.(t))||'';recorder=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);chunks=[];started=Date.now();recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};recorder.onstop=async()=>{const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'}),duration=Math.max(1,Math.round((Date.now()-started)/1000));cleanup();try{if(blob.size>10*1024*1024)throw new Error('Voice note exceeds 10 MB.');const type=(blob.type||'audio/webm').split(';')[0],ext=type==='audio/mp4'?'m4a':type==='audio/ogg'?'ogg':'webm',path=`${currentPortalUser.id}/${conversationId}/${crypto.randomUUID()}-voice.${ext}`;status.hidden=false;status.textContent='Sending voice note…';const {error:up}=await supabaseClient.storage.from('jufra-private-chat-files').upload(path,blob,{contentType:type,upsert:false});if(up)throw up;const {error}=await supabaseClient.from('jufra_private_messages').insert({conversation_id:conversationId,sender_id:currentPortalUser.id,message:'🎙 Voice note',attachments:[{path,name:`Voice note.${ext}`,mime_type:type,size:blob.size,duration_seconds:duration,kind:'voice_note'}]});if(error){await supabaseClient.storage.from('jufra-private-chat-files').remove([path]);throw error;}notify('Voice note sent.');await loadPortalPage(authenticatedPortalRole,'Private Chats');}catch(e){notify(e.message||'Could not send voice note.');}};recorder.start(250);start.hidden=true;stop.hidden=false;status.textContent='Recording… 0:00';timer=setInterval(()=>{const n=Math.floor((Date.now()-started)/1000);status.textContent=`Recording… ${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;if(n>=120)finish();},500);}catch(e){cleanup();notify(e.message||'Could not start recording.');}};
  stop.onclick=finish;window.__jufraPrivateVoiceCleanup=()=>{if(recorder&&recorder.state!=='inactive'){recorder.onstop=null;try{recorder.stop();}catch(e){}}cleanup();};
}

async function refreshJufraChatMessagesInPlace(role){
  const target=document.querySelector('#jufraChatMessages');if(!target||!currentPortalUser?.id)return;
  if(window.__jufraChatRefreshRunning){window.__jufraChatRefreshPending=true;return;}
  window.__jufraChatRefreshRunning=true;
  try{
    do{
      window.__jufraChatRefreshPending=false;
      const live=document.querySelector('#jufraChatMessages');if(!live)break;
      const keepBottom=live.scrollHeight-live.scrollTop-live.clientHeight<100;
      const html=await renderJufraChatRoom(role,currentPortalUser);
      if(window.__jufraCurrentPortalPage!=='Chat Room'||!document.querySelector('#jufraChatMessages'))break;
      const template=document.createElement('template');template.innerHTML=html.trim();
      const fresh=template.content.querySelector('#jufraChatMessages');
      const current=document.querySelector('#jufraChatMessages');
      if(fresh&&current){current.innerHTML=fresh.innerHTML;if(keepBottom)current.scrollTop=current.scrollHeight;wireJufraChatMessageActions(role);}
    }while(window.__jufraChatRefreshPending&&window.__jufraCurrentPortalPage==='Chat Room');
  }catch(e){console.warn('Chat refresh:',e);}
  finally{window.__jufraChatRefreshRunning=false;}
}
function wireJufraChatMessageActions(role){
  const box=$('#jufraChatMessages');if(!box||box.dataset.actionsWired==='1')return;box.dataset.actionsWired='1';let replyTo=null;
  box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.chatReply||b.dataset.chatCopy||b.dataset.chatEdit||b.dataset.chatDelete||b.dataset.chatPin||b.dataset.chatReact||b.dataset.chatReport;if(!id)return;
    if(b.dataset.chatReply){replyTo=id;const m=window.__jufraChatMessages.find(x=>x.id===id);$('#jufraReplyPreview').hidden=false;$('#jufraReplyPreview').textContent='Replying to: '+(m?.message||'message')+' ';const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.onclick=()=>{replyTo=null;$('#jufraReplyPreview').hidden=true;};$('#jufraReplyPreview').append(cancel);$('#jufraMessageText').focus();return;}
    if(b.dataset.chatCopy){const m=window.__jufraChatMessages.find(x=>x.id===id);try{await navigator.clipboard.writeText(m?.message||'');notify('Message copied.');}catch(e){notify('Could not copy this message.');}return;}
    if(b.dataset.chatEdit){const m=window.__jufraChatMessages.find(x=>x.id===id),value=prompt('Edit your message:',m?.message||'');if(value===null||!value.trim())return;const {error}=await supabaseClient.rpc('jufra_edit_chat_message',{p_message_id:m.id,p_message:value.trim()});if(error)notify(error.message);else await refreshJufraChatMessagesInPlace(role);return;}
    if(b.dataset.chatDelete){if(!confirm('Remove this message?'))return;const result=role==='minister'?await supabaseClient.rpc('jufra_moderate_chat_message',{p_message_id:id,p_action:'remove'}):await supabaseClient.rpc('jufra_delete_own_chat_message',{p_message_id:id});if(result.error)notify(result.error.message);else await refreshJufraChatMessagesInPlace(role);return;}
    if(b.dataset.chatPin){const m=window.__jufraChatMessages.find(x=>x.id===id);const {error}=await supabaseClient.rpc('jufra_moderate_chat_message',{p_message_id:id,p_action:m?.pinned_at?'unpin':'pin'});if(error)notify(error.message);else await refreshJufraChatMessagesInPlace(role);return;}
    if(b.dataset.chatReact){const {data:existing}=await supabaseClient.from('jufra_chat_message_reactions').select('id').eq('message_id',id).eq('user_id',currentPortalUser.id).eq('emoji',b.dataset.emoji).maybeSingle();const result=existing?await supabaseClient.from('jufra_chat_message_reactions').delete().eq('id',existing.id):await supabaseClient.from('jufra_chat_message_reactions').insert({message_id:id,user_id:currentPortalUser.id,emoji:b.dataset.emoji});if(result.error)notify(result.error.message);else await refreshJufraChatMessagesInPlace(role);return;}
    if(b.dataset.chatReport){const reason=prompt('Why are you reporting this message?');if(!reason||reason.trim().length<3)return;const {error}=await supabaseClient.from('jufra_community_reports').insert({reporter_id:currentPortalUser.id,target_type:'message',message_id:id,reason:reason.trim()});if(error)notify(error.message);else notify('Message reported to the Minister.');}
  });
  box.dataset.replyGetter='ready';box._getReplyTo=()=>replyTo;box._clearReplyTo=()=>{replyTo=null;};
}
function wireJufraVoiceNotes(role,roomId){
  const start=$('#jufraVoiceStart'),stop=$('#jufraVoiceStop'),status=$('#jufraVoiceStatus'),waveform=$('#jufraVoiceWaveform');
  if(!start||!roomId)return;
  let recorder=null,stream=null,chunks=[],timer=null,startedAt=0,duration=0,audioContext=null,analyser=null,waveformFrame=0,sending=false;
  const stopTracks=()=>{if(stream){stream.getTracks().forEach(track=>track.stop());stream=null;}};
  const clearTimer=()=>{if(timer){clearInterval(timer);timer=null;}};
  const stopWaveform=()=>{if(waveformFrame)cancelAnimationFrame(waveformFrame);waveformFrame=0;if(audioContext){const ctx=audioContext;audioContext=null;analyser=null;try{ctx.close();}catch(e){}}if(waveform){waveform.hidden=true;waveform.querySelectorAll('i').forEach(bar=>bar.style.height='4px');}};
  const drawWaveform=()=>{if(!analyser||!waveform)return;const values=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(values);const bars=[...waveform.querySelectorAll('i')];bars.forEach((bar,i)=>{const a=Math.floor(i*values.length/bars.length),b=Math.max(a+1,Math.floor((i+1)*values.length/bars.length));let sum=0;for(let j=a;j<b;j++)sum+=values[j];bar.style.height=`${4+Math.round((sum/(b-a))/255*24)}px`;});waveformFrame=requestAnimationFrame(drawWaveform);};
  if(waveform&&!waveform.dataset.built){waveform.innerHTML=Array.from({length:28},()=>'<i></i>').join('');waveform.dataset.built='1';}
  const reset=()=>{clearTimer();stopWaveform();stopTracks();recorder=null;chunks=[];duration=0;sending=false;start.hidden=false;stop.hidden=true;start.disabled=false;status.hidden=true;status.textContent='';};
  const sendRecordedVoice=async(blob)=>{let uploadedPath=null;start.disabled=true;stop.hidden=true;status.hidden=false;status.textContent='Sending voice note…';try{if(blob.size>10*1024*1024)throw new Error('This voice note is larger than 10 MB. Please record a shorter note.');const baseType=(blob.type||'audio/webm').split(';')[0].toLowerCase();const ext=baseType==='audio/mp4'?'m4a':baseType==='audio/ogg'?'ogg':baseType==='audio/aac'?'aac':baseType==='audio/mpeg'?'mp3':'webm';const path=`${currentPortalUser.id}/chat/${crypto.randomUUID()}-voice-note.${ext}`;const {error:uploadError}=await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).upload(path,blob,{contentType:baseType,upsert:false});if(uploadError)throw uploadError;uploadedPath=path;const attachment={path,name:`Voice note.${ext}`,mime_type:baseType,size:blob.size,duration_seconds:duration,kind:'voice_note'};const {error}=await supabaseClient.from('jufra_chat_messages').insert({room_id:roomId,sender_id:currentPortalUser.id,message:'🎙 Voice note',reply_to_id:$('#jufraChatMessages')?$('#jufraChatMessages')._getReplyTo?.()||null:null,attachments:[attachment]});if(error)throw error;if($('#jufraChatMessages')?._clearReplyTo)$('#jufraChatMessages')._clearReplyTo();$('#jufraReplyPreview').hidden=true;reset();notify('Voice note sent.');await refreshJufraChatMessagesInPlace(role);}catch(err){if(uploadedPath)await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).remove([uploadedPath]);reset();notify(err?.message||'Could not send voice note.');}};
  const finishRecording=()=>{if(recorder&&recorder.state!=='inactive')recorder.stop();};
  start.addEventListener('click',async()=>{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notify('Voice recording is not supported by this browser. Try the latest Chrome or Safari.');return;}start.disabled=true;status.hidden=false;status.textContent='Requesting microphone access…';try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});const candidates=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];const mimeType=candidates.find(type=>MediaRecorder.isTypeSupported?.(type))||'';recorder=mimeType?new MediaRecorder(stream,{mimeType}):new MediaRecorder(stream);const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(AudioContextClass&&waveform){audioContext=new AudioContextClass();analyser=audioContext.createAnalyser();analyser.fftSize=128;audioContext.createMediaStreamSource(stream).connect(analyser);waveform.hidden=false;drawWaveform();}chunks=[];startedAt=Date.now();recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};recorder.onerror=()=>{reset();notify('The microphone recording failed. Please try again.');};recorder.onstop=async()=>{clearTimer();stopWaveform();stopTracks();duration=Math.max(1,Math.round((Date.now()-startedAt)/1000));const type=recorder?.mimeType||chunks[0]?.type||'audio/webm';const blob=new Blob(chunks,{type});await sendRecordedVoice(blob);};recorder.start(250);start.hidden=true;stop.hidden=false;status.textContent='Recording… 0:00';timer=setInterval(()=>{const elapsed=Math.floor((Date.now()-startedAt)/1000);status.textContent=`Recording… ${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}`;if(elapsed>=120)finishRecording();},500);}catch(err){reset();notify(err?.name==='NotAllowedError'?'Please allow microphone access to record a voice note.':(err?.message||'Could not access the microphone.'));}});
  stop.addEventListener('click',finishRecording);
  window.__jufraVoiceNoteCleanup=()=>{if(recorder&&recorder.state!=='inactive'){recorder.onstop=null;try{recorder.stop();}catch(e){}}reset();};
}

function wireJufraChatStatus(role,page){
  if(page!=='Chat Room')window.__jufraChatBackGuard=false;
  if(page!=='Chat Room'&&window.__jufraChatRealtimeChannel){supabaseClient.removeChannel(window.__jufraChatRealtimeChannel);window.__jufraChatRealtimeChannel=null;}
  if(page!=='Status'&&window.__jufraStatusRealtimeChannel){supabaseClient.removeChannel(window.__jufraStatusRealtimeChannel);window.__jufraStatusRealtimeChannel=null;}
  if(page==='Chat Room'){
    window.__jufraChatBackGuard=true;
    stopJufraRealtime();const roomId=$('#jufraSendMessage')?.dataset.roomId;
    $('#jufraRefreshChat')?.addEventListener('click',()=>loadPortalPage(role,'Chat Room'));
    $('#jufraChatChannel')?.addEventListener('change',e=>{window.__jufraActiveChatRoomId=e.target.value;window.__jufraChatView='room';window.__jufraChatSearchQuery='';const slug=e.target.selectedOptions[0]?.textContent||'';const roomSlug=window.__jufraChatRoomSlugs?.[e.target.value];if(roomSlug)history.pushState({jufraPortalPage:'Chat Room',jufraChatView:'room',roomSlug},'',`#chat/${encodeURIComponent(roomSlug)}`);loadPortalPage(role,'Chat Room');});
    $('#jufraBackToChannels')?.addEventListener('click',()=>{window.__jufraChatSearchQuery='';if(history.state?.jufraChatView==='room'||history.state?.jufraChatView==='leaders'){history.back();return;}window.__jufraChatView='channels';window.__jufraActiveChatRoomId=null;history.replaceState({jufraPortalPage:'Chat Room',jufraChatView:'channels'},'',location.pathname+location.search);loadPortalPage(role,'Chat Room');});
    document.querySelectorAll('[data-chat-room-card]').forEach(card=>card.addEventListener('click',()=>{window.__jufraActiveChatRoomId=card.dataset.chatRoomCard;window.__jufraChatView='room';window.__jufraChatSearchQuery='';const slug=window.__jufraChatRoomSlugs?.[card.dataset.chatRoomCard];if(slug)history.pushState({jufraPortalPage:'Chat Room',jufraChatView:'room',roomSlug:slug},'',`#chat/${encodeURIComponent(slug)}`);loadPortalPage(role,'Chat Room');}));document.querySelector('[data-chat-leaders]')?.addEventListener('click',()=>{history.pushState({jufraPortalPage:'Chat Room',jufraChatView:'leaders'},'',`#chat/chat-with-leaders`);window.__jufraChatView='leaders';loadPortalPage(role,'Chat Room');});
    document.querySelectorAll('[data-leader-chat-user]').forEach(button=>button.addEventListener('click',async()=>{const otherId=button.dataset.leaderChatUser;if(!otherId||button.disabled)return;button.disabled=true;button.textContent='Opening chat…';try{window.__jufraPrivateChatOtherUserId=otherId;window.__jufraPrivateConversationId=null;window.__jufraPrivateSearchQuery='';window.__jufraChatView='channels';await loadPortalPage(role,'Private Chats');}catch(err){notify(err.message||'Could not open the leader chat.');button.disabled=false;button.textContent='Message leader';}}));
    $('#jufraCreateChannel')?.addEventListener('click',async()=>{const name=prompt('Enter the new channel name:');if(!name||name.trim().length<3)return;const slug=name.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const {error}=await supabaseClient.from('jufra_chat_rooms').insert({room_name:name.trim(),slug,description:'JUFRA community channel',channel_type:'custom',is_active:true,created_by:currentPortalUser.id});if(error)notify(error.message);else{notify('Channel created.');await loadPortalPage(role,'Chat Room');}});
    const runChatSearch=()=>{window.__jufraChatSearchQuery=$('#jufraChatSearch')?.value.trim()||'';loadPortalPage(role,'Chat Room');};
    $('#jufraChatSearchButton')?.addEventListener('click',runChatSearch);
    $('#jufraChatSearch')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();runChatSearch();}});
    $('#jufraChatSearchClear')?.addEventListener('click',()=>{window.__jufraChatSearchQuery='';loadPortalPage(role,'Chat Room');});
    const memberSearch=$('#jufraMemberSearch'),memberResults=$('#jufraMemberSearchResults');memberSearch?.addEventListener('input',()=>{const q=memberSearch.value.trim().toLowerCase();if(!memberResults)return;if(q.length<2){memberResults.innerHTML='';return;}const matches=Array.from(document.querySelectorAll('#jufraMentionMembers option')).map(o=>o.value.slice(1)).filter(n=>n.toLowerCase().includes(q)).slice(0,8);memberResults.innerHTML=matches.length?matches.map(n=>`<button type="button" class="jufra-member-result" data-member-mention="${safeText(n)}">${safeText(n)} <small>Insert mention</small></button>`).join(''):'<small class="muted">No matching names found in the member list.</small>';memberResults.querySelectorAll('[data-member-mention]').forEach(b=>b.onclick=()=>{const field=$('#jufraMessageText');if(field){field.value=(field.value?field.value+' ':'')+'@'+b.dataset.memberMention+' ';field.focus();}memberSearch.value='';memberResults.innerHTML='';});});
    $('#jufraChatSound')?.addEventListener('change',e=>{window.__jufraChatSoundEnabled=e.target.checked;try{localStorage.setItem('jufraChatSoundEnabled',e.target.checked?'1':'0')}catch(err){}});$('#jufraSentColor')?.addEventListener('input',e=>{window.__jufraSentChatColor=e.target.value;document.documentElement.style.setProperty('--jufra-chat-sent-color',e.target.value);try{localStorage.setItem('jufraSentChatColor',e.target.value)}catch(err){}});$('#jufraReceivedColor')?.addEventListener('input',e=>{window.__jufraReceivedChatColor=e.target.value;document.documentElement.style.setProperty('--jufra-chat-received-color',e.target.value);try{localStorage.setItem('jufraReceivedChatColor',e.target.value)}catch(err){}});wireJufraChatMessageActions(role);wireJufraVoiceNotes(role,roomId);
    $('#jufraPostAnnouncement')?.addEventListener('click',async()=>{if(role!=='minister')return;const announcement=prompt('Write the important JUFRA announcement:');if(!announcement||!announcement.trim())return;const announcementRoom=rooms.find(r=>r.slug==='announcements');if(!announcementRoom){notify('The announcements room is not available.');return;}const {error}=await supabaseClient.from('jufra_chat_messages').insert({room_id:announcementRoom.id,sender_id:currentPortalUser.id,message:'📢 IMPORTANT ANNOUNCEMENT\n'+announcement.trim(),attachments:[]});if(error)notify(error.message);else{notify('Important announcement published.');window.__jufraActiveChatRoomId=announcementRoom.id;window.__jufraChatView='room';history.pushState({jufraChat:true},'',`#chat/${encodeURIComponent(announcementRoom.slug)}`);await loadPortalPage(role,'Chat Room');}});
    $('#jufraArchiveChannel')?.addEventListener('click',async()=>{if(!confirm(`Archive the channel "${$('#jufraChatChannel')?.selectedOptions?.[0]?.textContent||'this channel'}"? Existing messages will be preserved.`))return;const {error}=await supabaseClient.from('jufra_chat_rooms').update({is_active:false,updated_at:new Date().toISOString()}).eq('id',roomId);if(error)notify(error.message);else{window.__jufraActiveChatRoomId=null;window.__jufraChatView='channels';history.pushState({jufraChat:true},'',location.pathname+location.search);notify('Channel archived. Messages are preserved.');await loadPortalPage(role,'Chat Room');}});
    $('#jufraSendMessage')?.addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,field=$('#jufraMessageText'),message=field.value.trim(),file=$('#jufraChatFile')?.files?.[0];if(!message&&!file)return;const button=form.querySelector('button[type="submit"]');button.disabled=true;button.textContent='Sending…';try{const attachments=[];if(file){if(file.size>10*1024*1024)throw new Error('Attachments must be 10 MB or smaller.');if(!['image/jpeg','image/png','image/webp','application/pdf','text/plain','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','video/mp4','video/webm'].includes(file.type))throw new Error('This file type is not supported.');const path=`${currentPortalUser.id}/chat/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const {error}=await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;attachments.push({path,name:file.name,mime_type:file.type,size:file.size});}const {error}=await supabaseClient.from('jufra_chat_messages').insert({room_id:roomId,sender_id:currentPortalUser.id,message,reply_to_id:$('#jufraChatMessages')?$('#jufraChatMessages')._getReplyTo?.()||null:null,attachments});if(error)throw error;field.value='';$('#jufraChatFile').value='';if($('#jufraChatMessages')?._clearReplyTo)$('#jufraChatMessages')._clearReplyTo();$('#jufraReplyPreview').hidden=true;await refreshJufraChatMessagesInPlace(role);button.disabled=false;button.textContent='Send';}catch(err){notify(err.message||'Could not send the message.');button.disabled=false;button.textContent='Send message';}});
    if(roomId){const channel=supabaseClient.channel('jufra-chat-'+roomId,{config:{presence:{key:currentPortalUser.id},broadcast:{self:false}}}).on('postgres_changes',{event:'*',schema:'public',table:'jufra_chat_messages',filter:`room_id=eq.${roomId}`},payload=>{if(payload.eventType==='INSERT'&&payload.new?.id)window.__jufraGeneralLastSeenMessageId=payload.new.id;if(payload.eventType==='INSERT'&&payload.new?.sender_id===currentPortalUser.id)return;if(payload.eventType==='INSERT'&&payload.new?.sender_id!==currentPortalUser.id&&window.__jufraChatSoundEnabled){try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(AudioCtx){const ctx=new AudioCtx(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=660;gain.gain.value=.045;osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.12);osc.onended=()=>ctx.close();}}catch(e){}}scheduleJufraChatRefresh('General',()=>refreshJufraChatMessagesInPlace(role));}).on('postgres_changes',{event:'*',schema:'public',table:'jufra_chat_message_reactions'},payload=>{const id=payload.new?.message_id||payload.old?.message_id;if(id&&(window.__jufraChatMessages||[]).some(m=>m.id===id))scheduleJufraChatRefresh('General',()=>refreshJufraChatMessagesInPlace(role));}).on('postgres_changes',{event:'*',schema:'public',table:'jufra_chat_message_reads'},payload=>{const id=payload.new?.message_id||payload.old?.message_id;if(id&&(window.__jufraChatMessages||[]).some(m=>m.id===id))scheduleJufraChatRefresh('General',()=>refreshJufraChatMessagesInPlace(role));}).on('broadcast',{event:'typing'},payload=>{if(payload.payload?.user_id!==currentPortalUser.id){$('#jufraTypingIndicator').textContent=(payload.payload?.name||'A member')+' is typing…';if(window.__jufraTypingTimer)clearTimeout(window.__jufraTypingTimer);window.__jufraTypingTimer=setTimeout(()=>{const el=$('#jufraTypingIndicator');if(el)el.textContent='';},2500);}}).on('presence',{event:'sync'},()=>{const state=channel.presenceState();const count=Object.keys(state).length;$('#jufraChatPresence').textContent=count+' online';}).subscribe(async status=>{if(status==='SUBSCRIBED'){try{await channel.track({user_id:currentPortalUser.id,name:currentPortalDisplayName,online_at:new Date().toISOString()});}catch(trackError){console.warn('General chat presence track:',trackError);}scheduleJufraChatRefresh('General',()=>refreshJufraChatMessagesInPlace(role),0);}else if(['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status)){console.warn('General chat Realtime status:',status);scheduleJufraChatRefresh('General',()=>refreshJufraChatMessagesInPlace(role),0);}});window.__jufraChatRealtimeChannel=channel;
      startJufraChatDeliveryPolling('General','jufra_chat_messages','room_id',roomId,
        ()=>window.__jufraCurrentPortalPage==='Chat Room'&&$('#jufraSendMessage')?.dataset.roomId===roomId,
        ()=>refreshJufraChatMessagesInPlace(role));
      $('#jufraMessageText')?.addEventListener('input',()=>channel.send({type:'broadcast',event:'typing',payload:{user_id:currentPortalUser.id,name:currentPortalDisplayName}}));}
    // Mark the latest messages as read for this member.
    const alreadyRead=new Set((window.__jufraChatReadRows||[]).filter(r=>r.user_id===currentPortalUser.id).map(r=>r.message_id));const ids=(window.__jufraChatMessages||[]).filter(m=>m.sender_id!==currentPortalUser.id&&!alreadyRead.has(m.id)).map(m=>({message_id:m.id,user_id:currentPortalUser.id,read_at:new Date().toISOString()}));if(ids.length)supabaseClient.from('jufra_chat_message_reads').upsert(ids,{onConflict:'message_id,user_id'}).then(({error})=>{if(error)console.warn('Chat read receipt:',error.message);});
  }
  if(page==='Status'){
    if(window.__jufraStatusRealtimeChannel)supabaseClient.removeChannel(window.__jufraStatusRealtimeChannel);
    window.__jufraStatusRealtimeChannel=supabaseClient.channel('jufra-status-feed').on('postgres_changes',{event:'*',schema:'public',table:'jufra_member_statuses'},()=>loadPortalPage(role,'Status')).on('postgres_changes',{event:'INSERT',schema:'public',table:'jufra_status_replies'},()=>loadPortalPage(role,'Status')).on('postgres_changes',{event:'INSERT',schema:'public',table:'jufra_status_reactions'},()=>loadPortalPage(role,'Status')).subscribe();
    $('#jufraRefreshStatus')?.addEventListener('click',()=>loadPortalPage(role,'Status'));
    document.querySelector('[data-status-mine-menu]')?.addEventListener('click',()=>openModal(`<div class="jufra-status-choice"><span class="section-kicker">MY STATUS</span><h2>What would you like to do?</h2><p class="muted">Create a new update or manage the stories you have shared.</p><button type="button" class="btn btn-primary" id="jufraChooseAddStatus">＋ Add new status</button><button type="button" class="btn btn-outline" id="jufraChooseViewStatus">◉ View my status</button><button type="button" class="btn btn-outline btn-small" id="jufraChooseCloseStatus">Cancel</button></div>`));
    document.addEventListener('click',function statusChoiceHandler(e){const t=e.target;if(t?.id==='jufraChooseAddStatus'){document.removeEventListener('click',statusChoiceHandler);closeModal();setTimeout(()=>{const compose=$('#jufraStatusComposeHidden');if(compose)compose.hidden=false;const form=$('#jufraPublishStatus');form?.scrollIntoView({behavior:'smooth',block:'center'});$('#jufraStatusText')?.focus();},80);}else if(t?.id==='jufraChooseViewStatus'){document.removeEventListener('click',statusChoiceHandler);openMyJufraStatuses();}else if(t?.id==='jufraChooseCloseStatus'){document.removeEventListener('click',statusChoiceHandler);closeModal();}});
    $('#jufraStatusFile')?.addEventListener('change',async e=>{const file=e.target.files?.[0],preview=$('#jufraStatusPreview'),musicField=$('#jufraStatusMusicField'),photoEditor=$('#jufraStatusPhotoEditor');$('#jufraStatusFileName').textContent=file?.name||'Optional media · up to 10 MB';if(window.__jufraStatusPreviewUrl){URL.revokeObjectURL(window.__jufraStatusPreviewUrl);window.__jufraStatusPreviewUrl=null;}preview.innerHTML='';preview.hidden=!file;const isPhoto=!!file&&file.type.startsWith('image/');if(photoEditor)photoEditor.hidden=!isPhoto;if(musicField)musicField.hidden=!isPhoto;if(!isPhoto){window.__jufraStatusCropRatio='free';window.__jufraStatusPhotoRotation=0;const musicInput=$('#jufraStatusMusicFile');if(musicInput)musicInput.value='';const musicPreview=$('#jufraStatusMusicPreview');if(musicPreview){musicPreview.pause();musicPreview.removeAttribute('src');musicPreview.hidden=true;}const cropControls=$('#jufraMusicCropControls');if(cropControls)cropControls.hidden=true;const musicName=$('#jufraStatusMusicName');if(musicName)musicName.textContent='Choose an audio track · up to 10 MB';}if(file){window.__jufraStatusPreviewUrl=URL.createObjectURL(file);if(isPhoto){window.__jufraStatusCropRatio='free';window.__jufraStatusPhotoRotation=0;window.__jufraStatusManualCrop=false;window.__jufraManualCrop={x:0,y:0,w:1,h:1};if($('#jufraManualCropControls'))$('#jufraManualCropControls').hidden=true;await jufraRenderStatusPhotoEdit(file,true);}else{const media=document.createElement('video');media.src=window.__jufraStatusPreviewUrl;media.controls=true;media.muted=true;media.playsInline=true;media.alt='Status video preview';preview.append(media);}}});
    document.querySelectorAll('[data-status-ratio]').forEach(btn=>btn.addEventListener('click',async()=>{window.__jufraStatusCropRatio=btn.dataset.statusRatio;window.__jufraStatusManualCrop=false;$('#jufraManualCropControls').hidden=true;$('#jufraStatusManualCrop')?.setAttribute('aria-expanded','false');document.querySelectorAll('[data-status-ratio]').forEach(x=>x.classList.toggle('is-active',x===btn));const file=$('#jufraStatusFile')?.files?.[0];if(file)await jufraRenderStatusPhotoEdit(file,true);}));
    $('#jufraStatusManualCrop')?.addEventListener('click',async()=>{window.__jufraStatusManualCrop=true;window.__jufraStatusCropRatio='free';window.__jufraManualCrop={x:0,y:0,w:1,h:1};const controls=$('#jufraManualCropControls');controls.hidden=false;$('#jufraStatusManualCrop').setAttribute('aria-expanded','true');document.querySelectorAll('[data-status-ratio]').forEach(x=>x.classList.toggle('is-active',x.dataset.statusRatio==='free'));['X','Y'].forEach(k=>$('#jufraCrop'+k).value=0);['W','H'].forEach(k=>$('#jufraCrop'+k).value=100);const file=$('#jufraStatusFile')?.files?.[0];if(file)await jufraRenderStatusPhotoEdit(file,true);});
    ['X','Y','W','H'].forEach(k=>$('#jufraCrop'+k)?.addEventListener('input',async()=>{const c=window.__jufraManualCrop||{x:0,y:0,w:1,h:1};c[k.toLowerCase()]=Number($('#jufraCrop'+k).value)/100; if(k==='X')c.x=Math.min(c.x,1-c.w);if(k==='Y')c.y=Math.min(c.y,1-c.h);if(k==='W')c.w=Math.min(c.w,1-c.x);if(k==='H')c.h=Math.min(c.h,1-c.y);window.__jufraManualCrop=c;const file=$('#jufraStatusFile')?.files?.[0];if(file)await jufraRenderStatusPhotoEdit(file,true);}));
    $('#jufraStatusRotate')?.addEventListener('click',async()=>{window.__jufraStatusPhotoRotation=((window.__jufraStatusPhotoRotation||0)+90)%360;const file=$('#jufraStatusFile')?.files?.[0];if(file)await jufraRenderStatusPhotoEdit(file,true);});;
     $('#jufraStatusMusicFile')?.addEventListener('change',e=>{const file=e.target.files?.[0],player=$('#jufraStatusMusicPreview'),controls=$('#jufraMusicCropControls');$('#jufraStatusMusicName').textContent=file?`${file.name} · Choose up to 30 seconds`:'Choose a song · select a section up to 30 seconds · up to 10 MB';if(window.__jufraStatusMusicPreviewUrl){URL.revokeObjectURL(window.__jufraStatusMusicPreviewUrl);window.__jufraStatusMusicPreviewUrl=null;}if(player){player.pause();player.removeAttribute('src');player.hidden=!file;if(file){window.__jufraStatusMusicPreviewUrl=URL.createObjectURL(file);player.src=window.__jufraStatusMusicPreviewUrl;player.load();player.onloadedmetadata=()=>{const duration=player.duration||0,start=$('#jufraMusicCropStart'),end=$('#jufraMusicCropEnd');if(!duration||!Number.isFinite(duration))return;start.max=Math.max(0,duration-.1);start.value=0;end.max=duration;end.value=Math.min(30,duration);end.step='.1';controls.hidden=false;const track=$('#jufraWaveCrop'),selection=$('#jufraWaveSelection'),bars=$('#jufraWaveBars'),presets=[...controls.querySelectorAll('[data-crop-length]')];if(bars){bars.innerHTML=Array.from({length:84},(_,i)=>`<i style="height:${12+((i*37+i*i*11)%34)}%"></i>`).join('');}let activeLength=Math.min(30,duration);const update=()=>{let a=Number(start.value),b=Number(end.value);if(b-a>30){if(document.activeElement===start)b=Math.min(duration,a+30);else a=Math.max(0,b-30);}if(b<=a)b=Math.min(duration,a+.1);start.value=a;end.value=b;const pctA=duration?a/duration*100:0,pctB=duration?b/duration*100:100;if(selection){selection.style.left=pctA+'%';selection.style.width=Math.max(.5,pctB-pctA)+'%';}$('#jufraMusicCropStartLabel').textContent=jufraFormatAudioTime(a);$('#jufraMusicCropEndLabel').textContent=jufraFormatAudioTime(b);$('#jufraMusicCropLength').textContent=`${Math.round((b-a)*10)/10}s selected`;presets.forEach(btn=>btn.classList.toggle('is-active',Math.abs((b-a)-Number(btn.dataset.cropLength))<.6));};start.oninput=update;end.oninput=update;presets.forEach(btn=>btn.onclick=()=>{activeLength=Math.min(Number(btn.dataset.cropLength),duration);let a=Number(start.value);if(a+activeLength>duration)a=Math.max(0,duration-activeLength);start.value=a;end.value=a+activeLength;update();});let drag=null;const positionAt=clientX=>{const rect=track.getBoundingClientRect();return Math.max(0,Math.min(duration,(clientX-rect.left)/Math.max(1,rect.width)*duration));};const leftHandle=track?.querySelector('[data-crop-handle="start"]'),rightHandle=track?.querySelector('[data-crop-handle="end"]');track?.addEventListener('pointerdown',e=>{const handle=e.target.closest('[data-crop-handle]');const insideSelection=e.target.closest('#jufraWaveSelection');if(!handle&&!insideSelection)return;e.preventDefault();e.stopPropagation();const a=Number(start.value),b=Number(end.value);drag=handle?{mode:handle.dataset.cropHandle,pointerId:e.pointerId}:{mode:'move',pointerId:e.pointerId,origin:positionAt(e.clientX),start:a,end:b};try{track.setPointerCapture(e.pointerId);}catch(_){}},{passive:false});track?.addEventListener('pointermove',e=>{if(!drag||drag.pointerId!==e.pointerId)return;e.preventDefault();const point=positionAt(e.clientX);let a=Number(start.value),b=Number(end.value);if(drag.mode==='move'){const delta=point-drag.origin;const length=drag.end-drag.start;a=Math.max(0,Math.min(duration-length,drag.start+delta));b=a+length;}else if(drag.mode==='start'){a=Math.max(0,Math.min(b-.5,point));if(b-a>30)a=b-30;}else{b=Math.min(duration,Math.max(a+.5,point));if(b-a>30)b=a+30;}start.value=a;end.value=b;update();},{passive:false});const finishDrag=e=>{if(drag&&drag.pointerId===e.pointerId)drag=null;};track?.addEventListener('pointerup',finishDrag);track?.addEventListener('pointercancel',finishDrag);track?.addEventListener('lostpointercapture',()=>{drag=null;});update();};player.ontimeupdate=()=>{const end=Number($('#jufraMusicCropEnd')?.value||30),start=Number($('#jufraMusicCropStart')?.value||0);if(player.currentTime<start){player.currentTime=start;}else if(player.currentTime>=end){player.pause();player.currentTime=start;}};player.onplay=()=>{const start=Number($('#jufraMusicCropStart')?.value||0);if(player.currentTime<start||player.currentTime>=Number($('#jufraMusicCropEnd')?.value||30))player.currentTime=start;};}}});
    document.querySelectorAll('[data-status-open]').forEach(b=>b.onclick=()=>openJufraStatus(b.dataset.statusOpen));
    $('#jufraPublishStatus')?.addEventListener('submit',async e=>{e.preventDefault();const text=$('#jufraStatusText').value.trim();let file=$('#jufraStatusFile')?.files?.[0];const musicFile=$('#jufraStatusMusicFile')?.files?.[0];if(!text&&!file){notify('Write a status or choose a photo/video.');return;}if(musicFile&&(!file||!file.type.startsWith('image/'))){notify('Music can be added to photo statuses only.');return;}const button=e.currentTarget.querySelector('button[type="submit"]');button.disabled=true;button.textContent='Publishing…';let uploadedPaths=[];try{let mediaPath=null,mediaType='text',musicPath=null;if(file&&file.type.startsWith('image/'))file=await jufraRenderStatusPhotoEdit(file,false);if(file){if(file.size>10*1024*1024)throw new Error('Status media must be 10 MB or smaller.');if(!['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm'].includes(file.type))throw new Error('Choose a supported image or MP4/WebM video.');mediaType=file.type.startsWith('video/')?'video':'image';mediaPath=`${currentPortalUser.id}/statuses/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const {error}=await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).upload(mediaPath,file,{contentType:file.type,upsert:false});if(error)throw error;uploadedPaths.push(mediaPath);}let trimmedMusic=null;if(musicFile){if(musicFile.size>10*1024*1024)throw new Error('Music file must be 10 MB or smaller.');if(!['audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/webm'].includes(musicFile.type)&&!(/\.(mp3|m4a|aac|ogg|wav)$/i.test(musicFile.name)))throw new Error('Choose an MP3, M4A, AAC, OGG or WAV audio file.');const cropStart=Number($('#jufraMusicCropStart')?.value||0),cropEnd=Number($('#jufraMusicCropEnd')?.value||30);if(cropEnd<=cropStart||cropEnd-cropStart>30.05)throw new Error('Select a valid song section up to 30 seconds.');trimmedMusic=await jufraCreateTrimmedMusic(musicFile,cropStart,cropEnd);musicPath=`${currentPortalUser.id}/statuses/${crypto.randomUUID()}-${trimmedMusic.name}`;const {error}=await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).upload(musicPath,trimmedMusic,{contentType:'audio/wav',upsert:false});if(error)throw error;uploadedPaths.push(musicPath);}const {error}=await supabaseClient.from('jufra_member_statuses').insert({author_id:currentPortalUser.id,status_text:text,caption:null,media_path:mediaPath,media_type:mediaType,music_path:musicPath,music_name:musicFile?`${musicFile.name} · ${jufraFormatAudioTime(Number($('#jufraMusicCropStart')?.value||0))}–${jufraFormatAudioTime(Number($('#jufraMusicCropEnd')?.value||30))}`:null,visibility:'all_members',expires_at:new Date(Date.now()+24*60*60*1000).toISOString()});if(error)throw error;notify('Status published.');if(window.__jufraStatusPreviewUrl){URL.revokeObjectURL(window.__jufraStatusPreviewUrl);window.__jufraStatusPreviewUrl=null;}if(window.__jufraStatusMusicPreviewUrl){URL.revokeObjectURL(window.__jufraStatusMusicPreviewUrl);window.__jufraStatusMusicPreviewUrl=null;}await loadPortalPage(role,'Status');}catch(err){if(uploadedPaths.length)await supabaseClient.storage.from(JUFRA_COMMUNITY_BUCKET).remove(uploadedPaths);notify(err.message||'Could not publish status.');button.disabled=false;button.textContent='Publish status';}});
  }
}



// Public community gallery: published photos are visible on the homepage without login.
async function loadPublicCommunityGallery(){
 const target=document.getElementById('publicCommunityGallery');if(!target||!supabaseClient)return;
 try{const rows=await dbRows('jufra_gallery_photos','id,caption,image_path,created_at',q=>q.eq('is_published',true).order('created_at',{ascending:false}).limit(12));
 if(!rows.length)return;
 target.className='jufra-public-gallery-grid';target.innerHTML=rows.map(p=>{const {data}=supabaseClient.storage.from('jufra-community-gallery').getPublicUrl(p.image_path);return `<figure class="jufra-public-gallery-item"><img loading="lazy" decoding="async" src="${esc(data.publicUrl)}" alt="${esc(p.caption||'JUFRA community photograph')}"><figcaption>${esc(p.caption||'JUFRA Manyama community moment')}</figcaption></figure>`;}).join('');
 }catch(e){console.info('Community gallery is not configured yet:',e.message);}
}
loadPublicCommunityGallery();
if(supabaseClient&&!window.__jufraPublicGalleryChannel){window.__jufraPublicGalleryChannel=supabaseClient.channel('jufra-public-gallery').on('postgres_changes',{event:'*',schema:'public',table:'jufra_gallery_photos'},()=>loadPublicCommunityGallery()).subscribe();}

// Restore an existing Supabase session after every page load.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialisePortalSessionRestoration, {once:true});
else initialisePortalSessionRestoration();
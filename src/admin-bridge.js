import { supabase } from './supabase.js';

// ─── SUPABASE AUTH OVERRIDE ──────────────────────────────────────
// Replace the localStorage-based auth with Supabase auth

let sessionReady = false;

async function supabaseLogin(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return error.message;
  return null;
}

async function supabaseLogout() {
  await supabase.auth.signOut();
}

async function checkSupabaseSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

// Password reset
window.doResetPassword = async function() {
  const email = document.getElementById('loginEmail').value.trim();
  const errEl = document.getElementById('loginError');
  const successEl = document.getElementById('loginSuccess');
  errEl.textContent = '';
  successEl.textContent = '';

  if (!email) {
    errEl.textContent = 'Veuillez entrer votre adresse e-mail.';
    return;
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + '/admin.html#reset-password',
  });

  if (error) {
    errEl.textContent = error.message;
  } else {
    successEl.textContent = 'Un lien de reinitialisation a ete envoye a votre adresse e-mail.';
  }
};

// Handle password reset callback
(async function handleResetCallback() {
  if (window.location.hash.includes('reset-password')) {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const newPass = prompt('Entrez votre nouveau mot de passe :');
      if (newPass && newPass.length >= 6) {
        const { error } = await supabase.auth.updateUser({ password: newPass });
        if (error) {
          alert('Erreur : ' + error.message);
        } else {
          alert('Mot de passe mis a jour avec succes.');
          window.location.hash = '';
          window.location.reload();
        }
      } else if (newPass) {
        alert('Le mot de passe doit contenir au moins 6 caracteres.');
      }
    }
  }
})();

// Override doLogin
window.doLogin = async function() {
  const e = document.getElementById('loginEmail').value.trim();
  const p = document.getElementById('loginPassword').value;
  const errMsg = await supabaseLogin(e, p);
  if (!errMsg) {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    await loadAllData();
    window.initApp();
  } else {
    document.getElementById('loginError').textContent = errMsg;
    document.getElementById('loginPassword').style.borderColor = '#c06060';
    setTimeout(function() {
      document.getElementById('loginPassword').style.borderColor = '';
    }, 1500);
  }
};

window.doLogout = async function() {
  await supabaseLogout();
  location.reload();
};

// ─── DATA LAYER ──────────────────────────────────────────────────
// Cache data locally so synchronous getClients()/saveClients() still work,
// but persist changes to Supabase asynchronously.

let clientsCache = [];
let projectsCache = [];
let invoicesCache = [];

async function loadAllData() {
  const [clientsRes, projectsRes, invoicesRes] = await Promise.all([
    supabase.from('clients').select('*').order('id', { ascending: false }),
    supabase.from('projects').select('*').order('id', { ascending: false }),
    supabase.from('invoices').select('*').order('id', { ascending: false }),
  ]);

  clientsCache = (clientsRes.data || []).map(mapClientFromDb);
  projectsCache = (projectsRes.data || []).map(mapProjectFromDb);
  invoicesCache = (invoicesRes.data || []).map(mapInvoiceFromDb);

  // Sync to localStorage so existing code reads it
  localStorage.setItem('bbs_clients', JSON.stringify(clientsCache));
  localStorage.setItem('bbs_suivi', JSON.stringify(projectsCache));
  localStorage.setItem('bbs_invoices', JSON.stringify(invoicesCache));
}

function mapClientFromDb(row) {
  return {
    id: row.id,
    date: row.created_at,
    prenom: row.prenom || '',
    nom: row.nom || '',
    email: row.email || '',
    tel: row.tel || '',
    projet: row.projet || '',
    avancement: row.avancement || '',
    budget: row.budget || '',
    preoccupation: row.preoccupation || '',
    surface: row.surface || '',
    ville: row.ville || '',
    description: row.description || '',
    photos: row.photos || '',
    status: row.status || 'new',
    notes: row.notes || '',
    space: row.space || {},
    admin: row.admin || {},
    files: row.files || []
  };
}

function mapProjectFromDb(row) {
  return {
    id: row.id,
    name: row.name || '',
    type: row.type || 'renovation',
    status: row.status || 'encours',
    start: row.start_date || '',
    end: row.end_date || '',
    budget: row.budget || 0,
    desc: row.description || '',
    clientId: row.client_id || 0,
    clientName: row.client_name || '',
    steps: row.steps || [],
    events: row.events || []
  };
}

function mapInvoiceFromDb(row) {
  return {
    id: row.id,
    type: row.type || 'devis',
    num: row.num || '',
    date: row.date || '',
    due: row.due || '',
    status: row.status || 'draft',
    tva: row.tva || 20,
    currency: row.currency || 'EUR',
    clientId: row.client_id || 0,
    cname: row.cname || '',
    caddr1: row.caddr1 || '',
    ccity: row.ccity || '',
    cemail: row.cemail || '',
    ctel: row.ctel || '',
    lines: row.lines || [],
    note_int: row.note_int || '',
    conditions: row.conditions || '',
    totalHT: row.total_ht || 0,
    totalTVA: row.total_tva || 0,
    totalTTC: row.total_ttc || 0
  };
}

// ─── OVERRIDE saveClients to also persist to Supabase ────────────
const origSaveClients = window.saveClients;
window.saveClients = function(arr) {
  localStorage.setItem('bbs_clients', JSON.stringify(arr));
  syncClientsToSupabase(arr);
};

async function syncClientsToSupabase(arr) {
  const currentIds = arr.map(c => c.id);
  const oldIds = clientsCache.map(c => c.id);

  // Find deleted
  const deleted = oldIds.filter(id => !currentIds.includes(id));
  for (const id of deleted) {
    await supabase.from('clients').delete().eq('id', id);
  }

  // Upsert all current
  for (const client of arr) {
    const row = {
      id: client.id,
      created_at: client.date || new Date().toISOString(),
      prenom: client.prenom || '',
      nom: client.nom || '',
      email: client.email || '',
      tel: client.tel || '',
      projet: client.projet || '',
      avancement: client.avancement || '',
      budget: client.budget || '',
      preoccupation: client.preoccupation || '',
      surface: client.surface || '',
      ville: client.ville || '',
      description: client.description || '',
      photos: client.photos || '',
      status: client.status || 'new',
      notes: client.notes || '',
      space: client.space || {},
      admin: client.admin || {},
      files: client.files || []
    };
    await supabase.from('clients').upsert(row, { onConflict: 'id' });
  }

  clientsCache = arr;
}

// ─── OVERRIDE saveProjects to also persist to Supabase ───────────
const origSaveProjects = window.saveProjects;
window.saveProjects = function(arr) {
  localStorage.setItem('bbs_suivi', JSON.stringify(arr));
  syncProjectsToSupabase(arr);
};

async function syncProjectsToSupabase(arr) {
  const currentIds = arr.map(p => p.id);
  const oldIds = projectsCache.map(p => p.id);

  const deleted = oldIds.filter(id => !currentIds.includes(id));
  for (const id of deleted) {
    await supabase.from('projects').delete().eq('id', id);
  }

  for (const project of arr) {
    const row = {
      id: project.id,
      name: project.name || '',
      type: project.type || 'renovation',
      status: project.status || 'encours',
      start_date: project.start || '',
      end_date: project.end || '',
      budget: project.budget || 0,
      description: project.desc || '',
      client_id: project.clientId || 0,
      client_name: project.clientName || '',
      steps: project.steps || [],
      events: project.events || []
    };
    await supabase.from('projects').upsert(row, { onConflict: 'id' });
  }

  projectsCache = arr;
}

// ─── OVERRIDE saveInvoices to also persist to Supabase ───────────
const origSaveInvoices = window.saveInvoices;
window.saveInvoices = function(arr) {
  localStorage.setItem('bbs_invoices', JSON.stringify(arr));
  syncInvoicesToSupabase(arr);
};

async function syncInvoicesToSupabase(arr) {
  const currentIds = arr.map(i => i.id);
  const oldIds = invoicesCache.map(i => i.id);

  const deleted = oldIds.filter(id => !currentIds.includes(id));
  for (const id of deleted) {
    await supabase.from('invoices').delete().eq('id', id);
  }

  for (const inv of arr) {
    const row = {
      id: inv.id,
      type: inv.type || 'devis',
      num: inv.num || '',
      date: inv.date || '',
      due: inv.due || '',
      status: inv.status || 'draft',
      tva: inv.tva || 20,
      currency: inv.currency || 'EUR',
      client_id: inv.clientId || 0,
      cname: inv.cname || '',
      caddr1: inv.caddr1 || '',
      ccity: inv.ccity || '',
      cemail: inv.cemail || '',
      ctel: inv.ctel || '',
      lines: inv.lines || [],
      note_int: inv.note_int || '',
      conditions: inv.conditions || '',
      total_ht: inv.totalHT || 0,
      total_tva: inv.totalTVA || 0,
      total_ttc: inv.totalTTC || 0
    };
    await supabase.from('invoices').upsert(row, { onConflict: 'id' });
  }

  invoicesCache = arr;
}

// ─── SESSION CHECK ON LOAD ───────────────────────────────────────
(async function() {
  const session = await checkSupabaseSession();
  if (session) {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    await loadAllData();
    window.initApp();
  }
})();

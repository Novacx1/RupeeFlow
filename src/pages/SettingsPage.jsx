import PageHeader from '../components/layout/PageHeader.jsx'
import { supabase } from '../lib/supabase.js'
import { useEffect, useState } from 'react'
import Papa from "papaparse";
import { applyAppearancePreferences, DEFAULT_APPEARANCE_PREFERENCES, readAppearancePreferences, saveAppearancePreferences } from '../utils/appearancePreferences.js'
const Toggle = ({ label, description, checked = true, onChange }) => (
  <label className="settings-option">
    <span className="settings-option-copy"><strong>{label}</strong><small>{description}</small></span>
    <input className="settings-toggle" type="checkbox" aria-label={label} {...(onChange ? { checked, onChange } : { defaultChecked: checked })} />
  </label>
)

const Segmented = ({ label, options, selected, onSelect }) => (
  <div className="settings-option">
    <strong>{label}</strong>
    <div className="settings-segmented" role="group" aria-label={label}>
      {options.map((option) => <button aria-pressed={option === selected} className={option === selected ? 'is-selected' : ''} key={option} onClick={() => onSelect(option)} type="button">{option}</button>)}
    </div>
  </div>
)

export default function SettingsPage() {
  const [categories, setCategories] = useState([]);
  const [monthlybudget, setMonthlybudget] = useState(0);
  const [savedBudget, setSavedBudget] = useState(0);
  const budgetIsDirty = Number(monthlybudget || 0) !== Number(savedBudget || 0);
  const [skipdulp, setSkipdulp] = useState(true);
  const [savedSkipDuplicates, setSavedSkipDuplicates] = useState(true);
  const skipDuplicatesIsDirty = skipdulp !== savedSkipDuplicates;
  const [defaultSource, setDefaultSource] = useState('UPI');
  const [savedDefaultSource, setSavedDefaultSource] = useState('UPI');
  const defaultSourceIsDirty = defaultSource !== savedDefaultSource;
  const defaultAlertPreferences = { budgetAlertsEnabled: true, alertThreshold: 80, weeklyNoteEnabled: true };
  const [alertPreferences, setAlertPreferences] = useState(defaultAlertPreferences);
  const [savedAlertPreferences, setSavedAlertPreferences] = useState(defaultAlertPreferences);
  const alertPreferencesAreDirty = Object.keys(defaultAlertPreferences).some((key) => alertPreferences[key] !== savedAlertPreferences[key]);
  const [appearancePreferences, setAppearancePreferences] = useState(readAppearancePreferences)
  const [savedAppearancePreferences, setSavedAppearancePreferences] = useState(readAppearancePreferences)
  const appearanceIsDirty = Object.keys(DEFAULT_APPEARANCE_PREFERENCES).some((key) => appearancePreferences[key] !== savedAppearancePreferences[key])
  const hasSupabaseChanges = budgetIsDirty || skipDuplicatesIsDirty || defaultSourceIsDirty || alertPreferencesAreDirty
  const hasUnsavedChanges = hasSupabaseChanges || appearanceIsDirty
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [newcat, setnewcat] = useState("");
  const [isdownloading, setIsdownloading] = useState(false);
  async function exportCSV() {
    setIsdownloading(true);
    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();
      if (userError || !user) {
        console.error("User not authenticated");
        return;
      }
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id);
      if (error) {
        console.error("Error fetching transactions:", error);
        return;
      }
      if (!data || data.length === 0) {
        return;
      }
      const csv = Papa.unparse(data);
      const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "RupeeFlow-transactions.csv";
      link.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsdownloading(false);
    }
  }
  const budgetchange = (e) => {
    setMonthlybudget(e.target.value);
  }
    async function duplic() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();
  
      if (authError || !user) {
        console.error(authError || 'No signed-in user found.');
        return;
      }
      const { data, error } = await supabase
        .from('Settings')
        .select('user_allow_repeat, user_source')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) {
        console.error(error);
        return;
      }
      const shouldSkipDuplicates = !(data?.user_allow_repeat ?? false);
      setSkipdulp(shouldSkipDuplicates);
      setSavedSkipDuplicates(shouldSkipDuplicates);
      setDefaultSource(data?.user_source || 'UPI');
      setSavedDefaultSource(data?.user_source || 'UPI');
    }
  const fetchbudget = async() => {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error(authError || 'No signed-in user found.');
      return;
    }
    const { data, error } = await supabase.from('Settings').select('user_budget').eq('user_id', user.id).maybeSingle();
    if (error) {
      console.error(error);
      return;
    }
    const budget = Number(data?.user_budget ?? 0);
    setMonthlybudget(budget);
    setSavedBudget(budget);
  }
  async function fetchAlertPreferences() {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session?.user) {
      if (sessionError) console.error(sessionError);
      return;
    }
    const { data, error } = await supabase
      .from('Settings')
      .select('user_budget_alert_enabled, user_alert_threshold, user_weekly_note_enabled')
      .eq('user_id', session.user.id)
      .maybeSingle();
    if (error) {
      console.error('Could not fetch alert settings:', error);
      return;
    }
    const saved = {
      budgetAlertsEnabled: data?.user_budget_alert_enabled ?? true,
      alertThreshold: Number(data?.user_alert_threshold ?? 80),
      weeklyNoteEnabled: data?.user_weekly_note_enabled ?? true,
    };
    setAlertPreferences(saved);
    setSavedAlertPreferences(saved);
  }
  async function handleremove(id)
  {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.user) return console.error(sessionError || "No signed-in user found.");
      const filtered = categories.filter((c) => c.id !== id);
      const { error } = await supabase
        .from("Settings")
        .update({ user_category: filtered })
        .eq("user_id", session.user.id);
      if (error) return console.error(error);
      setCategories(filtered);
  }
 async function  fetchcategories()
 {
   const { data: { session }, error: sessionError } = await supabase.auth.getSession();
   if (sessionError || !session?.user) return console.error(sessionError || 'No signed-in user found.');
   const { data, error } = await supabase.from("Settings").select("user_category").eq('user_id',session.user.id).maybeSingle();
   if (error) return console.error(error);
   setCategories(Array.isArray(data?.user_category) ? data.user_category : []);
 }
  const deleteall = async () => {
    const {data: { user},error: transactionError } = await supabase
      .from("transactions")
      .delete()
      .eq("user_id", user.id);
    
    if (transactionError) {
      console.error(transactionError);
      return;
    }
    const { error: fileError } = await supabase
      .from("Recent_Import")
      .delete()
      .eq("user_id", user.id);
    
    if (fileError) {
      console.error(fileError);
      return;
    }
  }
  const storecat = async () => {
    const name = newcat.trim();
    if (!name || categories.some((category) => category.name?.trim().toLowerCase() === name.toLowerCase())) return;
    const updatedCategories = [
      ...categories,
      { id: crypto.randomUUID(), name },
    ];
    const { data: { user } } = await supabase.auth.getUser();
     if (!user)
      return;
     const { error } = await supabase
        .from("Settings")
        .upsert({
          user_id: user.id,
          user_category: updatedCategories 
        }, {
          onConflict: 'user_id'
        });
     if (error) return console.error(error);
     setCategories(updatedCategories);
     setnewcat("");
   };
  useEffect(() => {
    fetchbudget();
    fetchcategories();
    duplic();
    fetchAlertPreferences();
  }, []);
  useEffect(() => {
    applyAppearancePreferences(appearancePreferences)
  }, [appearancePreferences])
  const saveSettings = async() => {
    setIsSavingSettings(true);
    if (hasSupabaseChanges) {
      const { data: { session }, error: authError } = await supabase.auth.getSession();
      if (authError || !session?.user) {
        setIsSavingSettings(false);
        console.error(authError || 'No signed-in user found.');
        return;
      }
      const changes = { user_id: session.user.id };
      if (budgetIsDirty) changes.user_budget = Number(monthlybudget);
      if (skipDuplicatesIsDirty) changes.user_allow_repeat = !skipdulp;
      if (defaultSourceIsDirty) changes.user_source = defaultSource;
      if (alertPreferencesAreDirty) {
        changes.user_budget_alert_enabled = alertPreferences.budgetAlertsEnabled;
        changes.user_alert_threshold = alertPreferences.alertThreshold;
      changes.user_weekly_note_enabled = alertPreferences.weeklyNoteEnabled;
      }

      const { error } = await supabase.from('Settings').upsert(changes, { onConflict: 'user_id' });
      if (error) {
        setIsSavingSettings(false);
        console.error(error);
        return;
      }
    }
    setIsSavingSettings(false);
    if (budgetIsDirty) setSavedBudget(Number(monthlybudget || 0));
    if (skipDuplicatesIsDirty) setSavedSkipDuplicates(skipdulp);
    if (defaultSourceIsDirty) setSavedDefaultSource(defaultSource);
    if (alertPreferencesAreDirty) setSavedAlertPreferences({ ...alertPreferences });
    if (appearanceIsDirty) {
      saveAppearancePreferences(appearancePreferences);
      setSavedAppearancePreferences({ ...appearancePreferences });
    }
  }
  return (
    <div className="app-page min-h-screen bg-paper text-ink antialiased">
      <PageHeader />
      <main className="settings-page mx-auto w-full max-w-6xl px-6 pb-20 pt-10 lg:px-12 lg:pt-14">
        <header className="settings-page-heading">
          <p className="eyebrow">Your account</p>
          <h1>Settings</h1>
          <p>Tune RupeeFlow to the way you spend.</p>
        </header>

        <div className="settings-panels">
          <section className="settings-panel settings-plan" aria-labelledby="settings-plan-title">
            <div className="settings-panel-heading">
              <div><span className="settings-kicker">Your monthly plan</span><h2 id="settings-plan-title">What you plan to spend</h2></div>
            </div>
            <div className="settings-plan-content">
              <div className="settings-budget-preview"><span className="settings-kicker">Monthly budget</span><strong>₹{Number(monthlybudget || 0).toLocaleString('en-IN')}</strong><p>Your Journal shows what’s left of this each month.</p></div>
              <div className="settings-options">
                <label className="settings-option"><strong>Monthly budget</strong><span className="settings-input-wrap"><span>₹</span><input aria-label="Monthly budget" type="number" min="0" value={monthlybudget} onChange={budgetchange} /></span></label>
              </div>
            </div>
          </section>

          <section className="settings-panel" aria-labelledby="settings-categories-title">
            <div className="settings-panel-heading"><div><span className="settings-kicker">Categories</span><h2 id="settings-categories-title">How you group spending</h2></div><span className="settings-count">{categories.length} categories</span></div>
            <ul className="settings-category-list">
              {categories.map((category, index) => <li key={category.id}><span className={`settings-category-dot tone-${index % 4}`} /><span>{category.name}</span><button type="button" onClick={()=>handleremove(category.id)}>Remove</button></li>)}
              {!categories.length && <li className="settings-category-empty">No categories saved yet.</li>}
            </ul>
            <div className="settings-add-category"><input value={newcat} onChange={(e)=>setnewcat(e.target.value)} aria-label="New category name" placeholder="New category name" /><button onClick={storecat}  type="button">Add category</button></div>
          </section>

          <section className="settings-panel" aria-labelledby="settings-import-title">
            <div className="settings-panel-heading"><div><span className="settings-kicker">Imports</span><h2 id="settings-import-title">When a statement arrives</h2></div></div>
            <div className="settings-options">
              <label className="settings-option"><span className="settings-option-copy"><strong>Default source</strong><small>Pre-selected when you choose a statement.</small></span><select aria-label="Default source" value={defaultSource} onChange={(event) => setDefaultSource(event.target.value)}><option>UPI</option><option>Bank statement</option><option>Other</option></select></label>
              <Toggle checked={skipdulp} onChange={(event) => setSkipdulp(event.target.checked)} label="Skip duplicates" description="Ignore entries you’ve already added." />
            </div>
          </section>

          <section className="settings-panel settings-alerts" aria-labelledby="settings-alerts-title">
            <div className="settings-panel-heading"><div><span className="settings-kicker">Alerts</span><h2 id="settings-alerts-title">When RupeeFlow speaks up</h2></div></div>
            <div className="settings-options">
              <Toggle label="Budget alerts" description="Tell me when I’m close to my monthly budget." checked={alertPreferences.budgetAlertsEnabled} onChange={(event) => setAlertPreferences((current) => ({ ...current, budgetAlertsEnabled: event.target.checked }))} />
              <label className="settings-option"><span className="settings-option-copy"><strong>Alert at</strong><small>Share of your budget used.</small></span><span className="settings-range"><input type="range" min="10" max="100" step="5" value={alertPreferences.alertThreshold} disabled={!alertPreferences.budgetAlertsEnabled} onChange={(event) => setAlertPreferences((current) => ({ ...current, alertThreshold: Number(event.target.value) }))} aria-label="Budget alert threshold" /><b>{alertPreferences.alertThreshold}%</b></span></label>
              <Toggle label="A weekly note" description="A short read on your week, every Monday." checked={alertPreferences.weeklyNoteEnabled} onChange={(event) => setAlertPreferences((current) => ({ ...current, weeklyNoteEnabled: event.target.checked }))} />
            </div>
          </section>

          <section className="settings-panel settings-appearance" aria-labelledby="settings-appearance-title">
            <div className="settings-panel-heading"><div><span className="settings-kicker">Appearance</span><h2 id="settings-appearance-title">How it looks on this device</h2></div></div>
            <div className="settings-options">
              <Segmented label="Theme" options={['System', 'Light', 'Dark']} selected={appearancePreferences.theme} onSelect={(theme) => setAppearancePreferences((current) => ({ ...current, theme }))} />
            </div>
          </section>

          <section className="settings-panel settings-data" aria-labelledby="settings-data-title">
            <div className="settings-panel-heading"><div><span className="settings-kicker">Your data</span><h2 id="settings-data-title">Keep it, move it, or clear it</h2></div></div>
            <div className="settings-privacy-note"><strong>Your money stays yours.</strong><span>Export your entries or delete them whenever you like.</span></div>
            <div className="settings-option"><span className="settings-option-copy"><strong>Export entries</strong><small>Download everything as a CSV file.</small></span><button className="settings-secondary-button" onClick={exportCSV} disabled={isdownloading} type="button">{isdownloading ? 'Exporting…' : 'Export CSV'}</button></div>
            <div className="settings-option"><span className="settings-option-copy"><strong>Delete all entries</strong><small>Removes every transaction. Categories and settings stay.</small></span><button onClick={deleteall} className="settings-danger-button" type="button">Delete entries</button></div>
          </section>
        </div>
        {hasUnsavedChanges && <div className="settings-unsaved-bar" role="status"><span>You have unsaved settings changes.</span><div><button type="button" className="settings-cancel" disabled={isSavingSettings} onClick={() => { setMonthlybudget(savedBudget); setSkipdulp(savedSkipDuplicates); setDefaultSource(savedDefaultSource); setAlertPreferences({ ...savedAlertPreferences }); setAppearancePreferences({ ...savedAppearancePreferences }); }}>Cancel</button><button className="settings-save" type="button" disabled={isSavingSettings} onClick={saveSettings}>{isSavingSettings ? 'Saving…' : 'Save changes'} <span aria-hidden="true">→</span></button></div></div>}
      </main>
    </div>
  )
}

import { translate } from 'pdf-lib';
import { useState,useEffect } from 'react';
import { Link } from 'react-router'
import { supabase } from '../../lib/supabase';
export default function RecentImports({ recent = [], setRecentImports, isLoading = false }) {
  const [isMouted, setisMouted] = useState(false);
  async function handledelete(fileId) {
    setisMouted(true);
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error("Not signed in:", authError?.message);
        return;
      }
      const { error: txError } = await supabase
        .from("transactions")
        .delete()
        .eq("user_id", user.id)
        .eq("File_Id", fileId);
      if (txError) {
        console.error("Could not delete transactions:", txError.message);
        return;
      }
      const { error: importError } = await supabase
        .from("Recent_Import")
        .delete()
        .eq("user_id", user.id)
        .eq("File_Id", fileId);
      if (importError) {
        console.error("Could not delete recent import:", importError.message);
        return;
      }
      setRecentImports((currentImports) =>
        currentImports.filter((item) => item.id !== fileId && item.fileId !== fileId)
      );
    } finally {
      setisMouted(false);
    }
  }
  return (
    <section className="connected-accounts border-t border-line pt-8" aria-labelledby="accounts-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">YOUR IMPORTS</div>
          <h2 id="accounts-heading" className="mt-2 text-2xl tracking-tight">Recently added</h2>
        </div>
        <span className="quiet-label">{recent.length ? `${recent.length} IMPORT${recent.length === 1 ? '' : 'S'}` : 'IMPORT HISTORY'}</span>
      </div>
      {isMouted || isLoading ? (
        <p className="mt-5 border-y border-line py-6 text-center text-sm text-muted">Loading your imports…</p>
      ) : recent.length > 0 ? (
        <div className="mt-5">
          {recent.map((item, index) => (
            <div
              className="account-row grid gap-4 border-y border-line py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center"
              key={item.id ?? `${item.filename}-${index}`}
            >
              <div className="flex min-w-0 items-center gap-4">
                <button
                  type="button"
                  onClick={() => handledelete(item.id)}
                  aria-label={`Remove ${item.filename || 'statement'} from recent imports`}
                  title="Remove import"
                  className="group bank-mark grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-transparent transition-colors duration-200 hover:border-[#ead4cf] hover:bg-[#f3e8e5] hover:text-[#995c53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b88b61]"
                >
                  <span className="group-hover:hidden" aria-hidden="true">
                    {item.account?.charAt(0) || '↑'}
                  </span>
                  <span className="hidden select-none group-hover:block" aria-hidden="true">
                    ×
                  </span>
                </button>
                <div className="min-w-0">
                  <h3 className="truncate font-medium">{item.filename || 'Imported statement'}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {item.account!="Select account"?item.account : 'Account not specified'}
                    {item.period && <><span className="meta-separator"> · </span>{item.period}</>}
                    {item.filesize && <><span className="meta-separator"> · </span>{item.filesize}</>}
                  </p>
                </div>
              </div>
              <span className="import-status inline-flex items-center gap-2 text-sm"><i /> Added</span>
              <Link className="quiet-button justify-self-start sm:justify-self-end" to="/journal">
                View in Journal <span aria-hidden="true">→</span>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-5 border-y border-line py-6 text-center text-sm text-muted">No file uploaded yet.</p>
      )}
    </section>
  )
}

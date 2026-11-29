import { Link } from 'react-router'

export default function RecentImports({ recent = [] }) {
  return (
    <section className="connected-accounts border-t border-line pt-8" aria-labelledby="accounts-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">YOUR IMPORTS</div>
          <h2 id="accounts-heading" className="mt-2 text-2xl tracking-tight">Recently added</h2>
        </div>
        <span className="quiet-label">{recent.length ? `${recent.length} IMPORT${recent.length === 1 ? '' : 'S'}` : 'IMPORT HISTORY'}</span>
      </div>

      {recent.length > 0 ? (
        <div className="mt-5">
          {recent.map((item, index) => (
            <div
              className="account-row grid gap-4 border-y border-line py-5 sm:grid-cols-[1fr_auto_auto] sm:items-center"
              key={item.id ?? `${item.filename}-${index}`}
            >
              <div className="flex min-w-0 items-center gap-4">
                <span className="bank-mark grid size-11 shrink-0 place-items-center rounded-full" aria-hidden="true">
                  {item.account?.charAt(0) || '↑'}
                </span>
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

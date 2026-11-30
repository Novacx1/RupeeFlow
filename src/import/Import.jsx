import './sections/ReviewTransactions.css'
import { useEffect,useState } from 'react'
import PageFooter from '../components/layout/PageFooter.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import ImportSteps from './sections/ImportSteps.jsx'
import RecentImports from './sections/RecentImports.jsx'
import StatementUpload from './sections/StatementUpload.jsx'
export default function ImportPage() {
  const [recentimports, setRecentImports] = useState(() => {
    return JSON.parse(localStorage.getItem("recentimports")) || [];
  });
  useEffect(() => {
    localStorage.setItem("recentimports", JSON.stringify(recentimports));
  }, [recentimports]);
  return (
    <div className="app-page min-h-screen bg-paper text-ink antialiased">
      <PageHeader />
      <main className="mx-auto max-w-7xl px-6 pb-20 pt-0 lg:px-12">
        <section className="import-layout grid gap-10 pb-10 pt-4 lg:grid-cols-[1.15fr_.85fr] lg:gap-16 lg:pb-14 lg:pt-2">
          <StatementUpload setrecenentupload={setRecentImports}/>
          <ImportSteps />
        </section>
        <RecentImports recent={recentimports}
        setRecentImports={setRecentImports} />
      </main>
      <PageFooter />
    </div>
  )
}

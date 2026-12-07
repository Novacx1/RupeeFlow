import './sections/ReviewTransactions.css'
import { useEffect,useState } from 'react'
import PageFooter from '../components/layout/PageFooter.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import ImportSteps from './sections/ImportSteps.jsx'
import RecentImports from './sections/RecentImports.jsx'
import { supabase } from '../lib/supabase.js'
import StatementUpload from './sections/StatementUpload.jsx'
export default function ImportPage() {
  const [recentimports, setRecentImports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    let isMounted = true;
    async function fetchRecentImports() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();
        if (authError || !user) {
          console.error("Not signed in:", authError?.message);
          return;
        }
        const { data, error } = await supabase
          .from("Recent_Import")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        if (error) {
          console.error("Could not fetch recent imports:", error.message);
          return;
        }
        if (isMounted && data) {
          const formatted = data.map((row) => ({
            id: row.File_Id,
            fileId: row.File_Id,
            filename: row.File_Name,
            account: row.account,
            period: row.period,
            filesize: row.filesize,
          }));
          setRecentImports(formatted);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchRecentImports();
    return () => {
      isMounted = false;
    };  
  }, []);
  return (
    <div className="app-page min-h-screen bg-paper text-ink antialiased">
      <PageHeader />
      <main className="mx-auto max-w-7xl px-6 pb-20 pt-0 lg:px-12">
        <section className="import-layout grid gap-10 pb-10 pt-4 lg:grid-cols-[1.15fr_.85fr] lg:gap-16 lg:pb-14 lg:pt-2">
          <StatementUpload setrecenentupload={setRecentImports}/>
          <ImportSteps />
        </section>
        <RecentImports recent={recentimports}
        setRecentImports={setRecentImports}
        isLoading={isLoading} />
      </main>
      <PageFooter />
    </div>
  )
}

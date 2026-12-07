import { useEffect, useRef, useState } from "react";
import useUserCategories from "../../hooks/useUserCategories.js";
import { supabase } from "../../lib/supabase.js";
import "./ReviewTransactions.css";
const defaultSummary = {
  alreadyInJournal: "—",
  moneyOut: "—",
  moneyIn: "—",
  dailyAverage: "—",
  readyToAdd: "—",
  needsAttention: "—",
};
function calculateIncomeExpenseTotals(transactions) {
  return transactions.reduce(
    (totals, transaction) => {
      const firstWord = transaction.description
        ?.trim()
        .split(/\s+/)[0]
        ?.toLowerCase();
      const amount =
        Number(String(transaction.amount ?? 0).replace(/[₹,\s]/g, "")) || 0;
      if (firstWord === "paid") totals.expense += Math.abs(amount);
      if (firstWord === "received") totals.income += Math.abs(amount);
      return totals;
    },
    { income: 0, expense: 0 },
  );
}
function formatRupees(amount) {
  return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}


function getTransactionDirection(transactions) {
  const savedDirection = String(
    transactions.direction || transactions.type || "",
  ).toLowerCase();
  if (["income", "received", "credit", "in"].includes(savedDirection))
    return "income";
  if (["expense", "paid", "debit", "out"].includes(savedDirection))
    return "expense";

  const firstWord = transactions.description
    ?.trim()
    .split(/\s+/)[0]
    ?.toLowerCase();
  if (firstWord === "received") return "income";
  if (firstWord === "paid") return "expense";
  return Number(String(transactions.amount ?? 0).replace(/[₹,\s]/g, "")) < 0
    ? "expense"
    : "income";
}

// change made by me
function normalizeDate(value) {
  const text = String(value || "").trim();
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;

  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return text.toLowerCase().replace(/,/g, "");
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
}

function getTransactionKey(transaction) {
  const date = normalizeDate(transaction.date);
// change made by me
  const description = String(transaction.description || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  const amount = Math.abs(
    Number(String(transaction.amount ?? 0).replace(/[₹,\s]/g, "")) || 0,
  );
  return JSON.stringify([
    date,
    description,
    amount,
    getTransactionDirection(transaction),
  ]);
}



export default function ReviewTransactions({
  transactions = {},
  fileName = "Statement.pdf",
  fileId,
  fileSize = "PDF statement",
  account = "Select account",
  summary = {},
  onClose,
  onReplaceFile,
  isReading = false,
  setRecentImports = () => {},
}) {
  const categories = useUserCategories();
  
  console.log("here we are ")
  console.log(transactions[fileId]);  
  const [all, setAll] = useState(transactions[fileId] || []);
  useEffect(() => {
    setAll(transactions[fileId] || []);
  }, [transactions, fileId]);
  const [selection, setselection] = useState("All");
  const [selectedAccount, setSelectedAccount] = useState(account === "Select account" ? "" : account);
  const [customAccount, setCustomAccount] = useState("");
  const [journalTransactions, setJournalTransactions] = useState([]);
  useEffect(() => {
    let active = true;
    async function fetchSavedTransactions() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) {
        console.error(authError?.message || "No signed-in user");
        return;
      }
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id);
      if (error) {
        console.error("Could not fetch transactions:", error.message);
        return;
      }
      if (active) setJournalTransactions(data ?? []);
    }
    fetchSavedTransactions();
    return () => {
      active = false;
    };
  }, []);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [alreadyInJournal, setAlreadyInJournal] = useState([]);
  const allTransactions = all;
  const period = allTransactions.length
    ? `${allTransactions[0].date} – ${allTransactions[allTransactions.length - 1].date}`
    : "No transaction dates found";
  useEffect(() => {
    const journalKeys = new Set(journalTransactions.map(getTransactionKey));
    setAlreadyInJournal(
      allTransactions.filter((transaction) =>
        journalKeys.has(getTransactionKey(transaction)),
      ),
    );
  }, [allTransactions, journalTransactions]);

  useEffect(() => {
    let active = true;
    async function fetchDuplicatePreference() {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.user) {
        if (sessionError) console.error('Could not read duplicate preference session:', sessionError);
        return;
      }
      const { data, error } = await supabase
        .from('Settings')
        .select('user_allow_repeat')
        .eq('user_id', session.user.id)
        .maybeSingle();
      if (error) {
        console.error('Could not fetch duplicate preference:', error);
        return;
      }
      if (active) setSkipDuplicates(!(data?.user_allow_repeat ?? false));
    }
    fetchDuplicatePreference();
    return () => { active = false; };
  }, []);

  const alreadyInJournalKeys = new Set(alreadyInJournal.map(getTransactionKey));

  const visibleTransactions =
    selection === "injournal"
      ? allTransactions.filter((transaction) =>
          alreadyInJournalKeys.has(getTransactionKey(transaction)),
        )
      : selection === "na"
        ? allTransactions.filter((transaction) => transaction.status === "na")
        : allTransactions;

  const readyTransactions = allTransactions.filter(
    (transaction) =>
      transaction.included !== false &&
      (!skipDuplicates || !alreadyInJournalKeys.has(getTransactionKey(transaction))),
  );
  const resolvedAccount = selectedAccount === "Other" ? customAccount.trim() : selectedAccount;

  function toggleTransaction(id, checked) {
    setAll((currentTransactions) =>
      currentTransactions.map((transaction) =>
        transaction.id === id
          ? { ...transaction, included: checked }
          : transaction,
      ),
    );
  }

  const totals = calculateIncomeExpenseTotals(readyTransactions);
  const summaryValues = {
    ...defaultSummary,
    ...summary,
    alreadyInJournal: alreadyInJournal.length,
    readyToAdd: readyTransactions.length,
    moneyOut: formatRupees(totals.expense),
    moneyIn: formatRupees(totals.income),
  };
  async function addimport() {
    const { data, error: signedinerror } = await supabase.auth.getUser();
      if (signedinerror || !data?.user) {
        alert("You arent signed in!");
        return;
      }
      const user = data.user;
      // change made by me
      if (!resolvedAccount || !readyTransactions.length) return;
      // change made by me
      const rows = readyTransactions.map((transaction) => ({
        user_id: user.id,
        date: transaction.date,
        description: transaction.description,
        amount: Math.abs(Number(transaction.amount)),
        direction: transaction.direction,
        Category: transaction.category || null,
        File_Id:fileId,
      }));
      const { error } = await supabase
        .from("transactions")
        .insert(rows);
      if (error) {
        console.error("Could not save transactions:", error.message);
        return;
      }
        const fileTransactions = readyTransactions.map((transaction) => ({
        ...transaction,
        fileId,
        account: resolvedAccount,
      }));
      const finalizedTransactions = [
        ...journalTransactions,
        ...fileTransactions,
      ];
      console.log("the transaction finalized ");
      console.log(finalizedTransactions);
      localStorage.setItem("transactions", JSON.stringify(finalizedTransactions));
      setJournalTransactions(finalizedTransactions);
    
      const importEntry = {
        id: fileId,
        fileId,
        filename: fileName,
        account: resolvedAccount,
        period,
        filesize: fileSize,
    };
      const { error: importerror } = await supabase
        .from("Recent_Import")
        .insert({
          File_Id: fileId,
          File_Name: fileName,
          account: resolvedAccount,
          period,
          filesize: String(fileSize),
          user_id: user.id,
        });
      if (importerror) {
        console.error("Could not save import:", importerror.message);
        return;
      }
      setRecentImports((previous) => [...previous, importEntry]);
      onClose?.();
  } 
  const replaceInputRef = useRef(null);
  return (
    <div className="review-screen">
      <section
        className="review-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-heading"
      >
        <header className="review-modal-header">
          <span className="review-wordmark">
            rupeeflow<span>.</span>
          </span>
          <span className="review-modal-title">
            Statement review · {fileName}
          </span>
          <button
            className="review-close-button"
            type="button"
            aria-label="Close statement review"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div className="review-modal-content">
          <div className="review-page-heading">
            <div>
              <div className="review-kicker">STEP 02 · CHECK THE DETAILS</div>
              <h1 id="review-heading">
                {allTransactions.length} transactions found
              </h1>
              <p>Review before anything is added to your Journal.</p>
            </div>
            <div className="review-progress" aria-label="Import progress">
              <span>
                <i>01</i> Choose
              </span>
              <span className="current">
                <i>02</i> Check
              </span>
              <span>
                <i>03</i> Added
              </span>
            </div>
          </div>

          <div className="review-layout">
            <div className="review-main-column">
              <section
                className="statement-details"
                aria-label="Statement details"
              >
                <div className="statement-file-row">
                  <span className="pdf-badge">PDF</span>
                  <div className="statement-file-name">
                    <strong>{fileName}</strong>
                    <span>{fileSize}</span>
                  </div>
                  <button
                    className="review-secondary-button"
                    type="button"
                    onClick={() => replaceInputRef.current?.click()}
                    disabled={isReading}
                  >
                    {isReading ? "Reading…" : "Replace file"}
                  </button>
                  <input
                    ref={replaceInputRef}
                    className="review-replace-input"
                    type="file"
                    accept=".pdf,application/pdf"
                    aria-label="Choose a replacement statement"
                    onChange={(event) => {
                      onReplaceFile?.(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </div>
                <div className="statement-meta-grid">
                  <label>
                    <span>ACCOUNT</span>
                    <select value={selectedAccount} onChange={(event) => setSelectedAccount(event.target.value)} required>
                      <option value="">Choose account…</option>
                      {["HDFC Savings", "SBI Savings", "ICICI Savings", "Axis Bank", "UPI", "Other"].map((name) => <option key={name}>{name}</option>)}
                    </select>
                    {selectedAccount === "Other" && <input className="review-account-custom" value={customAccount} onChange={(event) => setCustomAccount(event.target.value)} placeholder="Enter account name" aria-label="Account name" />}
                  </label>
                  <div>
                    <span>PERIOD</span>
                    <strong>{period}</strong>
                  </div>
                  <div>
                    <span>READ AS</span>
                    <strong>Date · Description · Amount</strong>
                  </div>
                </div>
              </section>
              <div className="review-table-toolbar">
                <div
                  className="review-tabs"
                  role="tablist"
                  aria-label="Transaction review filters"
                >
                  <button
                    onClick={() => setselection("All")}
                    className={selection === "All" ? "active" : ""}
                    type="button"
                    role="tab"
                    aria-selected={selection === "All"}
                  >
                    All {allTransactions.length}
                  </button>
                  <button
                    onClick={() => setselection("na")}
                    className={selection === "na" ? "active" : ""}
                    type="button"
                    role="tab"
                    aria-selected={selection === "na"}
                  >
                    Needs attention{" "}
                    {
                      allTransactions.filter(
                        (transaction) => transaction.status === "na",
                      ).length
                    }
                  </button>
                  <button
                    onClick={() => setselection("injournal")}
                    className={selection === "injournal" ? "active" : ""}
                    type="button"
                    role="tab"
                    aria-selected={selection === "injournal"}
                  >
                    Already in Journal {alreadyInJournal.length}
                  </button>
                </div>
              </div>
              <div className="review-table-scroll">
                <table className="review-table">
                  <thead>
                    <tr>
                      <th aria-label="Include" />
                      <th>DATE</th>
                      <th>DESCRIPTION</th>
                      <th>CATEGORY</th>
                      <th>AMOUNT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleTransactions.length === 0 && (
                      <tr>
                        <td className="review-empty-state" colSpan="5">
                          No transactions in this list.
                        </td>
                      </tr>
                    )}
                    {visibleTransactions.map((transaction, index) => {
                      const isDuplicate = alreadyInJournalKeys.has(
                        getTransactionKey(transaction),
                      );
                      const firstWord = transaction.description
                        ?.trim()
                        .split(/\s+/)[0]
                        ?.toLowerCase();
                      const inferredCategory =
                        firstWord === "paid"
                          ? "Expense"
                          : firstWord === "received"
                            ? "Income"
                            : "";
                      return (
                        <tr
                          key={`${transaction.date}-${transaction.description}-${index}`}
                        >
                          <td>
                            <input
                              type="checkbox"
                              checked={
                                transaction.included !== false && (!isDuplicate || !skipDuplicates)
                              }
                              disabled={isDuplicate && skipDuplicates}
                              onChange={(event) =>
                                toggleTransaction(
                                  transaction.id,
                                  event.target.checked,
                                )
                              }
                              aria-label={`Include ${transaction.description}`}
                            />
                          </td>
                          <td className="review-date">{transaction.date}</td>
                          <td className="review-description">
                            {transaction.description}
                            {isDuplicate && (
                              <span className="review-duplicate-label">
                                {skipDuplicates ? 'Already in Journal · skipped' : 'Already in Journal · duplicate allowed'}
                              </span>
                            )}
                          </td>
                          <td>
                            <select
                              className="review-category"
                              defaultValue={inferredCategory}
                            >
                              <option value="">Choose…</option>
                              <option>Expense</option>
                              <option>Income</option>
                              {categories.map((category) => <option key={category.id}>{category.name}</option>)}
                            </select>
                          </td>
                          <td className="review-amount">
                            ₹{transaction.amount}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <aside className="review-summary" aria-label="Import summary">
              <div className="review-summary-kicker">READY TO ADD</div>
              <div className="review-ready-count">
                <strong>{summaryValues.readyToAdd}</strong>
                <span>transactions</span>
              </div>
              <dl>
                <div>
                  <dt>Found in file</dt>
                  <dd>{allTransactions.length}</dd>
                </div>
                <div>
                  <dt>Already in Journal</dt>
                  <dd>{summaryValues.alreadyInJournal}</dd>
                </div>
                <div>
                  <dt>Money out</dt>
                  <dd>{summaryValues.moneyOut}</dd>
                </div>
                <div>
                  <dt>Money in</dt>
                  <dd>{summaryValues.moneyIn}</dd>
                </div>
                <div>
                  <dt>Daily average</dt>
                  <dd>{summaryValues.dailyAverage}</dd>
                </div>
              </dl>
              <p className="review-category-note">
                Entries without a category can be assigned before adding.
              </p>
              <button
                className="review-primary-button"
                onClick={addimport}
                type="button"
                disabled={!resolvedAccount}
              >
                Add {summaryValues.readyToAdd} to Journal <span>→</span>
              </button>
              <button
                className="review-cancel-button"
                type="button"
                onClick={onClose}
              >
                Cancel import
              </button>
            </aside>
          </div>
          <div className="review-safety-note">
            <span>✳</span>
            <p>
              Nothing is added until you confirm. You can undo this import later
              from Recently added.
            </p>
          </div>
          <div className="review-mobile-action">
            <span>
              <b>{summaryValues.readyToAdd}</b> ready to add
            </span>
            <button
              className="review-primary-button"
              onClick={addimport}
              type="button"
              disabled={!resolvedAccount}
            >
              Add to Journal →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

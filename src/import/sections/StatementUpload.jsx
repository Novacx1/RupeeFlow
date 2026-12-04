import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import ReviewTransactions from './ReviewTransactions';
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
const dateRegex = /^\d{2} [A-Za-z]{3}, \d{4}$/;
const amountRegex = /^₹[\d,]+(?:\.\d{2})?$/;
import Papa from 'papaparse';

const HEADER_ALIASES = {
  date: ['date', 'transaction date', 'txn date', 'value date', 'posting date'],
  description: ['description', 'narration', 'details', 'particulars', 'remarks', 'merchant', 'payee'],
  debit: ['debit', 'withdrawal', 'withdrawal amt', 'withdrawal amount', 'paid out', 'money out', 'dr'],
  credit: ['credit', 'deposit', 'deposit amt', 'deposit amount', 'paid in', 'money in', 'cr'],
  amount: ['amount', 'transaction amount', 'txn amount'],
  type: ['type', 'transaction type', 'dr/cr', 'credit/debit'],
};

function cleanHeader(value) {
  return String(value || '').toLowerCase().replace(/[().]/g, '').replace(/[^a-z0-9/]+/g, ' ').trim();
}

function findColumn(headers, kind) {
  const normalized = headers.map((header) => ({ header, name: cleanHeader(header) }));
  const aliases = HEADER_ALIASES[kind];
  const exact = normalized.find(({ name }) => aliases.includes(name));
  if (exact) return exact.header;
  return normalized.find(({ name }) => aliases.some((alias) => name.includes(alias)))?.header || '';
}

function parseAmount(value) {
  if (value == null || String(value).trim() === '') return null;
  const text = String(value).trim();
  const negative = /^\(.*\)$/.test(text) || text.startsWith('-');
  const numeric = Number(text.replace(/[₹,$\s()]/g, '').replace(/,/g, ''));
  if (!Number.isFinite(numeric)) return null;
  return negative ? -Math.abs(numeric) : numeric;
}

function normalizeCsvDate(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return `${iso[3].padStart(2, '0')} ${new Date(Number(iso[1]), Number(iso[2]) - 1).toLocaleString('en-US', { month: 'short' })}, ${iso[1]}`;
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return text;
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(parsed).replace(/ /, ' ');
}

function mapCsvRows(rows, headers) {
  const columns = Object.fromEntries(Object.keys(HEADER_ALIASES).map((key) => [key, findColumn(headers, key)]));
  if (!columns.date || !columns.description || (!columns.amount && !columns.debit && !columns.credit)) {
    throw new Error('Could not identify the date, description, and amount columns. Check that your CSV has transaction details and debit/credit or amount columns.');
  }

  return rows.map((row) => {
    const debit = parseAmount(columns.debit ? row[columns.debit] : null);
    const credit = parseAmount(columns.credit ? row[columns.credit] : null);
    const rawAmount = parseAmount(columns.amount ? row[columns.amount] : null);
    const type = String(columns.type ? row[columns.type] : '').toLowerCase();
    const isCredit = credit != null && credit !== 0
      ? true
      : debit != null && debit !== 0
        ? false
        : debit == null && credit == null && (type.includes('credit') || rawAmount > 0);
    const amount = credit != null || debit != null
      ? Math.abs(isCredit ? (credit || 0) : (debit || credit || 0))
      : Math.abs(rawAmount || 0);
    const date = normalizeCsvDate(row[columns.date]);
    const description = String(row[columns.description] ?? '').trim();
    const complete = Boolean(date && description && amount > 0);
    return {
      id: crypto.randomUUID(),
      date,
      time: null,
      description,
      amount,
      direction: isCredit ? 'income' : 'expense',
      included: true,
      status: complete ? 'active' : 'na',
    };
  });
}

//this is for the whoosh sound effect generated
function playImportWhoosh() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  try {
    const context = new AudioContextClass();
    const duration = 0.38;
    const buffer = context.createBuffer(1, context.sampleRate * duration, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = Math.random() * 2 - 1;
    }

    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const volume = context.createGain();
    const startTime = context.currentTime;

    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1500, startTime);
    filter.frequency.exponentialRampToValueAtTime(260, startTime + duration);
    volume.gain.setValueAtTime(0.0001, startTime);
    volume.gain.exponentialRampToValueAtTime(0.12, startTime + 0.06);
    volume.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    source.connect(filter);
    filter.connect(volume);
    volume.connect(context.destination);
    source.start(startTime);
    source.stop(startTime + duration);
    source.onended = () => context.close();
  } catch {
    // Keep file reading functional when audio is unavailable or blocked.
  }
}
export default function StatementUpload({setrecenentupload}) {  
  const [transactions, setTransactions] = useState({});
  const [showReview, setShowReview] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isReading, setIsReading] = useState(false);
  const [uploadError, setUploadError] = useState('');
 
 //here the func handling upload  
async function readStatement(file, {keepReviewOpen = false } = {}) {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return;
    }
    const fileId = crypto.randomUUID();
    setIsReading(true);
    playImportWhoosh();
    if (!keepReviewOpen) setShowReview(false);
    try {
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      const parsedTransactions = {};
      parsedTransactions[fileId] = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const items = content.items
          .map((item) => item.str.trim())
          .filter(Boolean);
        let current = null;
        for (let index = 0; index < items.length; index += 1) {
          const text = items[index];
          if (dateRegex.test(text)) {
            current = {
              id:crypto.randomUUID(),
              date: text,
              time: items[index + 1],
              description: items[index + 2],
              amount: null,
              direction: items[index + 2]?.trim().toLowerCase().startsWith('received') ? 'income' : 'expense',
              included: true,
              status:"active"
            };
          } else if (current && amountRegex.test(text)) {
            current.amount = Number(text.replace(/[₹,]/g, ''));
            if (!current.date || !current.description || current.amount === null)
              current.status = "na";
            parsedTransactions[fileId].push(current);
            current = null;
          }
        }
      }
      setTransactions(parsedTransactions);
      setSelectedFile({ id: fileId, name: file.name, size: file.size, pages: pdf.numPages });
      setShowReview(true);
    } catch (error) {
      console.error('PDF extraction failed:', error);
    } finally {
      setIsReading(false);
    }
}
async function readCSVStatement(file, { keepReviewOpen = false } = {}) {
  if (!file) return;

  const fileId = crypto.randomUUID();
  setUploadError('');

  setIsReading(true);
  playImportWhoosh();

  if (!keepReviewOpen) setShowReview(false);

  try {
    const results = await new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false,
        complete: resolve,
        error: reject
      });
    });
    if (results.errors?.length) {
      throw new Error(`Could not read this CSV: ${results.errors[0].message}`);
    }
    const headers = results.meta?.fields || [];
    const rows = (results.data || []).filter((row) => Object.values(row).some((value) => String(value ?? '').trim()));
    if (!rows.length) throw new Error('This CSV has no transaction rows.');
    const parsedTransactions = {};
    parsedTransactions[fileId] = mapCsvRows(rows, headers);
    setTransactions(parsedTransactions);
    setSelectedFile({
      id: fileId,
      name: file.name,
      size: file.size,
      pages: null
    });
    setShowReview(true);

  } catch (error) {
    console.error('CSV extraction failed:', error);
    setUploadError(error.message || 'Could not read this CSV statement.');
  } finally {
    setIsReading(false);
  }
}
function handleFileUpload(file) {
  if (!file) return;
  const extension = file.name.split('.').pop().toLowerCase();
  if (extension === 'pdf') {
    readStatement(file);
  } 
  else if (extension === 'csv') {
    readCSVStatement(file);
  } 
  else {
    console.error('Unsupported file format');
  }
}
function handleDrop(event) {
  event.preventDefault();
  handleFileUpload(event.dataTransfer.files?.[0]);
}
function handleFileChange(event) {
  handleFileUpload(event.target.files?.[0]);
  // Allow selecting the same file again
  event.target.value = '';
}
  return (
    <>
      <section className="import-main" aria-labelledby="statement-upload-heading">
        <div className="step-heading mb-6 flex items-center gap-4">
          <div>
            <div className="eyebrow">ADD A STATEMENT</div>
            <p className="mt-1 text-sm text-muted">CSV or PDF, up to 10 MB</p>
          </div>
        </div>
        <label
          onDrop={handleDrop}
          onDragOver={(event) => event.preventDefault()}
          className="upload-zone relative flex min-h-80 flex-col items-center justify-center px-6 py-12 text-center"
        >
          <input
            className="file-input absolute inset-0 h-full w-full cursor-pointer opacity-0"
            type="file"
            name="statement"
            accept=".csv,.pdf,text/csv,application/pdf"
            aria-label="Choose a bank statement file"
            onChange={handleFileChange}
          />
          <span className={`upload-glyph grid size-14 place-items-center rounded-full text-2xl${isReading ? ' upload-glyph-reading' : ''}`} aria-hidden="true">↑</span>
          <span id="statement-upload-heading" className="mt-6 text-2xl font-medium tracking-tight">
            {isReading ? 'Reading your statement…' : 'A clearer picture starts here.'}
          </span>
          <span className="mt-3 max-w-sm text-sm leading-6 text-muted">Choose a bank or UPI statement from your computer. Supported formats: CSV and PDF.</span>
          <span className="choose-file mt-7 inline-flex items-center gap-3 px-5 py-3 text-sm font-medium">Choose a statement <span aria-hidden="true">→</span></span>
          <span className="quiet-label mt-4">OR DROP YOUR FILE HERE</span>
        </label>
        <div className="upload-trust mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <span><i /> ENCRYPTED IN TRANSIT</span>
          <span>YOUR FILE IS NEVER SOLD OR SHARED</span>
        </div>
        {uploadError && <p className="mt-4 text-sm text-[#995c53]" role="alert">{uploadError}</p>}
      </section>
      {showReview && selectedFile && (
        <ReviewTransactions
          transactions={transactions}
          fileName={selectedFile.name}
          fileSize={`${(selectedFile.size / 1024).toFixed(0)} KB · ${selectedFile.pages} pages`}
          fileId={selectedFile.id}
          summary={{ readyToAdd: transactions[selectedFile.id]?.length ?? 0 }}
          onClose={() => setShowReview(false)}
          onReplaceFile={(file) => readStatement(file, { keepReviewOpen: true })}
          isReading={isReading}
          setRecentImports={setrecenentupload}
        />
      )}
    </>
  );
}

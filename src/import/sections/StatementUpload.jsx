import { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import ReviewTransactions from './ReviewTransactions';
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
const dateRegex = /^\d{2} [A-Za-z]{3}, \d{4}$/;
const amountRegex = /^₹[\d,]+(?:\.\d{2})?$/;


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
              current.status = "na";//need attention
            //now checking if already in the journal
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
  function handleDrop(event) {
    event.preventDefault();
    readStatement(event.dataTransfer.files?.[0]);
  }
  function handleFileChange(event) {
    readStatement(event.target.files?.[0]);
    // Allow selecting the same statement again after closing the review.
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

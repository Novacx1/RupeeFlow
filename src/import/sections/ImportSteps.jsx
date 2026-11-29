export default function ImportSteps() {
  return (
    <aside className="import-aside lg:pt-14">
      <div className="eyebrow">WHAT HAPPENS NEXT</div>
      <ol className="import-steps mt-5">
        <li className="flex gap-4 border-t border-line py-5"><span className="step-index">01</span><div><h2 className="font-medium">Choose a statement</h2><p className="mt-1 text-sm leading-6 text-muted">Upload a CSV or PDF from your bank or UPI app.</p></div></li>
        <li className="flex gap-4 border-t border-line py-5"><span className="step-index">02</span><div><h2 className="font-medium">Check the details</h2><p className="mt-1 text-sm leading-6 text-muted">Review dates, amounts, and the account before adding it.</p></div></li>
        <li className="flex gap-4 border-y border-line py-5"><span className="step-index">03</span><div><h2 className="font-medium">See your money trail</h2><p className="mt-1 text-sm leading-6 text-muted">Your transactions appear together in the Journal.</p></div></li>
      </ol>
      <div className="privacy-note mt-8 flex gap-3 p-5"><span className="privacy-mark">✳</span><div><h2 className="text-sm font-medium">Your money stays yours.</h2><p className="mt-1 text-xs leading-5 text-muted">This is a visual prototype. Files selected here aren’t uploaded or processed.</p></div></div>
    </aside>
  )
}

# RupeeFlow

**A personal finance tracker that turns bank statements into structured, manageable transactions.**

RupeeFlow is a web-based personal finance application designed to simplify transaction management by allowing users to import financial statements and review extracted transactions before adding them to their journal.

## Features

- **Statement Import:** Upload bank statements through a file picker or drag-and-drop interface.
- **PDF Processing:** Extract transaction information from PDF statements using PDF.js.
- **Transaction Parsing:** Identify transaction dates, descriptions, amounts, and income/expense types.
- **Transaction Review:** Review and edit extracted transactions before importing them.
- **Transaction Management:** Organize imported transactions in a centralized journal.
- **Import Management:** Keep track of imported files and their associated transactions.

## Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tooling |
| JavaScript | Application logic |
| Tailwind CSS | Styling |
| PDF.js | PDF text extraction |
| Papa Parse | CSV parsing |

## How It Works

1. Upload a supported bank statement.
2. The application extracts transaction data from the document.
3. Extracted information is converted into structured transaction records.
4. Review and edit the extracted transactions.
5. Add the confirmed transactions to your journal.

## Technical Highlights

- Implemented page-by-page PDF text extraction using PDF.js.
- Developed parsing logic to convert unstructured statement text into structured transaction objects.
- Built an interactive transaction review workflow.
- Implemented file upload and drag-and-drop functionality.

## Getting Started

Clone the repository:

```bash
git clone https://github.com/Novacx1/RupeeFlow.git
cd RupeeFlow
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

## Project Status

Actively under development. Some import and transaction-management features are still being refined.

---

**Built by Aryan Sharma**

GitHub: [@Novacx1](https://github.com/Novacx1)

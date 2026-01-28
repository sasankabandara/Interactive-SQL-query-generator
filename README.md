# Venn Diagram SQL Generator

A React + TypeScript interactive web application that lets you visually explore SQL join concepts using Venn diagrams. Draw freehand lines across circles to generate corresponding SQL queries.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite)

## Features

- **Add Circles** – Create multiple circles representing database tables (A, B, C, ...)
- **Drag & Drop** – Reposition circles to customize your Venn diagram
- **Freehand Drawing** – Toggle drawing mode and sketch across circles
- **Smart Detection** – Distinguishes between:
  - Single table selection
  - True intersection (INNER JOIN logic)
  - Cross join (touching separate circles)
- **SQL Generation** – Automatically generates SQL queries based on your drawing

## Demo

1. Click **➕ Add Circle** to add 2-3 circles
2. Drag circles to overlap them
3. Click **✏️ Drawing: OFF** to enable drawing mode
4. Draw a line through the overlapping area → Generates `WHERE A=TRUE AND B=TRUE`
5. Draw a line touching circles separately → Generates `CROSS JOIN`

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/venn-diagram.git
cd venn-diagram

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── VennDiagram.tsx    # Main component with all logic
│   └── VennDiagram.css    # Component styles
├── App.tsx                # App wrapper
├── App.css                # Global styles
└── main.tsx               # Entry point
```

## How It Works

| Drawing Action | Detection | Generated SQL |
|----------------|-----------|---------------|
| No circles touched | Empty | `SELECT * FROM table;` |
| Single circle (A) | Single | `SELECT * FROM table WHERE A = TRUE;` |
| Through overlap of A ∩ B | Intersection | `SELECT * FROM table WHERE A=TRUE AND B=TRUE;` |
| A then B (no overlap) | Cross Join | `SELECT * FROM A CROSS JOIN B;` |

## Tech Stack

- **React 19** – UI components
- **TypeScript** – Type safety
- **Vite** – Fast development & build
- **SVG** – Vector graphics for circles and paths

## License

MIT

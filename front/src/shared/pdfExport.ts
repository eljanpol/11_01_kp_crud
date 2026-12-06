import pdfMake from "pdfmake/build/pdfmake"
import pdfFonts from "pdfmake/build/vfs_fonts"

;(pdfMake).addVirtualFileSystem(pdfFonts)

type Product = {
  id: number
  name: string
  description: string
  category: {name: string}
  storage_cell: {name: string}
  date_added: string
}

export function exportProductsToPdf(products: Product[], filename: string) {
  const text = products.map((p, i) => 
    `${i + 1}. ${p.name}\n` +
    `   Категория: ${p.category.name}\n` +
    `   Ячейка: ${p.storage_cell.name}\n` +
    `   Описание: ${p.description || "—"}\n` +
    `   Добавлен: ${new Date(p.date_added).toLocaleString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })}`
  ).join('\n\n');

  pdfMake.createPdf({
    content: [{ text, preserveLeadingSpaces: true }],
    defaultStyle: { fontSize: 11 },
  }).download(filename)
}
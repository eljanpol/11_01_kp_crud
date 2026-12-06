import { Document, Packer, Paragraph, TextRun } from "docx"

type Product = {
  id: number
  name: string
  description: string
  category: {name: string}
  storage_cell: {name: string}
  date_added: string
}

const downloadBlob = (filename: string, blob: Blob) => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
}

export async function exportProductsToDocx(products: Product[], filename: string) {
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
  
    const doc = new Document({
    sections: [
      {
        children: text
          .split("\n")
          .map((line) => new Paragraph({ children: [new TextRun(line)] })),
      },
    ],
  })

  const blob = await Packer.toBlob(doc)
  downloadBlob(filename, blob)
}
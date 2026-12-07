import * as XLSX from 'xlsx';

type Product = {
  id: number
  name: string
  description: string
  category: {name: string}
  storage_cell: {name: string}
  date_added: string
}

export function exportProductsToExcel(products: Product[], fileName: string) {
    const rows = products.map(product => ({
        "Название": product.name,
        "Описание": product.description,
        "Категория": product.category.name,
        "Ячейка хранения": product.storage_cell.name,
        "Дата добавления": new Date(product.date_added).toLocaleString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }),
    }))
    const sheet = XLSX.utils.json_to_sheet(rows)
    sheet["!cols"] = [{ wch: 30 }, { wch: 20 }, { wch: 12 }, { wch: 40 }, { wch: 18 }]
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, "Товары")
    XLSX.writeFile(book, fileName)
}

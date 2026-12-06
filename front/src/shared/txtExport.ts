type Product = {
  id: number
  name: string
  description: string
  category: {name: string}
  storage_cell: {name: string}
  date_added: string
}

export function exportProductsToTxt(products: Product[], filename: string) {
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

    const blob = new Blob([text], { type: 'text/plain; charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
import ExcelJS from "exceljs";
import { difference, intersection, union } from "d3-array";

export const strains = [
  { label: "A", column: "P_PLB05", name: "P. sp. PLB05" },
  { label: "B", column: "P_oryz", name: "P. oryzihabitans NBRC 102199T" },
  { label: "C", column: "P_psych", name: "P. psychrotolerans DSM 15758T" },
  { label: "D", column: "P_rhyz", name: "P. rhizoryzae RY24T" },
];

export async function calculate(path: string) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(path);
  const sheet = workbook.worksheets[0];
  const headers = sheet.getRow(1).values;
  if (!Array.isArray(headers)) throw new Error("Не найдены заголовки таблицы");
  const columns = strains.map(({ column }) => headers.indexOf(column));
  if (columns.includes(-1)) throw new Error("Не найдены столбцы штаммов");

  const genes = strains.map(() => [] as string[]);
  sheet.eachRow((row, number) => {
    if (number === 1) return;
    const gene = row.getCell(1).text;
    columns.forEach((column, i) => {
      if (row.getCell(column).value === 1) genes[i].push(gene);
    });
  });

  const counts: Record<string, number> = {};
  for (let mask = 1; mask < 2 ** strains.length; mask++) {
    const included = genes.filter((_, i) => mask & (1 << i));
    const excluded = genes.filter((_, i) => !(mask & (1 << i)));
    const label = strains.filter((_, i) => mask & (1 << i))
      .map((strain) => strain.label).join("&");
    counts[label] = difference(intersection(...included), ...excluded).size;
  }

  return {
    counts,
    total: union(...genes).size,
    totals: genes.map((set) => union(set).size),
  };
}

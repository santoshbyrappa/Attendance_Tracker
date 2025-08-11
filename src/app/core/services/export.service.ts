// src/app/core/services/export.service.ts
import { Injectable } from '@angular/core';
import { ExportFormat, FileExtension } from '../../../Models/export.constant';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  exportToCSV(data: any[], filename: string): void {
    if (!data || data.length === 0) {
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = this.convertToCSV(data, headers);
    this.downloadCSV(csvContent, filename);
  }

  private convertToCSV(data: any[], headers: string[]): string {
    const headerRow = headers.join(',');

    const dataRows = data.map(row =>
      headers
        .map(header => {
          const value = row[header];
          // Escape commas and quotes in CSV
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value ?? '';
        })
        .join(',')
    );

    return [headerRow, ...dataRows].join('\n');
  }

  private downloadCSV(csvContent: string, filename: string): void {
    const blob = new Blob([csvContent], { type: ExportFormat.CSV });
    const link = document.createElement('a');

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}${FileExtension.CSV}`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}

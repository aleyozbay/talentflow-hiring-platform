package com.smartict.hr.common.export.service;

import com.itextpdf.io.font.FontProgram;
import com.itextpdf.io.font.FontProgramFactory;
import com.itextpdf.io.font.PdfEncodings;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.properties.UnitValue;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.lang.reflect.Field;
import java.util.List;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.element.Paragraph;


@Service
public class ExportServiceImpl implements ExportService {

    @Override
    public <T> InputStream exportToExcel(Class<T> clazz, List<T> data, String sheetName) {
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet(sheetName);
            if (data == null || data.isEmpty()) {
                return new ByteArrayInputStream(new byte[0]);
            }
            Field[] fields = clazz.getDeclaredFields();

            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFont(headerFont);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);

            // Header row
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < fields.length; i++) {
                fields[i].setAccessible(true); // private alanlara erişim için
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(fields[i].getName());
            }
            // Data rows
            int rowIndex = 1;
            for (T item : data) {
                Row row = sheet.createRow(rowIndex++);
                for (int i = 0; i < fields.length; i++) {
                    Cell cell = row.createCell(i);
                    Object value = fields[i].get(item);
                    cell.setCellValue(value != null ? value.toString() : "");
                }
            }

            for (int i = 0; i < fields.length; i++) {
                sheet.autoSizeColumn(i);
            }

            // Output stream
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return new ByteArrayInputStream(out.toByteArray());
        } catch (Exception e) {
            throw new RuntimeException("Excel export failed", e);
        }
    }

    @Override
    public ByteArrayInputStream exportToPdf(List<?> data, Class<?> type) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(out);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf, PageSize.A4.rotate());
            document.setMargins(20, 20, 20, 20);


            PdfFont unicodeFont = loadUnicodeFont();
            document.setFont(unicodeFont);

            Field[] fields = type.getDeclaredFields();
            float headerFontSize = 10f;
            float bodyFontSize = 9f;

            Table table = new Table(UnitValue.createPercentArray(fields.length));
            table.setWidth(UnitValue.createPercentValue(100)); // %100 genişlik

            // PDF header hücreleri (iText Cell - tam paket adıyla)
            for (Field field : fields) {
                field.setAccessible(true);
                table.addHeaderCell(
                        new com.itextpdf.layout.element.Cell()
                                .add(new Paragraph(field.getName()).setFont(unicodeFont))
                );
            }

            // PDF data hücreleri (iText Cell)
            for (Object item : data) {
                for (Field field : fields) {
                    field.setAccessible(true);
                    Object value = field.get(item);
                    table.addCell(
                            new com.itextpdf.layout.element.Cell()
                                    .add(new Paragraph(value != null ? value.toString() : "").setFont(unicodeFont))
                    );
                }
            }

            document.add(table);
            document.close();

            return new ByteArrayInputStream(out.toByteArray());
        } catch (Exception e) {
            throw new RuntimeException("PDF export hatası: " + e.getMessage());
        }
    }

    // Custom başlık ve sıralama ile Excel export
    @Override
    public <T> InputStream exportToExcelCustom(Class<T> clazz, List<T> data, List<String> fieldNames, List<String> headers, String sheetName) {
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet(sheetName);
            if (data == null || data.isEmpty() || fieldNames == null || headers == null || fieldNames.size() != headers.size()) {
                return new ByteArrayInputStream(new byte[0]);
            }

            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFont(headerFont);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);

            // Header row
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.size(); i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers.get(i));
                cell.setCellStyle(headerStyle);
            }
            // Data rows
            int rowIndex = 1;
            for (T item : data) {
                Row row = sheet.createRow(rowIndex++);
                for (int i = 0; i < fieldNames.size(); i++) {
                    Cell cell = row.createCell(i);
                    try {
                        Field field = getFieldAcrossHierarchy(clazz, fieldNames.get(i));
                        if (field != null) {
                            field.setAccessible(true);
                            Object value = field.get(item);
                            cell.setCellValue(formatExportValue(value));
                        } else {
                            cell.setCellValue("");
                        }
                    } catch (Exception e) {
                        cell.setCellValue("Hata");
                    }
                }
            }
            for (int i = 0; i < headers.size(); i++) {
                sheet.autoSizeColumn(i);
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return new ByteArrayInputStream(out.toByteArray());
        } catch (Exception e) {
            throw new RuntimeException("Excel export failed", e);
        }
    }


    // Custom başlık ve sıralama ile PDF export
    @Override
    public ByteArrayInputStream exportToPdfCustom(List<?> data, Class<?> type, List<String> fieldNames, List<String> headers) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfWriter writer = new PdfWriter(out);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf, PageSize.A4.rotate());
            document.setMargins(20, 20, 20, 20);
            PdfFont unicodeFont = loadUnicodeFont();
            document.setFont(unicodeFont);
            if (data == null || data.isEmpty() || fieldNames == null || headers == null || fieldNames.size() != headers.size()) {
                return new ByteArrayInputStream(new byte[0]);
            }
            Table table = new Table(UnitValue.createPercentArray(headers.size()));
            table.setWidth(UnitValue.createPercentValue(100));
            // Header
            for (String header : headers) {
                table.addHeaderCell(new com.itextpdf.layout.element.Cell()
                        .add(new Paragraph(header)
                                .setFont(unicodeFont)
                                .setBold())); // Başlıkları kalın yapalım
            }
            // Data
            for (Object item : data) {
                for (String fieldName : fieldNames) {
                    try {
                        Field field = getFieldAcrossHierarchy(type, fieldName);
                        Object value = null;
                        if (field != null) {
                            field.setAccessible(true);
                            value = field.get(item);
                        } else {
                            // Özellikle ADAY için getter ile dene ve logla
                            if (fieldName.equals("candidateFullName") || fieldName.equals("candidateFirstName") || fieldName.equals("candidateLastName")) {
                                try {
                                    String getter = "get" + fieldName.substring(0,1).toUpperCase() + fieldName.substring(1);
                                    value = item.getClass().getMethod(getter).invoke(item);
                                    System.out.println("EXPORT DEBUG: " + fieldName + "=" + value);
                                } catch (Exception ex) {
                                    System.out.println("EXPORT DEBUG: " + fieldName + " getter ile de bulunamadı! " + ex.getMessage());
                                }
                            } else if (fieldName.equals("candidateName")) {
                                // Eski frontend için: candidateName -> first+last birleştir
                                try {
                                    String first = (String) item.getClass().getMethod("getCandidateFirstName").invoke(item);
                                    String last = (String) item.getClass().getMethod("getCandidateLastName").invoke(item);
                                    value = ((first != null ? first : "") + " " + (last != null ? last : "")).trim();
                                    System.out.println("EXPORT DEBUG: candidateName=" + value);
                                } catch (Exception ex) {
                                    System.out.println("EXPORT DEBUG: candidateName getter ile de bulunamadı! " + ex.getMessage());
                                }
                            }
                        }
                        if (value == null) value = "";
                        table.addCell(new com.itextpdf.layout.element.Cell().add(new Paragraph(formatExportValue(value)).setFont(unicodeFont)));
                    } catch (Exception e) {
                        table.addCell(new com.itextpdf.layout.element.Cell().add(new Paragraph("Hata").setFont(unicodeFont)));
                    }
                }
            }
            document.add(table);
            document.close();
            return new ByteArrayInputStream(out.toByteArray());
        } catch (Exception e) {
            throw new RuntimeException("PDF export hatası: " + e.getMessage());
        }
    }

    // Üst sınıflardaki alanları da bulabilmek için yardımcı metod
    private Field getFieldAcrossHierarchy(Class<?> clazz, String fieldName) {
        while (clazz != null) {
            try {
                // Önce declaredField (private dahil)
                Field declared = clazz.getDeclaredField(fieldName);
                return declared;
            } catch (NoSuchFieldException e) {
                // Sonra public field
                try {
                    Field publicField = clazz.getField(fieldName);
                    return publicField;
                } catch (NoSuchFieldException ex) {
                    // Devam et
                }
                clazz = clazz.getSuperclass();
            }
        }
        return null;
    }


    private PdfFont loadUnicodeFont() {
        try {
            ClassPathResource cpr = new ClassPathResource("fonts/DejaVuSans.ttf");
            try (InputStream is = cpr.getInputStream()) {
                byte[] fontBytes = is.readAllBytes();

                FontProgram fp = FontProgramFactory.createFont(fontBytes);

                return PdfFontFactory.createFont(fp, PdfEncodings.IDENTITY_H);
            }
        } catch (IOException e) {
            throw new RuntimeException("PDF font yüklenemedi (resources/fonts/DejaVuSans.ttf).", e);
        }
    }

    // Değerleri formatlamak için yardımcı metod (Listeleri virgülle ayırır vb.)
    private String formatExportValue(Object value) {
        if (value == null) return "";

        if (value instanceof java.util.Collection<?>) {
            java.util.Collection<?> col = (java.util.Collection<?>) value;
            java.util.StringJoiner joiner = new java.util.StringJoiner(", ");
            for (Object obj : col) {
                if (obj == null) continue;
                // Obje User veya benzeri ise firstName/lastName alanlarını çekmeyi dene
                try {
                    Field fnField = getFieldAcrossHierarchy(obj.getClass(), "firstName");
                    if (fnField != null) {
                        fnField.setAccessible(true);
                        String fn = (String) fnField.get(obj);
                        Field lnField = getFieldAcrossHierarchy(obj.getClass(), "lastName");
                        lnField.setAccessible(true);
                        String ln = (String) lnField.get(obj);
                        joiner.add(((fn != null ? fn : "") + " " + (ln != null ? ln : "")).trim());
                    } else {
                        joiner.add(obj.toString());
                    }
                } catch (Exception e) {
                    joiner.add(obj.toString());
                }
            }
            return joiner.toString();
        }

        if (value instanceof java.time.LocalDateTime) {
            return ((java.time.LocalDateTime) value).format(java.time.format.DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm"));
        }
        if (value instanceof java.time.LocalDate) {
            return ((java.time.LocalDate) value).format(java.time.format.DateTimeFormatter.ofPattern("dd.MM.yyyy"));
        }

        return value.toString();
    }
}


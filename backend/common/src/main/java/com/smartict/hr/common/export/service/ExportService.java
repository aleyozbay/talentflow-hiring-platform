package com.smartict.hr.common.export.service;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.List;

public interface ExportService {
    <T> InputStream exportToExcel(Class<T> responseClass, List<T> data, String sheetName);
    ByteArrayInputStream exportToPdf(List<?> data, Class<?> type);
    <T> InputStream exportToExcelCustom(Class<T> clazz, List<T> data, List<String> fieldNames, List<String> headers, String sheetName);
    ByteArrayInputStream exportToPdfCustom(List<?> data, Class<?> type, List<String> fieldNames, List<String> headers);
}
package com.smartict.hr.common.export.controller;

import com.smartict.hr.base.service.BaseService;
import com.smartict.hr.common.export.dto.ExportConfigDTO;
import com.smartict.hr.common.export.service.ExportService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.lang.reflect.Field;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/export")
@RequiredArgsConstructor
public class ExportController {
    private final Map<String, BaseService<?, ?>> serviceMap;
    private final ExportService exportService;

    // Excel export
    @GetMapping("/excel/{type}")
    public ResponseEntity<Resource> exportExcel(@PathVariable String type) {
        BaseService<?, ?> baseService = serviceMap.get(type.toLowerCase());
        if (baseService == null) {
            return ResponseEntity.badRequest().build();
        }

        // Şu anda tüm veriyi okuyoruz; ileride sayfalama veya filtreleme eklenebilir
        List<?> data = baseService.read();
        if (data.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        Class<?> responseClass = data.get(0).getClass();

        String baseName = type.substring(0, 1).toUpperCase() + type.substring(1);
        String sheetName = baseName;
        String fileName = baseName + ".xlsx";

        @SuppressWarnings("unchecked")
        InputStream excelStream = exportService.exportToExcel(
                (Class<Object>) responseClass, (List<Object>) data, sheetName);

        HttpServletRequest req =
                ((ServletRequestAttributes) RequestContextHolder.currentRequestAttributes()).getRequest();
        boolean preview = "true".equalsIgnoreCase(req.getParameter("preview"));
        String dispositionType = preview ? "inline" : "attachment";
        String cd = String.format("%s; filename=\"%s\"; filename*=UTF-8''%s",
                dispositionType,
                fileName,
                URLEncoder.encode(fileName, StandardCharsets.UTF_8));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, cd)
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(new InputStreamResource(excelStream));
    }

    // PDF export
    @GetMapping("/pdf/{type}")
    public ResponseEntity<Resource> exportPdf(@PathVariable String type) {
        System.out.println("DEBUG: Classic exportPdf called for type: " + type);
        BaseService<?, ?> baseService = serviceMap.get(type.toLowerCase());
        if (baseService == null) {
            return ResponseEntity.badRequest().build();
        }

        List<?> data = baseService.read();
        if (data.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        Class<?> responseClass = data.get(0).getClass();
        @SuppressWarnings("unchecked")
        ByteArrayInputStream pdfStream = exportService.exportToPdf((List<Object>) data, responseClass);

        String baseName = type.substring(0, 1).toUpperCase() + type.substring(1);
        String fileName = baseName + ".pdf";


        HttpServletRequest req =
                ((ServletRequestAttributes) RequestContextHolder.currentRequestAttributes()).getRequest();
        boolean preview = "true".equalsIgnoreCase(req.getParameter("preview"));
        String dispositionType = preview ? "inline" : "attachment";
        String cd = String.format("%s; filename=\"%s\"; filename*=UTF-8''%s",
                dispositionType,
                fileName,
                URLEncoder.encode(fileName, StandardCharsets.UTF_8));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, cd)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(pdfStream));
    }

    // Custom Excel export with custom headers
    @PostMapping("/excel/{type}/custom")
    public ResponseEntity<Resource> exportExcelCustom(
            @PathVariable String type,
            @RequestBody ExportConfigDTO config,
            @RequestParam(required = false, defaultValue = "false") boolean preview) {
        System.out.println("DEBUG: Custom exportExcelCustom called for type: " + type);
        System.out.println("DEBUG: Headers: " + config.getHeaders());
        BaseService<?, ?> baseService = serviceMap.get(type.toLowerCase());
        if (baseService == null) {
            return ResponseEntity.badRequest().build();
        }

        List<?> data = baseService.read();
        if (data.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        Class<?> responseClass = data.get(0).getClass();
        String baseName = type.substring(0, 1).toUpperCase() + type.substring(1);
        String sheetName = baseName;
        String fileName = baseName + ".xlsx";

        @SuppressWarnings("unchecked")
        InputStream excelStream = exportService.exportToExcelCustom(
                (Class<Object>) responseClass,
                (List<Object>) data,
                config.getFieldNames(),
                config.getHeaders(),
                sheetName);

        String dispositionType = preview ? "inline" : "attachment";
        String cd = String.format("%s; filename=\"%s\"; filename*=UTF-8''%s",
                dispositionType,
                fileName,
                URLEncoder.encode(fileName, StandardCharsets.UTF_8));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, cd)
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(new InputStreamResource(excelStream));
    }

    // Custom PDF export with custom headers
    @PostMapping("/pdf/{type}/custom")
    public ResponseEntity<Resource> exportPdfCustom(
            @PathVariable String type,
            @RequestBody ExportConfigDTO config,
            @RequestParam(required = false, defaultValue = "false") boolean preview) {
        System.out.println("DEBUG: Custom exportPdfCustom called for type: " + type);
        System.out.println("DEBUG: Headers: " + config.getHeaders());
        BaseService<?, ?> baseService = serviceMap.get(type.toLowerCase());
        if (baseService == null) {
            return ResponseEntity.badRequest().build();
        }

        List<?> data = baseService.readForExport();
        if (data.isEmpty()) {
            return ResponseEntity.noContent().build();
        }

        Class<?> responseClass = data.get(0).getClass();
        String baseName = type.substring(0, 1).toUpperCase() + type.substring(1);
        String fileName = baseName + ".pdf";

        @SuppressWarnings("unchecked")
        ByteArrayInputStream pdfStream = exportService.exportToPdfCustom(
                (List<Object>) data,
                responseClass,
                config.getFieldNames(),
                config.getHeaders());

        String dispositionType = preview ? "inline" : "attachment";
        String cd = String.format("%s; filename=\"%s\"; filename*=UTF-8''%s",
                dispositionType,
                fileName,
                URLEncoder.encode(fileName, StandardCharsets.UTF_8));

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, cd)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(pdfStream));
    }

    @PostMapping("/pdf/{type}/custom/{id}")
    public ResponseEntity<Resource> exportPdfCustomById(
            @PathVariable String type,
            @PathVariable Long id,
            @RequestBody(required = false) ExportConfigDTO config,
            @RequestParam(required = false, defaultValue = "false") boolean preview) {

        // Body gelmezse default kolonlar
        if (config == null) {
            config = new ExportConfigDTO();
            if (type.equalsIgnoreCase("meeting")) {
                config.setFieldNames(List.of(
                        "meetingDate",
                        "meetingNote",
                        "meetingUrl"
                ));
                config.setHeaders(List.of(
                        "Toplantı Tarihi",
                        "Toplantı Notu",
                        "Toplantı Linki"
                ));
            } else {
                config.setFieldNames(List.of(
                        "evaluationGroupName",
                        "evaluationTitle",
                        "candidateFullName"
                ));
                config.setHeaders(List.of(
                        "Değerlendirme Grubu",
                        "Değerlendirme Başlığı",
                        "Aday"
                ));
            }
        }

        // Service map kontrolü
        BaseService<?, ?> baseService = serviceMap.get(type.toLowerCase());
        if (baseService == null) {
            return ResponseEntity.badRequest().build();
        }

        // ID bazlı veri çek - tercihen readForExport() ile tam doldurulmuş DTO'lardan al
        List<?> data;
        List<?> full = null;
        try {
            full = baseService.readForExport();
        } catch (Exception e) {
            // fallback
        }
        if (full == null) {
            data = baseService.readByIds(List.of(id));
        } else {
            // Burada id ile eşleşen tüm evaluation item resultlar dönmeli
            // Hem personnelId, userId, candidateId, id alanlarına bak
            data = full.stream().filter(obj -> {
                try {
                    for (String fieldName : List.of("personnelId", "userId", "candidateId", "id")) {
                        Field f = null;
                        try { f = obj.getClass().getDeclaredField(fieldName); } catch (Exception ignore) {}
                        if (f != null) {
                            f.setAccessible(true);
                            Object val = f.get(obj);
                            if (val instanceof Number && ((Number) val).longValue() == id) return true;
                            if (val != null && val.toString().equals(String.valueOf(id))) return true;
                        }
                    }
                } catch (Exception e) {
                    // ignore and return false
                }
                return false;
            }).toList();
            if (data == null || data.isEmpty()) {
                data = baseService.readByIds(List.of(id));
            }
        }

        // Eğer filtrelenmiş veri boş ise yine fallback
        if (data == null || data.isEmpty()) {
            data = baseService.readByIds(List.of(id));
        }

        // Eğer EvaluationItemResultResponse ise, id ile eşleşen tüm kayıtları candidateId, personnelId, evaluationId, id alanlarına göre filtrele
        if (data != null && !data.isEmpty()) {
            Class<?> clazz = data.get(0).getClass();
            boolean hasAnyField = false;
            for (String fieldName : List.of("personnelId", "userId", "candidateId", "id")) {
                try {
                    clazz.getDeclaredField(fieldName);
                    hasAnyField = true;
                    break;
                } catch (NoSuchFieldException ignored) {}
            }
            if (hasAnyField) {
                data = data.stream().filter(obj -> {
                    for (String fieldName : List.of("personnelId", "userId", "candidateId", "id")) {
                        try {
                            Field f = obj.getClass().getDeclaredField(fieldName);
                            f.setAccessible(true);
                            Object val = f.get(obj);
                            if (val instanceof Number && ((Number) val).longValue() == id) return true;
                            if (val != null && val.toString().equals(String.valueOf(id))) return true;
                        } catch (Exception ignored) {}
                    }
                    return false;
                }).toList();
            }
            // PDF üretim için responseClass burada tanımlanmalı
            Class<?> responseClass = clazz;
            // PDF üret
            @SuppressWarnings("unchecked")
            ByteArrayInputStream pdfStream = exportService.exportToPdfCustom(
                    (List<Object>) data,
                    responseClass,
                    config.getFieldNames(),
                    config.getHeaders()
            );
            // Response ayarları
            String fileName = type.substring(0, 1).toUpperCase() + type.substring(1) + ".pdf";
            String dispositionType = preview ? "inline" : "attachment";
            String cd = String.format(
                    "%s; filename=\"%s\"; filename*=UTF-8''%s",
                    dispositionType,
                    fileName,
                    URLEncoder.encode(fileName, StandardCharsets.UTF_8)
            );
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, cd)
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(new InputStreamResource(pdfStream));
        }

        return ResponseEntity.badRequest().build();
    }

}